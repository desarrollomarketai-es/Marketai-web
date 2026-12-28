import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { BarChart3, Download, FileUp, RefreshCw, ShieldCheck } from 'lucide-react';

type ServiceType = 'meta_ads' | 'online_store' | 'custom_software' | 'other';
type WorkspaceMode = 'metrics' | 'creatives' | 'store';
type CreativeReview = { id: number; reviewer_user_id: number; reviewer_name: string; reviewer_role: string; decision: string; comment: string | null; created_at: string };

interface ClientDeliveryWorkspaceProps {
  token: string;
  userId: number;
  serviceType: ServiceType;
  mode: WorkspaceMode;
}

const statusTone = (status: string) => ({
  approved: 'border-teal-400/20 bg-teal-400/10 text-teal-300',
  rejected: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
  changes_requested: 'border-amber-400/20 bg-amber-400/10 text-amber-200',
  in_review: 'border-blue-400/20 bg-blue-400/10 text-blue-200',
  uploaded: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
}[status] || 'border-slate-500/30 bg-slate-500/10 text-slate-300');

export function ClientDeliveryWorkspace({ token, userId, serviceType, mode }: ClientDeliveryWorkspaceProps) {
  const { t, language } = useLanguage();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [creatives, setCreatives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [campaignId, setCampaignId] = useState('');
  const [revisionOfAssetId, setRevisionOfAssetId] = useState('');
  const [reviewComments, setReviewComments] = useState<Record<number, string>>({});
  const [reviewHistory, setReviewHistory] = useState<Record<number, CreativeReview[]>>({});
  const [historyOpen, setHistoryOpen] = useState<Record<number, boolean>>({});
  const [historyLoading, setHistoryLoading] = useState<number | null>(null);
  const workspaceRequestId = useRef(0);
  const selectedProjectRef = useRef(selectedProjectId);
  const historyRequestId = useRef(0);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const selectedProject = useMemo(
    () => projects.find((project) => String(project.id) === selectedProjectId),
    [projects, selectedProjectId]
  );
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const loadProjects = useCallback(async () => {
    const response = await fetch('/api/client/projects', { headers });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || t('clientPage.delivery.loadError'));
    const owned = (result.projects || []).filter((project: any) => project.service_type === serviceType);
    setProjects(owned);
    setSelectedProjectId((current) => owned.some((project: any) => String(project.id) === current)
      ? current : owned[0] ? String(owned[0].id) : '');
  }, [headers, serviceType, t]);

  const loadWorkspace = useCallback(async (projectId: string) => {
    const requestId = ++workspaceRequestId.current;
    selectedProjectRef.current = projectId;
    if (!projectId) { setCampaigns([]); setMetrics([]); setCreatives([]); return; }
    const requests: Promise<Response>[] = [
      fetch(`/api/client/projects/${projectId}/creatives`, { headers })
    ];
    if (serviceType === 'meta_ads') {
      requests.push(fetch(`/api/client/projects/${projectId}/campaigns`, { headers }));
      const range = new URLSearchParams();
      if (fromDate) range.set('from', fromDate);
      if (toDate) range.set('to', toDate);
      requests.push(fetch(`/api/client/projects/${projectId}/metrics${range.size ? `?${range}` : ''}`, { headers }));
    }
    const responses = await Promise.all(requests);
    const results = await Promise.all(responses.map((response) => response.json()));
    // Ignore stale responses, including errors, after the user switches projects or filters.
    if (requestId !== workspaceRequestId.current) return;
    const failed = responses.findIndex((response) => !response.ok);
    if (failed >= 0) throw new Error(results[failed]?.error || t('clientPage.delivery.loadError'));
    const nextCreatives = results[0].creatives || [];
    setCreatives(nextCreatives);
    setRevisionOfAssetId((current) => current && !nextCreatives.some((asset: any) => String(asset.id) === current && asset.status === 'changes_requested') ? '' : current);
    if (serviceType === 'meta_ads') {
      setCampaigns(results[1].campaigns || []);
      setMetrics(results[2].metrics || []);
    }
  }, [headers, serviceType, fromDate, toDate, t]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadProjects().catch((err) => {
      if (active) setError(err instanceof Error ? err.message : t('clientPage.delivery.loadError'));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadProjects, t]);

  useEffect(() => {
    if (!selectedProjectId) return;
    let active = true;
    loadWorkspace(selectedProjectId).catch((err) => {
      if (active) setError(err instanceof Error ? err.message : t('clientPage.delivery.loadError'));
    });
    return () => { active = false; };
  }, [selectedProjectId, loadWorkspace, t]);

  const refresh = async () => {
    setWorking(true); setError('');
    try { await loadProjects(); if (selectedProjectId) await loadWorkspace(selectedProjectId); }
    catch (err) { setError(err instanceof Error ? err.message : t('clientPage.delivery.loadError')); }
    finally { setWorking(false); }
  };

  const upload = async (event: FormEvent) => {
    event.preventDefault();
    if (!file || !selectedProjectId || working) return;
    const targetProjectId = selectedProjectId;
    const contextRequestId = workspaceRequestId.current;
    setWorking(true); setError(''); setMessage('');
    try {
      const uploadHeaders: Record<string, string> = {
        ...headers,
        'Content-Type': 'application/octet-stream',
        'X-File-Name': file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      };
      if (campaignId) uploadHeaders['X-Campaign-Id'] = campaignId;
      if (revisionOfAssetId) uploadHeaders['X-Revision-Of-Asset-Id'] = revisionOfAssetId;
      const response = await fetch(`/api/client/projects/${targetProjectId}/creatives`, {
        method: 'POST', headers: uploadHeaders, body: await file.arrayBuffer()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('clientPage.delivery.uploadError'));
      if (selectedProjectRef.current !== targetProjectId || workspaceRequestId.current !== contextRequestId) return;
      setFile(null); setCampaignId(''); setRevisionOfAssetId('');
      setMessage(t('clientPage.delivery.uploadSuccess'));
      await loadWorkspace(targetProjectId);
    } catch (err) { if (selectedProjectRef.current === targetProjectId && workspaceRequestId.current === contextRequestId) setError(err instanceof Error ? err.message : t('clientPage.delivery.uploadError')); }
    finally { setWorking(false); }
  };

  const review = async (assetId: number, decision: 'approved' | 'changes_requested') => {
    if (working) return;
    const targetProjectId = selectedProjectId;
    const contextRequestId = workspaceRequestId.current;
    setWorking(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/client/creatives/${assetId}/reviews`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment: reviewComments[assetId] || '' })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t('clientPage.delivery.reviewError'));
      if (selectedProjectRef.current !== targetProjectId || workspaceRequestId.current !== contextRequestId) return;
      setMessage(t('clientPage.delivery.reviewSuccess'));
      setReviewHistory(current => { const next = { ...current }; delete next[assetId]; return next; });
      await loadWorkspace(targetProjectId);
    } catch (err) { if (selectedProjectRef.current === targetProjectId && workspaceRequestId.current === contextRequestId) setError(err instanceof Error ? err.message : t('clientPage.delivery.reviewError')); }
    finally { setWorking(false); }
  };

  const toggleHistory = async (assetId: number) => {
    if (historyOpen[assetId]) { setHistoryOpen(current => ({ ...current, [assetId]: false })); return; }
    setHistoryOpen(current => ({ ...current, [assetId]: true }));
    if (reviewHistory[assetId]) return;
    const targetProjectId = selectedProjectRef.current;
    const requestId = ++historyRequestId.current;
    setHistoryLoading(assetId);
    try {
      const response = await fetch(`/api/client/creatives/${assetId}/reviews`, { headers });
      const result = await response.json();
      if (requestId !== historyRequestId.current || selectedProjectRef.current !== targetProjectId || !creatives.some(item => Number(item.id) === Number(assetId))) return;
      if (!response.ok) throw new Error(result.error || t('clientPage.delivery.loadError'));
      setReviewHistory(current => ({ ...current, [assetId]: result.reviews || [] }));
    } catch (err) {
      if (requestId === historyRequestId.current && selectedProjectRef.current === targetProjectId) {
        setError(err instanceof Error ? err.message : t('clientPage.delivery.loadError'));
        setHistoryOpen(current => ({ ...current, [assetId]: false }));
      }
    } finally { if (requestId === historyRequestId.current) setHistoryLoading(null); }
  };

  const download = async (assetId: number) => {
    try {
      const response = await fetch(`/api/client/creatives/${assetId}/download`, { headers });
      if (!response.ok) throw new Error(t('clientPage.delivery.downloadError'));
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = 'marketai-entregable'; document.body.appendChild(link);
      link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) { setError(err instanceof Error ? err.message : t('clientPage.delivery.downloadError')); }
  };

  if (loading) return <div className="rounded-2xl border border-white/10 bg-[#0d1527] p-8 text-sm text-slate-400">{t('clientPage.delivery.loading')}</div>;

  const card = 'rounded-2xl border border-white/10 bg-[#0d1527] p-5';
  return (
    <section className="space-y-5">
      <div className={`${card} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <h3 className="text-lg font-bold text-white">{t(`clientPage.delivery.${mode}Title`)}</h3>
          <p className="mt-1 text-xs text-slate-400">{t(`clientPage.delivery.${mode}Description`)}</p>
        </div>
        <button type="button" onClick={refresh} disabled={working} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${working ? 'animate-spin' : ''}`} /> {t('clientPage.delivery.refresh')}
        </button>
      </div>
      {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-xs text-teal-200">{message}</p>}
      {!projects.length ? <div className={`${card} border-dashed text-center`}><ShieldCheck className="mx-auto mb-3 h-8 w-8 text-slate-500"/><p className="text-sm font-semibold text-slate-200">{t('clientPage.delivery.noProjects')}</p><p className="mt-2 text-xs text-slate-500">{t('clientPage.delivery.noProjectsDescription')}</p></div> : (
        <>
          <div className={card}>
            <label className="mb-2 block text-xs font-semibold text-slate-300">{t('clientPage.delivery.project')}</label>
            <select value={selectedProjectId} onChange={(event) => { selectedProjectRef.current = event.target.value; workspaceRequestId.current++; historyRequestId.current++; setReviewHistory({}); setHistoryOpen({}); setHistoryLoading(null); setSelectedProjectId(event.target.value); setCampaignId(''); setRevisionOfAssetId(''); setFile(null); }} className="w-full rounded-xl border border-white/10 bg-[#111d33] px-4 py-3 text-sm text-white">
              {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
            </select>
            {selectedProject && <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-blue-200">{t(`clientPage.delivery.status.${selectedProject.status}`)}</span>
              {selectedProject.target_date && <span>{t('clientPage.delivery.targetDate')}: {new Date(selectedProject.target_date).toLocaleDateString(language === 'en' ? 'en-US' : language === 'pt' ? 'pt-BR' : 'es-AR')}</span>}
              {selectedProject.description && <p className="w-full leading-6">{selectedProject.description}</p>}
            </div>}
          </div>

          {mode === 'metrics' && (
            <div className={`${card} space-y-4`}>
              <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-blue-300"/><h4 className="font-semibold text-white">{t('clientPage.delivery.campaignPerformance')}</h4></div>
              <div className="flex flex-wrap gap-3">
                <label className="text-xs text-slate-400">{t('clientPage.delivery.from')}<input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="ml-2 rounded-lg border border-white/10 bg-[#111d33] px-2 py-2 text-white"/></label>
                <label className="text-xs text-slate-400">{t('clientPage.delivery.to')}<input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="ml-2 rounded-lg border border-white/10 bg-[#111d33] px-2 py-2 text-white"/></label>
                <button type="button" onClick={() => loadWorkspace(selectedProjectId).catch((err) => setError(err.message))} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">{t('clientPage.delivery.apply')}</button>
              </div>
              {campaigns.length > 0 && <p className="text-xs text-slate-400">{t('clientPage.delivery.campaigns')}: {campaigns.map((campaign) => campaign.name).join(' · ')}</p>}
              {metrics.length ? <div className="space-y-2">
                <p className="text-[11px] text-amber-200/80">{language === 'en' ? 'Reports shown here are manually imported; automatic Meta synchronization is not enabled.' : language === 'pt' ? 'Os relatórios exibidos aqui são importados manualmente; a sincronização automática com a Meta não está habilitada.' : 'Los reportes mostrados aquí se importan manualmente; la sincronización automática con Meta todavía no está habilitada.'}</p>
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="text-slate-500"><tr>{['campaign_name','report_date','source','spend','currency','impressions','reach','clicks','leads'].map((key) => <th key={key} className="px-3 py-3">{key === 'source' ? (language === 'en' ? 'Data source' : language === 'pt' ? 'Origem' : 'Origen') : t(`clientPage.delivery.columns.${key}`)}</th>)}</tr></thead><tbody className="divide-y divide-white/5">{metrics.map((row, index) => <tr key={`${row.campaign_id}-${row.report_date}-${index}`} className="text-slate-300"><td className="px-3 py-3">{row.campaign_name}</td><td className="px-3 py-3">{new Date(`${String(row.report_date).slice(0, 10)}T12:00:00`).toLocaleDateString(language === 'en' ? 'en-US' : language === 'pt' ? 'pt-BR' : 'es-AR')}</td><td className="px-3 py-3">{row.source === 'manual_import' ? (language === 'en' ? 'Manual import' : language === 'pt' ? 'Importação manual' : 'Importación manual') : row.source === 'meta_api' ? 'Meta API' : row.source || '—'}</td><td className="px-3 py-3">{row.spend == null ? '—' : (() => { try { return new Intl.NumberFormat(language === 'en' ? 'en-US' : language === 'pt' ? 'pt-BR' : 'es-AR', { style: 'currency', currency: row.currency || 'USD' }).format(Number(row.spend)); } catch { return String(row.spend); } })()}</td><td className="px-3 py-3">{row.currency || '—'}</td><td className="px-3 py-3">{row.impressions ?? '—'}</td><td className="px-3 py-3">{row.reach ?? '—'}</td><td className="px-3 py-3">{row.clicks ?? '—'}</td><td className="px-3 py-3">{row.leads ?? '—'}</td></tr>)}</tbody></table></div>
              </div> : <p className="text-xs text-slate-500">{t('clientPage.delivery.noMetrics')}</p>}
            </div>
          )}

          {mode === 'creatives' && (
            <>
              <form onSubmit={upload} className={`${card} space-y-4`}>
                <h4 className="font-semibold text-white">{t('clientPage.delivery.uploadTitle')}</h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input type="file" accept=".jpg,.jpeg,.png,.webp,.mp4,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full rounded-xl border border-white/10 bg-[#111d33] p-3 text-xs text-slate-300"/>
                  {campaigns.length > 0 && <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white"><option value="">{t('clientPage.delivery.noCampaign')}</option>{campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}</select>}
                  {creatives.some((asset) => asset.status === 'changes_requested') && <select value={revisionOfAssetId} onChange={(e) => setRevisionOfAssetId(e.target.value)} aria-label={language === 'en' ? 'Previous version' : language === 'pt' ? 'Versão anterior' : 'Versión anterior'} className="rounded-xl border border-amber-400/20 bg-[#111d33] px-3 py-3 text-xs text-white"><option value="">{language === 'en' ? 'New asset (not a revision)' : language === 'pt' ? 'Novo material (não é revisão)' : 'Material nuevo (no es una revisión)'}</option>{creatives.filter((asset) => asset.status === 'changes_requested').map((asset) => <option key={asset.id} value={asset.id}>#{asset.id} · {asset.original_filename}</option>)}</select>}
                </div>
                <p className="text-[11px] text-slate-500">{t('clientPage.delivery.allowedFiles')}</p>
                <button disabled={!file || working} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white disabled:opacity-50"><FileUp className="h-4 w-4"/>{t('clientPage.delivery.upload')}</button>
              </form>
              <div className={`${card} space-y-4`}>
                <h4 className="font-semibold text-white">{t('clientPage.delivery.sharedFiles')}</h4>
                {creatives.length ? creatives.map((asset) => (
                  <article key={asset.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div><p className="text-sm font-semibold text-white">{asset.original_filename}</p>{asset.revision_of_asset_id && <p className="mt-1 text-[10px] text-amber-200/80">{language === 'en' ? 'Revision of' : language === 'pt' ? 'Revisão de' : 'Versión de'} #{asset.revision_of_asset_id}</p>}<p className="mt-1 text-[11px] text-slate-500">{asset.mime_type} · {Math.ceil(asset.file_size / 1024)} KB</p>{asset.campaign_name && <p className="mt-1 text-[11px] text-blue-200/80">{language === 'en' ? 'Campaign' : language === 'pt' ? 'Campanha' : 'Campaña'}: {asset.campaign_name}</p>}</div>
                      <div className="flex items-center gap-2"><span className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${statusTone(asset.status)}`}>{t(`clientPage.delivery.status.${asset.status}`)}</span><button type="button" onClick={() => download(asset.id)} className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5" aria-label={t('clientPage.delivery.download')}><Download className="h-4 w-4"/></button></div>
                    </div>
                    <button type="button" onClick={() => toggleHistory(asset.id)} className="mt-3 text-[11px] font-semibold text-blue-300 hover:text-blue-200">{historyOpen[asset.id] ? (language === 'en' ? 'Hide history' : language === 'pt' ? 'Ocultar histórico' : 'Ocultar historial') : (language === 'en' ? 'View history' : language === 'pt' ? 'Ver histórico' : 'Ver historial')}</button>
                    {historyOpen[asset.id] && <div className="mt-2 space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                      {historyLoading === asset.id ? <p className="text-xs text-slate-500">{language === 'en' ? 'Loading history…' : language === 'pt' ? 'Carregando histórico…' : 'Cargando historial…'}</p> : reviewHistory[asset.id]?.length ? reviewHistory[asset.id].map((item) => <div key={item.id} className="border-l-2 border-blue-400/40 py-1 pl-3">
                        <p className="text-[11px] font-semibold text-slate-200">{language === 'en' ? 'Decision' : language === 'pt' ? 'Decisão' : 'Decisión'}: {item.decision === 'approved' ? (language === 'en' ? 'Approved' : language === 'pt' ? 'Aprovado' : 'Aprobado') : item.decision === 'changes_requested' ? (language === 'en' ? 'Changes requested' : language === 'pt' ? 'Alterações solicitadas' : 'Cambios solicitados') : item.decision === 'rejected' ? (language === 'en' ? 'Rejected' : language === 'pt' ? 'Rejeitado' : 'Rechazado') : item.decision}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{language === 'en' ? 'Reviewed by' : language === 'pt' ? 'Revisado por' : 'Revisó'} {item.reviewer_name} ({item.reviewer_role}) · {new Date(item.created_at).toLocaleString(language === 'en' ? 'en-US' : language === 'pt' ? 'pt-BR' : 'es-AR')}</p>
                        {item.comment && <p className="mt-1 whitespace-pre-wrap text-xs text-slate-400">{item.comment}</p>}
                      </div>) : <p className="text-xs text-slate-500">{language === 'en' ? 'No reviews yet.' : language === 'pt' ? 'Ainda não há revisões.' : 'Todavía no hay revisiones.'}</p>}
                    </div>}
                    {asset.latest_decision && <p className="mt-3 text-[11px] text-slate-500">{language === 'en' ? 'Latest review' : language === 'pt' ? 'Última revisão' : 'Última revisión'}: {asset.latest_decision === 'approved' ? (language === 'en' ? 'Approved' : language === 'pt' ? 'Aprovado' : 'Aprobado') : asset.latest_decision === 'changes_requested' ? (language === 'en' ? 'Changes requested' : language === 'pt' ? 'Alterações solicitadas' : 'Cambios solicitados') : asset.latest_decision === 'rejected' ? (language === 'en' ? 'Rejected' : language === 'pt' ? 'Rejeitado' : 'Rechazado') : asset.latest_decision}</p>}{asset.latest_comment && <p className="mt-2 whitespace-pre-wrap text-xs text-slate-400">{asset.latest_comment}</p>}
                    {asset.uploaded_by !== userId && asset.status === 'in_review' && (
                      <div className="mt-4 space-y-3 border-t border-white/5 pt-4">
                        <textarea value={reviewComments[asset.id] || ''} onChange={(e) => setReviewComments((current) => ({...current,[asset.id]:e.target.value}))} rows={2} maxLength={5000} placeholder={t('clientPage.delivery.reviewComment')} className="w-full rounded-xl border border-white/10 bg-[#111d33] p-3 text-xs text-white"/>
                        <div className="flex flex-wrap gap-2"><button type="button" disabled={working} onClick={() => review(asset.id,'approved')} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{t('clientPage.delivery.approve')}</button><button type="button" disabled={working} onClick={() => review(asset.id,'changes_requested')} className="rounded-lg border border-amber-400/20 px-4 py-2 text-xs font-semibold text-amber-200 disabled:opacity-50">{t('clientPage.delivery.requestChanges')}</button></div>
                      </div>
                    )}
                  </article>
                )) : <p className="text-xs text-slate-500">{t('clientPage.delivery.noFiles')}</p>}
              </div>
            </>
          )}
          {mode === 'store' && <div className={card}><h4 className="font-semibold text-white">{t('clientPage.delivery.storeProgress')}</h4><p className="mt-2 text-xs leading-6 text-slate-400">{selectedProject?.description || t('clientPage.delivery.storeProgressDescription')}</p><div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-300">{t('clientPage.delivery.projectStatus')}: {t(`clientPage.delivery.status.${selectedProject?.status}`)}</div></div>}
        </>
      )}
    </section>
  );
}
