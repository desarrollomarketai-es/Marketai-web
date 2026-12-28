import React, { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { FolderKanban, Plus, RefreshCw } from 'lucide-react';

type ProjectStatus = 'intake' | 'in_progress' | 'waiting_client' | 'paused' | 'completed' | 'cancelled';
type ServiceType = 'meta_ads' | 'online_store' | 'custom_software' | 'other';
type Client = { id: number; full_name: string; email: string; role: string; account_status: string };
type Project = { id: number; client_user_id: number; client_name: string; client_email: string; service_type: ServiceType; name: string; description: string | null; status: ProjectStatus; start_date: string | null; target_date: string | null };

const statuses: ProjectStatus[] = ['intake', 'in_progress', 'waiting_client', 'paused', 'completed', 'cancelled'];
const services: ServiceType[] = ['meta_ads', 'online_store', 'custom_software', 'other'];

export function AdminProjectsPanel({ token, clients }: { token: string; clients: Client[] }) {
  const { t } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ client_user_id: '', service_type: 'meta_ads' as ServiceType, name: '', description: '' });

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/projects', { headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.projects.loadError'));
      setProjects(result.projects || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.projects.loadError'));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const createProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving || !form.client_user_id || !form.name.trim()) return;
    setSaving(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, client_user_id: Number(form.client_user_id), name: form.name.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.projects.createError'));
      setForm({ client_user_id: '', service_type: 'meta_ads', name: '', description: '' });
      setMessage(t('admin.projects.created'));
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.projects.createError'));
    } finally { setSaving(false); }
  };

  const updateStatus = async (projectId: number, status: ProjectStatus) => {
    setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('admin.projects.updateError'));
      setProjects(current => current.map(project => project.id === projectId ? { ...project, status } : project));
      setMessage(t('admin.projects.updated'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.projects.updateError'));
    }
  };

  const fieldClass = 'w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white';
  const activeClients = clients.filter(client => client.role === 'client' && client.account_status !== 'suspended');
  return <section className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-bold text-white">{t('admin.projects.title')}</h2><p className="mt-1 text-xs text-slate-400">{t('admin.projects.description')}</p></div>
      <button type="button" onClick={loadProjects} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>{t('admin.actions.refresh')}</button>
    </div>
    {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
    {message && <p role="status" className="rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-xs text-teal-200">{message}</p>}
    <form onSubmit={createProject} className="grid gap-3 rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#121e39] to-[#0d1527] p-5 md:grid-cols-2">
      <div className="md:col-span-2"><h3 className="flex items-center gap-2 text-sm font-bold text-white"><Plus className="h-4 w-4 text-blue-300"/>{t('admin.projects.newProject')}</h3></div>
      <select required value={form.client_user_id} onChange={event => setForm(current => ({ ...current, client_user_id: event.target.value }))} className={fieldClass}>
        <option value="">{t('admin.projects.selectClient')}</option>
        {activeClients.map(client => <option key={client.id} value={client.id}>{client.full_name} · {client.email}</option>)}
      </select>
      <select value={form.service_type} onChange={event => setForm(current => ({ ...current, service_type: event.target.value as ServiceType }))} className={fieldClass}>
        {services.map(service => <option key={service} value={service}>{t(`admin.projects.services.${service}`)}</option>)}
      </select>
      <input required maxLength={180} value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} placeholder={t('admin.projects.projectName')} className={fieldClass}/>
      <textarea maxLength={10000} rows={2} value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} placeholder={t('admin.projects.projectDescription')} className={fieldClass}/>
      <div className="md:col-span-2"><button type="submit" disabled={saving || !activeClients.length} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50">{saving ? t('admin.actions.saving') : t('admin.projects.create')}</button></div>
      {!activeClients.length && <p className="md:col-span-2 text-[11px] text-amber-200">{t('admin.projects.noClients')}</p>}
    </form>
    {loading && !projects.length ? <div className="rounded-2xl border border-white/10 bg-[#0d1527] p-8 text-center text-xs text-slate-400">{t('admin.ui.loading')}</div> : projects.length ? <div className="grid gap-4 xl:grid-cols-2">
      {projects.map(project => <article key={project.id} className="rounded-2xl border border-white/10 bg-[#0d1527] p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-blue-300">{t(`admin.projects.services.${project.service_type}`)}</span><h3 className="mt-2 text-sm font-bold text-white">{project.name}</h3><p className="mt-1 truncate text-[11px] text-slate-400">{project.client_name} · {project.client_email}</p></div><FolderKanban className="h-5 w-5 shrink-0 text-blue-300"/></div>
        {project.description && <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-slate-400">{project.description}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.06] pt-4"><span className="font-mono text-[10px] text-slate-500">PROJECT #{project.id}</span><select aria-label={`${t('admin.projects.status')} ${project.name}`} value={project.status} onChange={event => updateStatus(project.id, event.target.value as ProjectStatus)} className="rounded-lg border border-white/10 bg-[#111d33] px-3 py-2 text-xs text-slate-200">{statuses.map(status => <option key={status} value={status}>{t(`admin.projects.statuses.${status}`)}</option>)}</select></div>
      </article>)}
    </div> : <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-5 py-10 text-center text-xs text-slate-500">{t('admin.projects.empty')}</div>}
  </section>;
}
