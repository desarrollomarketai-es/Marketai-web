import React, { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { AdminProjectsPanel } from './AdminProjectsPanel';
import { AdminCampaignsPanel } from './AdminCampaignsPanel';
import { AdminCreativesPanel } from './AdminCreativesPanel';
import { Activity, ArrowUpRight, BadgeCheck, Boxes, CreditCard, FolderKanban, Image, Megaphone, Headphones, KeyRound, LayoutDashboard, Mail, RefreshCw, Shield, Users, Wallet } from 'lucide-react';

interface AdminDashboardProps { setCurrentView: (view: string) => void; }
type AdminTab = 'overview' | 'clients' | 'projects' | 'campaigns' | 'creatives' | 'catalog' | 'subscriptions' | 'payments' | 'licenses' | 'support' | 'inquiries';

const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Resumen', icon: LayoutDashboard },
  { id: 'clients', label: 'Clientes', icon: Users },
  { id: 'projects', label: 'Proyectos', icon: FolderKanban },
  { id: 'campaigns', label: 'Campañas', icon: Megaphone },
  { id: 'creatives', label: 'Creatividades', icon: Image },
  { id: 'catalog', label: 'Catálogo', icon: Boxes },
  { id: 'subscriptions', label: 'Suscripciones', icon: BadgeCheck },
  { id: 'payments', label: 'Órdenes', icon: CreditCard },
  { id: 'licenses', label: 'Licencias', icon: KeyRound },
  { id: 'support', label: 'Soporte', icon: Headphones },
  { id: 'inquiries', label: 'Consultas comerciales', icon: Mail },
];

const localeFor = (language: string) => language === 'en' ? 'en-US' : language === 'pt' ? 'pt-BR' : 'es-AR';
const dateLabel = (value?: string, language = 'es') => value ? new Date(value).toLocaleString(localeFor(language)) : '—';
const moneyLabel = (value: number | string, currency = 'ARS', language = 'es') => new Intl.NumberFormat(localeFor(language), { style: 'currency', currency }).format(Number(value) || 0);
const statusTone = (status: string) => ['active', 'approved', 'trialing', 'resolved'].includes(status) ? 'border-teal-400/20 bg-teal-400/10 text-teal-300' : ['new', 'pending', 'open', 'in_progress', 'past_due'].includes(status) ? 'border-amber-400/20 bg-amber-400/10 text-amber-200' : 'border-slate-600/40 bg-slate-700/30 text-slate-300';

