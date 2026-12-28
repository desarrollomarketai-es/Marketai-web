import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Megaphone, Plus } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

type Project = { id: number; name: string; service_type: string };
type Campaign = { id: number; project_id: number; project_name: string; client_name: string; client_email: string; name: string; objective: string | null; status: string; starts_on: string | null; ends_on: string | null; metric_snapshots: number };
const statuses = ['draft', 'scheduled', 'active', 'paused', 'completed', 'archived'] as const;
const copy = {
  es: { title: 'Campañas de Agencia', desc: 'Administrá campañas vinculadas a proyectos Meta Ads y consultá la disponibilidad de reportes.', project: 'Proyecto Meta Ads', name: 'Nombre de campaña', objective: 'Objetivo (opcional)', create: 'Crear campaña', loading: 'Cargando campañas…', empty: 'Todavía no hay campañas registradas.', loadError: 'No se pudieron cargar las campañas.', createError: 'No se pudo crear la campaña.', updateError: 'No se pudo actualizar la campaña.', created: 'Campaña creada.', updated: 'Campaña actualizada.', snapshots: 'reportes de métricas', refresh: 'Actualizar', noProjects: 'No hay proyectos Meta Ads disponibles.', status: 'Estado', client: 'Cliente', projectName: 'Proyecto', campaign: 'Campaña' },
  en: { title: 'Agency campaigns', desc: 'Manage campaigns linked to Meta Ads projects and review reporting availability.', project: 'Meta Ads project', name: 'Campaign name', objective: 'Objective (optional)', create: 'Create campaign', loading: 'Loading campaigns…', empty: 'No campaigns have been registered yet.', loadError: 'Could not load campaigns.', createError: 'Could not create campaign.', updateError: 'Could not update campaign.', created: 'Campaign created.', updated: 'Campaign updated.', snapshots: 'metric reports', refresh: 'Refresh', noProjects: 'No Meta Ads projects are available.', status: 'Status', client: 'Client', projectName: 'Project', campaign: 'Campaign' },
  pt: { title: 'Campanhas da Agência', desc: 'Gerencie campanhas vinculadas a projetos Meta Ads e consulte a disponibilidade de relatórios.', project: 'Projeto Meta Ads', name: 'Nome da campanha', objective: 'Objetivo (opcional)', create: 'Criar campanha', loading: 'Carregando campanhas…', empty: 'Ainda não há campanhas cadastradas.', loadError: 'Não foi possível carregar as campanhas.', createError: 'Não foi possível criar a campanha.', updateError: 'Não foi possível atualizar a campanha.', created: 'Campanha criada.', updated: 'Campanha atualizada.', snapshots: 'relatórios de métricas', refresh: 'Atualizar', noProjects: 'Não há projetos Meta Ads disponíveis.', status: 'Status', client: 'Cliente', projectName: 'Projeto', campaign: 'Campanha' }
};
const statusLabels: Record<string, Record<string, string>> = {
  es: { draft: 'Borrador', scheduled: 'Programada', active: 'Activa', paused: 'Pausada', completed: 'Completada', archived: 'Archivada' },
  en: { draft: 'Draft', scheduled: 'Scheduled', active: 'Active', paused: 'Paused', completed: 'Completed', archived: 'Archived' },
  pt: { draft: 'Rascunho', scheduled: 'Agendada', active: 'Ativa', paused: 'Pausada', completed: 'Concluída', archived: 'Arquivada' }
};