export function AdminDashboard({ setCurrentView }: AdminDashboardProps) {
  const { t, language } = useLanguage();
  const { user, token, isAdmin, checkAuth } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingTicket, setSavingTicket] = useState<number | null>(null);
  const [savingInquiry, setSavingInquiry] = useState<number | null>(null);
  const [savingLicense, setSavingLicense] = useState<number | null>(null);
  const [savingUser, setSavingUser] = useState<number | null>(null);
  const [catalogSaving, setCatalogSaving] = useState(false);
  const [catalogMessage, setCatalogMessage] = useState('');
  const [catalogError, setCatalogError] = useState('');
  const [productForm, setProductForm] = useState({ name: '', slug: '', tagline: '', description: '' });
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editingProductActive, setEditingProductActive] = useState(true);
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null);
  const [editingPlanActive, setEditingPlanActive] = useState(true);
  const [planForm, setPlanForm] = useState({ product_id: '', name: '', description: '', price: '', currency: 'ARS', billing_interval: 'monthly', trial_days: '0' });

  const loadData = useCallback(async () => {
    if (!token || !isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [statsResponse, operationsResponse] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/operations', { headers }),
      ]);
      if (!statsResponse.ok || !operationsResponse.ok) {
        if ([401, 403].includes(statsResponse.status) || [401, 403].includes(operationsResponse.status)) {
          await checkAuth();
        }
        throw new Error(t('admin.ui.restrictedLoad'));
      }
      const [statsJson, operationsJson] = await Promise.all([statsResponse.json(), operationsResponse.json()]);
      setStats(statsJson.stats);
      setData(operationsJson);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.ui.genericLoadError'));
    } finally {
      setLoading(false);
    }
  }, [token, isAdmin, checkAuth, t]);

  useEffect(() => { loadData(); }, [loadData]);

  const saveProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || catalogSaving) return;
    setCatalogSaving(true); setCatalogError(''); setCatalogMessage('');
    try {
      const editing = editingProductId !== null;
      const response = await fetch(editing ? `/api/admin/products/${editingProductId}` : '/api/admin/products', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editing ? { ...productForm, is_active: editingProductActive } : productForm),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.productSaveError'));
      setProductForm({ name: '', slug: '', tagline: '', description: '' });
      setEditingProductId(null);
      setCatalogMessage(editing ? t('admin.ui.productSaved') : t('admin.ui.productCreated'));
      await loadData();
    } catch (err) { setCatalogError(err instanceof Error ? err.message : t('admin.ui.productCreateError')); }
    finally { setCatalogSaving(false); }
  };

  const savePlan = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || catalogSaving) return;
    setCatalogSaving(true); setCatalogError(''); setCatalogMessage('');
    try {
      const editing = editingPlanId !== null;
      const response = await fetch(editing ? `/api/admin/plans/${editingPlanId}` : '/api/admin/plans', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...planForm,
          product_id: Number(planForm.product_id),
          price: Number(planForm.price),
          trial_days: Number(planForm.trial_days),
          ...(editing ? { is_active: editingPlanActive } : {})
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.planSaveError'));
      setPlanForm({ product_id: '', name: '', description: '', price: '', currency: 'ARS', billing_interval: 'monthly', trial_days: '0' });
      setEditingPlanId(null);
      setCatalogMessage(editing ? t('admin.ui.planSaved') : t('admin.ui.planCreated'));
      await loadData();
    } catch (err) { setCatalogError(err instanceof Error ? err.message : t('admin.ui.planCreateError')); }
    finally { setCatalogSaving(false); }
  };


  const editProduct = (item: any) => {
    setEditingProductId(item.id);
    setEditingProductActive(Boolean(item.is_active));
    setProductForm({ name: item.name || '', slug: item.slug || '', tagline: item.tagline || '', description: item.description || '' });
    setCatalogError(''); setCatalogMessage('');
  };

  const editPlan = (item: any) => {
    setEditingPlanId(item.id);
    setEditingPlanActive(Boolean(item.is_active));
    setPlanForm({
      product_id: String(item.product_id),
      name: item.name || '',
      description: item.description || '',
      price: String(item.price ?? ''),
      currency: item.currency || 'ARS',
      billing_interval: item.billing_interval || 'monthly',
      trial_days: String(item.trial_days ?? 0)
    });
    setCatalogError(''); setCatalogMessage('');
  };

  const toggleProduct = async (item: any) => {
    if (!token || catalogSaving) return;
    setCatalogSaving(true); setCatalogError(''); setCatalogMessage('');
    try {
      const response = await fetch(`/api/admin/products/${item.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: item.name, slug: item.slug, tagline: item.tagline || '', description: item.description || '', is_active: !item.is_active }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.productUpdateError'));
      setCatalogMessage(t('admin.ui.productStatusUpdated'));
      await loadData();
    } catch (err) { setCatalogError(err instanceof Error ? err.message : t('admin.ui.productUpdateError')); }
    finally { setCatalogSaving(false); }
  };

  const togglePlan = async (item: any) => {
    if (!token || catalogSaving) return;
    setCatalogSaving(true); setCatalogError(''); setCatalogMessage('');
    try {
      const response = await fetch(`/api/admin/plans/${item.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: item.name, description: item.description || '', price: Number(item.price), currency: item.currency, billing_interval: item.billing_interval, trial_days: Number(item.trial_days), is_active: !item.is_active }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.planUpdateError'));
      setCatalogMessage(t('admin.ui.planStatusUpdated'));
      await loadData();
    } catch (err) { setCatalogError(err instanceof Error ? err.message : t('admin.ui.planUpdateError')); }
    finally { setCatalogSaving(false); }
  };

  const updateTicket = async (ticketId: number, status: string) => {
    if (!token) return;
    setSavingTicket(ticketId);
    setError('');
    try {
      const response = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.ticketUpdateError'));
      setData((current: any) => ({ ...current, tickets: current.tickets.map((ticket: any) => ticket.id === ticketId ? { ...ticket, status } : ticket) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el ticket');
    } finally {
      setSavingTicket(null);
    }
  };

  const updateInquiry = async (inquiryId: number, status: string) => {
    if (!token) return;
    setSavingInquiry(inquiryId); setError('');
    try {
      const response = await fetch(`/api/admin/inquiries/${inquiryId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.inquiryUpdateError'));
      setData((current: any) => ({ ...current, inquiries: current.inquiries.map((item: any) => item.id === inquiryId ? { ...item, status } : item) }));
    } catch (err) { setError(err instanceof Error ? err.message : 'Error al actualizar la consulta'); }
    finally { setSavingInquiry(null); }
  };



  const updateUserAccount = async (userId: number, status: 'active' | 'suspended') => {
    if (!token || savingUser !== null) return;
    setSavingUser(userId); setError('');
    try {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No se pudo actualizar la cuenta');
      setData((current: any) => ({
        ...current,
        users: current.users.map((item: any) => item.id === userId ? { ...item, account_status: status } : item)
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar la cuenta');
    } finally {
      setSavingUser(null);
    }
  };

  const updateLicense = async (licenseId: number, status: 'active' | 'revoked') => {
    if (!token || savingLicense !== null) return;
    setSavingLicense(licenseId); setError('');
    try {
      const response = await fetch(`/api/admin/licenses/${licenseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.ui.licenseUpdateError'));
      setData((current: any) => ({
        ...current,
        licenses: current.licenses.map((item: any) => item.id === licenseId ? { ...item, status } : item)
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar la licencia');
    } finally {
      setSavingLicense(null);
    }
  };

  if (!isAdmin) return <div className="mx-auto max-w-xl px-6 py-24 text-center"><Shield className="mx-auto mb-4 h-12 w-12 text-rose-400"/><h2 className="text-2xl font-bold text-white">{t('admin.ui.restrictedTitle')}</h2><p className="mt-3 text-sm text-slate-400">{t('admin.ui.restrictedText')}</p><button onClick={() => setCurrentView('home')} className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white">{t('admin.ui.backHome')}</button></div>;

  const list = (items: any[]) => items?.length ? items : [];
  const empty = (label: string) => <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-5 py-10 text-center text-xs text-slate-500">{label}</div>;
  const tableShell = (headers: string[], rows: React.ReactNode[]) => <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1527]"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="bg-white/[0.035] text-[9px] font-bold uppercase tracking-[.14em] text-slate-500"><tr>{headers.map((header) => <th key={header} className="px-5 py-4">{header}</th>)}</tr></thead><tbody className="divide-y divide-white/[0.06]">{rows}</tbody></table></div></div>;

  const clientsView = () => <div className="space-y-3"><p className="text-[11px] leading-5 text-slate-500">{t('admin.ui.clientsHelp')}</p>{list(data?.users).length ? tableShell([t('admin.labels.customer'),t('admin.labels.email'),t('admin.labels.role'),t('admin.labels.account'),t('admin.labels.verification'),t('admin.labels.registered'),t('admin.labels.action')], data.users.map((item: any) => {
    const isClient = item.role === 'client';
    const isActive = item.account_status !== 'suspended';
    return <tr key={item.id} className="text-slate-300">
      <td className="px-5 py-4 font-semibold text-white">{item.full_name}</td><td className="px-5 py-4">{item.email}</td>
      <td className="px-5 py-4 uppercase text-slate-400">{t(`admin.roles.${item.role}`)}</td><td className="px-5 py-4">{item.account_status === 'suspended' ? t('admin.statuses.suspended') : t('admin.statuses.active')}</td>
      <td className="px-5 py-4">{item.email_verified ? t('admin.ui.verified') : t('admin.ui.pending')}</td><td className="px-5 py-4 text-slate-500">{dateLabel(item.created_at, language)}</td>
      <td className="px-5 py-4"><button type="button" disabled={!isClient || savingUser !== null} onClick={() => updateUserAccount(item.id, isActive ? 'suspended' : 'active')} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">{savingUser === item.id ? t('admin.actions.saving') : !isClient ? '—' : isActive ? t('admin.actions.suspend') : t('admin.actions.reactivate')}</button></td>
    </tr>;
  })) : empty(t('admin.ui.noClients'))}</div>;
  const catalogView = () => <div className="space-y-6">
    {catalogError && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-xs text-rose-200">{catalogError}</div>}
    {catalogMessage && <div role="status" className="rounded-xl border border-teal-400/20 bg-teal-400/10 px-4 py-3 text-xs text-teal-200">{catalogMessage}</div>}
    <div className="grid gap-5 xl:grid-cols-2">
      <form onSubmit={saveProduct} className="space-y-3 rounded-2xl border border-white/10 bg-[#0d1527] p-5">
        <h3 className="text-sm font-bold text-white">{editingProductId ? t('admin.ui.editProduct') : t('admin.ui.addProduct')}</h3>
        <input required maxLength={150} value={productForm.name} onChange={e => setProductForm(v => ({...v,name:e.target.value}))} placeholder={t('admin.ui.productName')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/>
        <input required maxLength={150} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" disabled={editingProductId !== null} value={productForm.slug} onChange={e => setProductForm(v => ({...v,slug:e.target.value}))} placeholder={t('admin.ui.slugPlaceholder')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/>
        <input maxLength={255} value={productForm.tagline} onChange={e => setProductForm(v => ({...v,tagline:e.target.value}))} placeholder={t('admin.ui.tagline')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/>
        <textarea maxLength={10000} value={productForm.description} onChange={e => setProductForm(v => ({...v,description:e.target.value}))} placeholder={t('admin.ui.description')} rows={2} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/>
        <div className="flex flex-wrap gap-2"><button disabled={catalogSaving} className="rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white disabled:opacity-50">{editingProductId ? t('admin.ui.saveChanges') : t('admin.actions.createProduct')}</button>{editingProductId !== null && <button type="button" onClick={() => { setEditingProductId(null); setProductForm({ name: '', slug: '', tagline: '', description: '' }); }} className="rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-slate-300">{t('admin.ui.cancel')}</button>}</div>
      </form>
      <form onSubmit={savePlan} className="space-y-3 rounded-2xl border border-white/10 bg-[#0d1527] p-5">
        <h3 className="text-sm font-bold text-white">{editingPlanId ? t('admin.ui.editPlan') : t('admin.ui.addPlan')}</h3>
        <select required disabled={editingPlanId !== null} value={planForm.product_id} onChange={e => setPlanForm(v => ({...v,product_id:e.target.value}))} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white">
          <option value="">{t('admin.ui.selectProduct')}</option>{list(data?.products).map((p:any)=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input required maxLength={150} value={planForm.name} onChange={e => setPlanForm(v => ({...v,name:e.target.value}))} placeholder={t('admin.ui.planName')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/>
        <div className="grid grid-cols-2 gap-3"><input required type="number" min="0" step="0.01" value={planForm.price} onChange={e => setPlanForm(v => ({...v,price:e.target.value}))} aria-label={t('admin.ui.price')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/><input required maxLength={3} value={planForm.currency} onChange={e => setPlanForm(v => ({...v,currency:e.target.value.toUpperCase()}))} aria-label={t('admin.ui.currency')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/></div>
        <div className="grid grid-cols-2 gap-3"><select value={planForm.billing_interval} onChange={e => setPlanForm(v => ({...v,billing_interval:e.target.value}))} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"><option value="monthly">{t('admin.ui.monthly')}</option><option value="yearly">{t('admin.ui.yearly')}</option></select><input type="number" min="0" max="365" value={planForm.trial_days} onChange={e => setPlanForm(v => ({...v,trial_days:e.target.value}))} aria-label={t('admin.ui.trialDays')} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/></div>
        <textarea maxLength={10000} value={planForm.description} onChange={e => setPlanForm(v => ({...v,description:e.target.value}))} placeholder={t('admin.ui.planDescription')} rows={2} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"/>
        <div className="flex flex-wrap gap-2"><button disabled={catalogSaving || !list(data?.products).length} className="rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white disabled:opacity-50">{editingPlanId ? t('admin.ui.saveChanges') : t('admin.actions.createPlan')}</button>{editingPlanId !== null && <button type="button" onClick={() => { setEditingPlanId(null); setPlanForm({ product_id: '', name: '', description: '', price: '', currency: 'ARS', billing_interval: 'monthly', trial_days: '0' }); }} className="rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-slate-300">{t('admin.ui.cancel')}</button>}</div>
      </form>
    </div>
    <div><h3 className="mb-3 text-sm font-bold text-white">{t('admin.ui.products')}</h3>{list(data?.products).length ? tableShell([t('admin.ui.product'),t('admin.ui.identifier'),t('admin.ui.status'),t('admin.ui.description'),t('admin.ui.action')], data.products.map((item: any) => <tr key={item.id} className="text-slate-300"><td className="px-5 py-4 font-semibold text-white">{item.name}</td><td className="px-5 py-4 font-mono text-slate-400">{item.slug}</td><td className="px-5 py-4">{item.is_active ? t('admin.ui.active') : t('admin.ui.inactive')}</td><td className="max-w-sm px-5 py-4 text-slate-500">{item.tagline || item.description || '—'}</td><td className="px-5 py-4"><div className="flex gap-2"><button disabled={catalogSaving} onClick={()=>editProduct(item)} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:bg-white/5">{t('admin.ui.edit')}</button><button disabled={catalogSaving} onClick={()=>toggleProduct(item)} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:bg-white/5">{item.is_active?t('admin.ui.deactivate'):t('admin.ui.activate')}</button></div></td></tr>)) : empty(t('admin.ui.noProducts'))}</div>
    <div><h3 className="mb-3 text-sm font-bold text-white">{t('admin.ui.plans')}</h3>{list(data?.plans).length ? tableShell([t('admin.ui.plan'),t('admin.ui.product'),t('admin.ui.price'),t('admin.ui.period'),t('admin.ui.trialDays'),t('admin.ui.status'),t('admin.ui.action')], data.plans.map((item: any) => <tr key={item.id} className="text-slate-300"><td className="px-5 py-4 font-semibold text-white">{item.name}</td><td className="px-5 py-4">{item.product_name}</td><td className="px-5 py-4">{moneyLabel(item.price,item.currency,language)}</td><td className="px-5 py-4">{item.billing_interval === 'yearly' ? t('admin.ui.yearly') : t('admin.ui.monthly')}</td><td className="px-5 py-4">{item.trial_days} {t('admin.ui.days')}</td><td className="px-5 py-4">{item.is_active ? t('admin.ui.active') : t('admin.ui.inactive')}</td><td className="px-5 py-4"><div className="flex gap-2"><button disabled={catalogSaving} onClick={()=>editPlan(item)} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:bg-white/5">{t('admin.ui.edit')}</button><button disabled={catalogSaving} onClick={()=>togglePlan(item)} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:bg-white/5">{item.is_active?t('admin.ui.deactivate'):t('admin.ui.activate')}</button></div></td></tr>)) : empty(t('admin.ui.noPlans'))}</div>
  </div>;
  const subscriptionsView = () => <div className="space-y-3"><p className="text-[11px] leading-5 text-slate-500">{t('admin.ui.subscriptionsReadOnly')}</p>{list(data?.subscriptions).length ? tableShell([t('admin.ui.customer'),t('admin.ui.plan'),t('admin.ui.status'),t('admin.ui.period'),t('admin.ui.nextExpiry')], data.subscriptions.map((item: any) => <tr key={item.id} className="text-slate-300"><td className="px-5 py-4"><b className="block text-white">{item.full_name}</b><small className="text-slate-500">{item.email}</small></td><td className="px-5 py-4">{item.plan_name}</td><td className="px-5 py-4"><span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase ${statusTone(['active', 'trialing'].includes(item.status) && new Date(item.current_period_end).getTime() <= Date.now() ? 'expired' : item.status)}`}>{['active', 'trialing'].includes(item.status) && new Date(item.current_period_end).getTime() <= Date.now() ? t('admin.labels.expired') : t(`admin.statuses.${item.status}`)}</span></td><td className="px-5 py-4 text-slate-500">{dateLabel(item.current_period_start, language)}</td><td className="px-5 py-4 text-slate-500">{dateLabel(item.current_period_end, language)}</td></tr>)) : empty(t('admin.ui.noSubscriptions'))}</div>;
  const paymentsView = () => <div className="space-y-3"><p className="text-[11px] leading-5 text-slate-500">{t('admin.ui.paymentsReadOnly')}</p>{list(data?.orders).length ? tableShell([t('admin.ui.order'),t('admin.ui.customer'),t('admin.ui.plan'),t('admin.ui.amount'),t('admin.ui.status'),t('admin.ui.date')], data.orders.map((item: any) => <tr key={item.id} className="text-slate-300"><td className="px-5 py-4 font-mono text-slate-400">#{item.id}</td><td className="px-5 py-4">{item.email}</td><td className="px-5 py-4">{item.plan_name}</td><td className="px-5 py-4 font-semibold text-white">{moneyLabel(item.amount,item.currency,language)}</td><td className="px-5 py-4"><span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase ${statusTone(item.status)}`}>{t(`admin.statuses.${item.status}`)}</span></td><td className="px-5 py-4 text-slate-500">{dateLabel(item.created_at, language)}</td></tr>)) : empty(t('admin.ui.noOrders'))}</div>;
  const licensesView = () => list(data?.licenses).length ? tableShell([t('admin.ui.customer'),t('admin.ui.product'),t('admin.ui.key'),t('admin.ui.devices'),t('admin.ui.status'),t('admin.ui.expiry'),t('admin.ui.action')], data.licenses.map((item: any) => {
    const canReactivate = ['revoked', 'suspended'].includes(item.status) && Number(item.license_is_current) === 1 && Number(item.subscription_is_current) === 1;
    const canRevoke = item.status === 'active';
    return <tr key={item.id} className="text-slate-300">
      <td className="px-5 py-4">{item.email}</td><td className="px-5 py-4">{item.product_name}</td>
      <td className="px-5 py-4 font-mono text-[10px] text-blue-200">{item.license_key}</td>
      <td className="px-5 py-4">{item.current_devices}/{item.max_devices}</td>
      <td className="px-5 py-4">{item.status === 'active' && Number(item.license_is_current) !== 1 ? t('admin.labels.expired') : item.status === 'active' && Number(item.subscription_is_current) !== 1 ? t('admin.labels.subscriptionExpired') : item.status === 'active' ? t('admin.labels.active') : t(`admin.statuses.${item.status}`)}</td><td className="px-5 py-4 text-slate-500">{dateLabel(item.expires_at, language)}</td>
      <td className="px-5 py-4"><button type="button" disabled={savingLicense !== null || (!canReactivate && !canRevoke)} onClick={() => updateLicense(item.id, canRevoke ? 'revoked' : 'active')} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">{savingLicense === item.id ? t('admin.actions.saving') : canRevoke ? t('admin.actions.revoke') : canReactivate ? t('admin.actions.reactivate') : '—'}</button></td>
    </tr>;
  })) : empty(t('admin.ui.noLicenses'));
  const inquiriesView = () => list(data?.inquiries).length ? <div className="space-y-3">{data.inquiries.map((item: any) => <article key={item.id} className="rounded-2xl border border-white/10 bg-[#0d1527] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-2"><span className="text-[9px] font-bold tracking-widest text-slate-500">{t('admin.ui.inquiry').toUpperCase()} #{item.id}</span><span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase ${statusTone(item.status)}`}>{t(`admin.statuses.${item.status}`)}</span><span className="text-[9px] uppercase tracking-wider text-blue-300">{item.service_interest}</span></div><span className="text-[10px] text-slate-500">{dateLabel(item.created_at, language)}</span></div><h3 className="mt-3 text-sm font-bold text-white">{item.full_name}</h3><p className="mt-1 text-xs text-slate-400">{item.email}{item.company ? ` · ${item.company}` : ''}</p><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-300">{item.message}</p><div className="mt-4 flex items-center gap-3"><label className="text-[10px] text-slate-500" htmlFor={`inquiry-${item.id}`}>Estado</label><select id={`inquiry-${item.id}`} value={item.status} disabled={savingInquiry===item.id} onChange={event=>updateInquiry(item.id,event.target.value)} className="rounded-xl border border-white/10 bg-[#111d33] px-3 py-2 text-xs text-slate-200"><option value="new">{t('admin.statuses.new')}</option><option value="in_progress">{t('admin.statuses.in_progress')}</option><option value="closed">{t('admin.statuses.closed')}</option></select>{savingInquiry===item.id&&<RefreshCw className="h-4 w-4 animate-spin text-blue-300"/>}</div></article>)}</div> : empty(t('admin.ui.noInquiries'));
  const supportView = () => list(data?.tickets).length ? <div className="space-y-3">{data.tickets.map((item: any) => <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d1527] p-5 md:flex-row md:items-center md:justify-between"><div className="min-w-0"><div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-[9px] font-bold tracking-widest text-slate-500">{t('admin.ui.ticket').toUpperCase()} #{item.id}</span><span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase ${statusTone(item.status)}`}>{t(`admin.statuses.${item.status}`)}</span><span className="text-[9px] uppercase text-slate-500">{t(`admin.priorities.${item.priority}`)}</span></div><h3 className="font-bold text-white">{item.subject}</h3><p className="mt-1 text-xs text-slate-400">{item.full_name} · {item.email}</p><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-400">{item.message}</p><p className="mt-2 text-[10px] text-slate-600">{dateLabel(item.created_at, language)}</p></div><div className="flex shrink-0 items-center gap-2"><select aria-label={`${t('admin.ui.ticketStatus')} ${item.id}`} value={item.status} disabled={savingTicket === item.id} onChange={(event) => updateTicket(item.id,event.target.value)} className="rounded-xl border border-white/10 bg-[#111d33] px-3 py-2.5 text-xs text-slate-200"><option value="open">{t('admin.statuses.open')}</option><option value="in_progress">{t('admin.statuses.in_progress')}</option><option value="resolved">{t('admin.statuses.resolved')}</option><option value="closed">{t('admin.statuses.closed')}</option></select>{savingTicket === item.id && <RefreshCw className="h-4 w-4 animate-spin text-blue-300"/>}</div></article>)}</div> : empty(t('admin.ui.noTickets'));
  
  return <div className="ma-admin-shell min-h-[75vh] bg-[#080d19] px-4 py-10 text-white sm:px-6 lg:px-8">
    <div className="ma-admin-content mx-auto max-w-[1440px] space-y-8">
      <section className="ma-admin-hero relative overflow-hidden rounded-[28px] border border-blue-300/15 bg-[radial-gradient(ellipse_at_85%_10%,rgba(49,92,245,.22),transparent_42%),linear-gradient(125deg,#121e39,#0b1222_65%,#101329)] p-7 shadow-[0_25px_80px_rgba(0,0,0,.25)] sm:p-9">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl"/>
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-blue-200"><Activity size={14}/> MARKETAI / CONTROL CENTER</div><h1 className="font-['Space_Grotesk'] text-3xl font-semibold tracking-tight sm:text-4xl">{t('admin.title')}</h1><p className="mt-2 text-xs text-slate-400">{t('admin.subtitle')} · {t('admin.ui.session')}: {user?.full_name}</p></div><button onClick={loadData} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-xs font-bold text-slate-200 hover:bg-white/10 disabled:opacity-50"><RefreshCw size={14} className={loading ? 'animate-spin' : ''}/> {t('admin.actions.refresh')}</button></div>
      </section>

      {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-xs text-rose-200">{error}</div>}
      {loading && !data ? <div className="rounded-2xl border border-white/10 bg-[#0d1527] p-12 text-center text-sm text-slate-400">{t('admin.ui.loading')}</div> : <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[{label:t('admin.metrics.users'),value:stats?.totalUsers ?? 0,icon:Users,tone:'text-blue-300'},{label:t('admin.metrics.subscriptions'),value:stats?.activeSubscriptions ?? 0,icon:BadgeCheck,tone:'text-teal-300'},{label:t('admin.metrics.revenue'),value:moneyLabel(stats?.totalRevenue ?? 0, 'ARS', language),icon:Wallet,tone:'text-violet-300'},{label:t('admin.metrics.licenses'),value:stats?.activeLicenses ?? 0,icon:KeyRound,tone:'text-amber-200'},{label:t('admin.metrics.inquiries'),value:stats?.newInquiries ?? 0,icon:Mail,tone:'text-cyan-200'}].map((metric) => {const Icon=metric.icon;return <div key={metric.label} className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#121d34] to-[#0c1324] p-5"><div className="flex items-center justify-between"><span className="text-[10px] font-semibold tracking-wide text-slate-500">{metric.label}</span><Icon size={18} className={metric.tone}/></div><div className="mt-4 font-['Space_Grotesk'] text-2xl font-semibold text-white">{metric.value}</div></div>;})}
        </div>

        <div className="flex gap-2 overflow-x-auto border-b border-white/10 pb-1">{tabs.map((tab) => {const Icon=tab.icon;return <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition ${activeTab===tab.id?'border-blue-400 text-blue-200':'border-transparent text-slate-500 hover:text-slate-200'}`}><Icon size={14}/>{t(`admin.tabs.${tab.id}`)}</button>;})}</div>

        {activeTab === 'overview' && <div className="space-y-5"><div className="flex items-center justify-between"><h2 className="font-['Space_Grotesk'] text-xl font-semibold">{t('admin.ui.recentActivity')}</h2><button onClick={() => setActiveTab('payments')} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300">{t('admin.ui.viewOrders')} <ArrowUpRight size={14}/></button></div>{paymentsView()}</div>}
        {activeTab === 'clients' && clientsView()}
        {activeTab === 'projects' && token && <AdminProjectsPanel token={token} clients={list(data?.users)} />}
        {activeTab === 'campaigns' && token && <AdminCampaignsPanel token={token} />}
        {activeTab === 'creatives' && token && <AdminCreativesPanel token={token} />}
        {activeTab === 'catalog' && catalogView()}
        {activeTab === 'subscriptions' && subscriptionsView()}
        {activeTab === 'payments' && paymentsView()}
        {activeTab === 'licenses' && licensesView()}
        {activeTab === 'support' && supportView()}
        {activeTab === 'inquiries' && inquiriesView()}
      </>}
    </div>
  </div>;
}