export function AdminCampaignsPanel({ token }: { token: string }) {
  const { language } = useLanguage();
  const lang = (['en', 'pt'].includes(language) ? language : 'es') as 'es' | 'en' | 'pt';
  const c = copy[lang];
  const [projects, setProjects] = useState<Project[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [projectId, setProjectId] = useState('');
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [metricCampaignId, setMetricCampaignId] = useState<number | null>(null);
  const [metricForm, setMetricForm] = useState({ report_date: '', currency: 'ARS', spend: '', impressions: '', reach: '', clicks: '', leads: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [projectResponse, campaignResponse] = await Promise.all([
        fetch('/api/admin/projects', { headers }),
        fetch('/api/admin/campaigns', { headers })
      ]);
      const [projectData, campaignData] = await Promise.all([projectResponse.json(), campaignResponse.json()]);
      if (!projectResponse.ok) throw new Error(projectData.error || c.loadError);
      if (!campaignResponse.ok) throw new Error(campaignData.error || c.loadError);
      setProjects((projectData.projects || []).filter((p: Project) => p.service_type === 'meta_ads'));
      setCampaigns(campaignData.campaigns || []);
    } catch (e) { setError(e instanceof Error ? e.message : c.loadError); }
    finally { setLoading(false); }
  }, [token, c.loadError]);

  useEffect(() => { load(); }, [load]);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!projectId || !name.trim() || saving) return;
    setSaving(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/projects/${projectId}/campaigns`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: name.trim(), objective: objective.trim() || undefined, status: 'draft' })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || c.createError);
      setName(''); setObjective(''); setMessage(c.created); await load();
    } catch (e) { setError(e instanceof Error ? e.message : c.createError); }
    finally { setSaving(false); }
  };

  const importMetrics = async (event: React.FormEvent, campaignId: number) => {
    event.preventDefault(); setSavingId(campaignId); setError(''); setMessage('');
    try {
      const payload: Record<string, unknown> = { report_date: metricForm.report_date, source: 'manual_import', currency: metricForm.currency };
      for (const key of ['spend', 'impressions', 'reach', 'clicks', 'leads'] as const) payload[key] = metricForm[key] === '' ? null : Number(metricForm[key]);
      const response = await fetch(`/api/admin/campaigns/${campaignId}/metrics`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || c.updateError);
      setMetricForm({ report_date: '', currency: 'ARS', spend: '', impressions: '', reach: '', clicks: '', leads: '' });
      setMetricCampaignId(null); setMessage(lang === 'es' ? 'Reporte de métricas importado.' : lang === 'pt' ? 'Relatório de métricas importado.' : 'Metrics report imported.'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : c.updateError); }
    finally { setSavingId(null); }
  };

  const updateStatus = async (id: number, status: string) => {
    setSavingId(id); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/campaigns/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || c.updateError);
      setCampaigns(current => current.map(item => item.id === id ? { ...item, status } : item));
      setMessage(c.updated);
    } catch (e) { setError(e instanceof Error ? e.message : c.updateError); }
    finally { setSavingId(null); }
  };

  const field = 'w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white';
  return <section className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-bold text-white">{c.title}</h2><p className="mt-1 text-xs text-slate-400">{c.desc}</p></div>
      <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>{c.refresh}</button>
    </div>
    {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
    {message && <p role="status" className="rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-xs text-teal-200">{message}</p>}
    <form onSubmit={create} className="grid gap-3 rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#121e39] to-[#0d1527] p-5 md:grid-cols-2">
      <h3 className="md:col-span-2 flex items-center gap-2 text-sm font-bold text-white"><Plus className="h-4 w-4 text-blue-300"/>{c.create}</h3>
      <select required value={projectId} onChange={e => setProjectId(e.target.value)} className={field}>
        <option value="">{c.project}</option>{projects.map(p => <option key={p.id} value={p.id}>{p.name} · #{p.id}</option>)}
      </select>
      <input required maxLength={180} value={name} onChange={e => setName(e.target.value)} placeholder={c.name} className={field}/>
      <input maxLength={100} value={objective} onChange={e => setObjective(e.target.value)} placeholder={c.objective} className={field}/>
      <button disabled={saving || !projects.length} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"><Megaphone className="h-4 w-4"/>{saving ? '…' : c.create}</button>
      {!projects.length && <p className="md:col-span-2 text-[11px] text-amber-200">{c.noProjects}</p>}
    </form>
    {loading && !campaigns.length ? <div className="rounded-2xl border border-white/10 bg-[#0d1527] p-8 text-center text-xs text-slate-400">{c.loading}</div> : campaigns.length ? <div className="grid gap-4 xl:grid-cols-2">
      {campaigns.map(item => <article key={item.id} className="rounded-2xl border border-white/10 bg-[#0d1527] p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-blue-300">{c.projectName}: {item.project_name}</span><h3 className="mt-2 text-sm font-bold text-white">{item.name}</h3><p className="mt-1 truncate text-[11px] text-slate-400">{c.client}: {item.client_name} · {item.client_email}</p></div><Megaphone className="h-5 w-5 shrink-0 text-blue-300"/></div>
        {item.objective && <p className="mt-3 text-xs text-slate-400">{item.objective}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.06] pt-4"><span className="text-[10px] text-slate-500">{item.metric_snapshots} {c.snapshots}</span><select aria-label={`${c.status}: ${item.name}`} value={item.status} disabled={savingId === item.id} onChange={e => updateStatus(item.id, e.target.value)} className="rounded-lg border border-white/10 bg-[#111d33] px-3 py-2 text-xs text-slate-200">{statuses.map(status => <option key={status} value={status}>{statusLabels[lang][status]}</option>)}</select></div>
        <div className="mt-3 border-t border-white/[.06] pt-3">
          <button type="button" onClick={() => setMetricCampaignId(current => current === item.id ? null : item.id)} className="text-[11px] font-semibold text-blue-300 hover:text-blue-200">{lang === 'es' ? 'Importar métricas manualmente' : lang === 'pt' ? 'Importar métricas manualmente' : 'Import metrics manually'}</button>
          {metricCampaignId === item.id && <form onSubmit={event => importMetrics(event, item.id)} className="mt-3 grid gap-2 sm:grid-cols-2">
            <input required type="date" value={metricForm.report_date} onChange={e => setMetricForm(v => ({...v,report_date:e.target.value}))} className={field} aria-label="Report date"/>
            <select value={metricForm.currency} onChange={e => setMetricForm(v => ({...v,currency:e.target.value}))} className={field}><option value="ARS">ARS</option><option value="USD">USD</option><option value="BRL">BRL</option></select>
            <input type="number" min="0" step="0.01" value={metricForm.spend} onChange={e => setMetricForm(v => ({...v,spend:e.target.value}))} placeholder={lang === 'es' ? 'Gasto' : lang === 'pt' ? 'Investimento' : 'Spend'} className={field}/>
            {(['impressions','reach','clicks','leads'] as const).map(key => <input key={key} type="number" min="0" step="1" value={metricForm[key]} onChange={e => setMetricForm(v => ({...v,[key]:e.target.value}))} placeholder={{impressions:lang==='es'?'Impresiones':lang==='pt'?'Impressões':'Impressions',reach:lang==='es'?'Alcance':lang==='pt'?'Alcance':'Reach',clicks:lang==='es'?'Clics':lang==='pt'?'Cliques':'Clicks',leads:lang==='es'?'Clientes potenciales':lang==='pt'?'Leads':'Leads'}[key]} className={field}/>)}
            <button disabled={savingId === item.id} className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50 sm:col-span-2">{savingId === item.id ? '…' : lang === 'es' ? 'Guardar reporte' : lang === 'pt' ? 'Salvar relatório' : 'Save report'}</button>
          </form>}
        </div>
      </article>)}
    </div> : <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-5 py-10 text-center text-xs text-slate-500">{c.empty}</div>}
  </section>;
}
