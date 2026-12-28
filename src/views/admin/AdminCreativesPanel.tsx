import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Download, FileUp, Image, RefreshCw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

type Project = { id: number; name: string; client_name: string; client_email: string; service_type: string };
type Creative = {
  id: number; project_id: number; campaign_id: number | null; revision_of_asset_id?: number | null; campaign_name?: string | null; uploaded_by: number; original_filename: string;
  mime_type: string; file_size: number; status: string; created_at: string;
  latest_decision: string | null; latest_comment: string | null;
};
type Review = { id: number; reviewer_user_id: number; reviewer_name: string; reviewer_role: string; decision: string; comment: string | null; created_at: string };
type Locale = 'es' | 'en' | 'pt';

const copy: Record<Locale, Record<string, string>> = {
  es: {
    title: 'Materiales y creatividades', description: 'Revisá los archivos enviados por clientes y compartí nuevas piezas para aprobación.',
    project: 'Proyecto', loading: 'Cargando materiales…', refresh: 'Actualizar', noProjects: 'No hay proyectos disponibles.',
    noFiles: 'Todavía no hay materiales en este proyecto.', uploadTitle: 'Compartir nuevo material',
    chooseFile: 'Seleccionar archivo', upload: 'Subir material', uploading: 'Subiendo…',
    limit: 'Formatos: JPG, PNG, WebP, MP4 y PDF. Máximo 20 MB.',
    uploadError: 'No se pudo subir el archivo.', uploadSuccess: 'Material compartido correctamente.',
    loadError: 'No se pudieron cargar los materiales.', reviewError: 'No se pudo registrar la revisión.',
    reviewSuccess: 'Revisión registrada.', downloadError: 'No se pudo descargar el archivo.',
    download: 'Descargar archivo', status: 'Estado', client: 'Cliente', date: 'Fecha', uploader: 'Subido por usuario',
    approve: 'Aprobar', changes: 'Solicitar cambios', reject: 'Rechazar',
    comment: 'Comentario para el cliente (opcional)', emptyComment: 'Sin comentarios.',
    statuses: 'Estado de revisión', bytes: 'KB', adminUpload: 'Material compartido por MarketAI', history: 'Ver historial', hideHistory: 'Ocultar historial', historyLoading: 'Cargando historial…', noHistory: 'Todavía no hay revisiones.', reviewer: 'Revisó', decision: 'Decisión'
  },
  en: {
    title: 'Assets and creatives', description: 'Review client uploads and share new assets for approval.',
    project: 'Project', loading: 'Loading assets…', refresh: 'Refresh', noProjects: 'No projects are available.',
    noFiles: 'There are no assets in this project yet.', uploadTitle: 'Share a new asset',
    chooseFile: 'Choose file', upload: 'Upload asset', uploading: 'Uploading…',
    limit: 'Formats: JPG, PNG, WebP, MP4 and PDF. Maximum 20 MB.',
    uploadError: 'Could not upload the file.', uploadSuccess: 'Asset shared successfully.',
    loadError: 'Could not load assets.', reviewError: 'Could not save the review.',
    reviewSuccess: 'Review saved.', downloadError: 'Could not download the file.',
    download: 'Download file', status: 'Status', client: 'Client', date: 'Date', uploader: 'Uploaded by user',
    approve: 'Approve', changes: 'Request changes', reject: 'Reject',
    comment: 'Comment for the client (optional)', emptyComment: 'No comments.',
    statuses: 'Review status', bytes: 'KB', adminUpload: 'Asset shared by MarketAI', history: 'View history', hideHistory: 'Hide history', historyLoading: 'Loading history…', noHistory: 'No reviews yet.', reviewer: 'Reviewed by', decision: 'Decision'
  },
  pt: {
    title: 'Materiais e criativos', description: 'Revise os arquivos enviados pelos clientes e compartilhe novas peças para aprovação.',
    project: 'Projeto', loading: 'Carregando materiais…', refresh: 'Atualizar', noProjects: 'Não há projetos disponíveis.',
    noFiles: 'Ainda não há materiais neste projeto.', uploadTitle: 'Compartilhar novo material',
    chooseFile: 'Selecionar arquivo', upload: 'Enviar material', uploading: 'Enviando…',
    limit: 'Formatos: JPG, PNG, WebP, MP4 e PDF. Máximo de 20 MB.',
    uploadError: 'Não foi possível enviar o arquivo.', uploadSuccess: 'Material compartilhado com sucesso.',
    loadError: 'Não foi possível carregar os materiais.', reviewError: 'Não foi possível salvar a revisão.',
    reviewSuccess: 'Revisão salva.', downloadError: 'Não foi possível baixar o arquivo.',
    download: 'Baixar arquivo', status: 'Status', client: 'Cliente', date: 'Data', uploader: 'Enviado pelo usuário',
    approve: 'Aprovar', changes: 'Solicitar alterações', reject: 'Rejeitar',
    comment: 'Comentário para o cliente (opcional)', emptyComment: 'Sem comentários.',
    statuses: 'Status da revisão', bytes: 'KB', adminUpload: 'Material compartilhado pela MarketAI', history: 'Ver histórico', hideHistory: 'Ocultar histórico', historyLoading: 'Carregando histórico…', noHistory: 'Ainda não há revisões.', reviewer: 'Revisado por', decision: 'Decisão'
  }
};
const labels: Record<Locale, Record<string, string>> = {
  es: { uploaded: 'Recibido', in_review: 'En revisión', approved: 'Aprobado', changes_requested: 'Cambios solicitados', rejected: 'Rechazado' },
  en: { uploaded: 'Received', in_review: 'In review', approved: 'Approved', changes_requested: 'Changes requested', rejected: 'Rejected' },
  pt: { uploaded: 'Recebido', in_review: 'Em revisão', approved: 'Aprovado', changes_requested: 'Alterações solicitadas', rejected: 'Rejeitado' }
};

export function AdminCreativesPanel({ token }: { token: string }) {
  const { language } = useLanguage();
  const lang: Locale = language === 'en' || language === 'pt' ? language : 'es';
  const c = copy[lang];
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [creatives, setCreatives] = useState<Creative[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [revisionOfAssetId, setRevisionOfAssetId] = useState('');
  const [comments, setComments] = useState<Record<number, string>>({});
  const [reviewHistory, setReviewHistory] = useState<Record<number, Review[]>>({});
  const [historyOpen, setHistoryOpen] = useState<Record<number, boolean>>({});
  const [historyLoading, setHistoryLoading] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const projectCreativesRequestId = useRef(0);
  const selectedProjectRef = useRef(projectId);
  const historyRequestId = useRef(0);

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const load = useCallback(async () => {
    const requestId = ++projectCreativesRequestId.current;
    setLoading(true); setError('');
    try {
      const projectResponse = await fetch('/api/admin/projects', { headers });
      const projectData = await projectResponse.json();
      if (requestId !== projectCreativesRequestId.current) return;
      if (!projectResponse.ok) throw new Error(projectData.error || c.loadError);
      const allProjects = (projectData.projects || []) as Project[];
      setProjects(allProjects);
      const selectedId = allProjects.some(item => String(item.id) === projectId) ? projectId : String(allProjects[0]?.id || '');
      selectedProjectRef.current = selectedId;
      setProjectId(selectedId);
      if (!selectedId) { setCreatives([]); return; }
      const response = await fetch(`/api/admin/projects/${selectedId}/creatives`, { headers });
      const result = await response.json();
      if (requestId !== projectCreativesRequestId.current) return;
      if (!response.ok) throw new Error(result.error || c.loadError);
      const nextCreatives = result.creatives || [];
      setCreatives(nextCreatives);
      setRevisionOfAssetId(current => current && !nextCreatives.some((asset: Creative) => String(asset.id) === current && asset.status === 'changes_requested') ? '' : current);
    } catch (err) { if (requestId === projectCreativesRequestId.current) setError(err instanceof Error ? err.message : c.loadError); }
    finally { if (requestId === projectCreativesRequestId.current) setLoading(false); }
  }, [headers, projectId, c.loadError]);

  useEffect(() => { load(); }, [load]);

  const loadProjectCreatives = async (id: string) => {
    const requestId = ++projectCreativesRequestId.current;
    selectedProjectRef.current = id;
    projectCreativesRequestId.current++;
    historyRequestId.current++;
    setReviewHistory({}); setHistoryOpen({}); setHistoryLoading(null);
    setProjectId(id); setRevisionOfAssetId(''); setCreatives([]); setError('');
    if (!id) return;
    try {
      const response = await fetch(`/api/admin/projects/${id}/creatives`, { headers });
      const result = await response.json();
      if (requestId !== projectCreativesRequestId.current) return;
      if (!response.ok) throw new Error(result.error || c.loadError);
      setCreatives(result.creatives || []);
    } catch (err) { if (requestId === projectCreativesRequestId.current) setError(err instanceof Error ? err.message : c.loadError); }
  };

  const upload = async (event: FormEvent) => {
    event.preventDefault();
    if (!file || !projectId || working) return;
    if (file.size === 0 || file.size > 20 * 1024 * 1024) {
      setError(c.limit); return;
    }
    const targetProjectId = projectId;
    const contextRequestId = projectCreativesRequestId.current;
    setWorking(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/projects/${targetProjectId}/creatives`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/octet-stream', 'X-File-Name': file.name.replace(/[^a-zA-Z0-9._-]/g, '_'), ...(revisionOfAssetId ? { 'X-Revision-Of-Asset-Id': revisionOfAssetId } : {}) },
        body: await file.arrayBuffer()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || c.uploadError);
      if (selectedProjectRef.current !== targetProjectId || projectCreativesRequestId.current !== contextRequestId) return;
      setFile(null); setRevisionOfAssetId(''); setMessage(c.uploadSuccess);
      await loadProjectCreatives(targetProjectId);
    } catch (err) { if (selectedProjectRef.current === targetProjectId && projectCreativesRequestId.current === contextRequestId) setError(err instanceof Error ? err.message : c.uploadError); }
    finally { setWorking(false); }
  };

  const review = async (assetId: number, decision: 'approved' | 'changes_requested' | 'rejected') => {
    if (workingId !== null) return;
    const targetProjectId = projectId;
    const contextRequestId = projectCreativesRequestId.current;
    setWorkingId(assetId); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/creatives/${assetId}/reviews`, {
        method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment: comments[assetId] || '' })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || c.reviewError);
      if (selectedProjectRef.current !== targetProjectId || projectCreativesRequestId.current !== contextRequestId) return;
      setMessage(c.reviewSuccess);
      setReviewHistory(current => { const next = { ...current }; delete next[assetId]; return next; });
      await loadProjectCreatives(targetProjectId);
    } catch (err) { if (selectedProjectRef.current === targetProjectId && projectCreativesRequestId.current === contextRequestId) setError(err instanceof Error ? err.message : c.reviewError); }
    finally { setWorkingId(null); }
  };

  const toggleHistory = async (assetId: number) => {
    if (historyOpen[assetId]) { setHistoryOpen(current => ({ ...current, [assetId]: false })); return; }
    setHistoryOpen(current => ({ ...current, [assetId]: true }));
    if (reviewHistory[assetId]) return;
    const targetProjectId = selectedProjectRef.current;
    const requestId = ++historyRequestId.current;
    setHistoryLoading(assetId);
    try {
      const response = await fetch(`/api/admin/creatives/${assetId}/reviews`, { headers });
      const result = await response.json();
      if (requestId !== historyRequestId.current || selectedProjectRef.current !== targetProjectId || !creatives.some(item => item.id === assetId)) return;
      if (!response.ok) throw new Error(result.error || c.reviewError);
      setReviewHistory(current => ({ ...current, [assetId]: result.reviews || [] }));
    } catch (err) { if (requestId === historyRequestId.current && selectedProjectRef.current === targetProjectId) { setError(err instanceof Error ? err.message : c.reviewError); setHistoryOpen(current => ({ ...current, [assetId]: false })); } }
    finally { if (requestId === historyRequestId.current) setHistoryLoading(null); }
  };

  const download = async (assetId: number) => {
    try {
      const response = await fetch(`/api/admin/creatives/${assetId}/download`, { headers });
      if (!response.ok) throw new Error(c.downloadError);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = creatives.find(item => item.id === assetId)?.original_filename || 'marketai-asset';
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) { setError(err instanceof Error ? err.message : c.downloadError); }
  };

  const field = 'w-full rounded-xl border border-white/10 bg-[#111d33] px-3 py-3 text-xs text-white';
  return <section className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-bold text-white">{c.title}</h2><p className="mt-1 text-xs text-slate-400">{c.description}</p></div>
      <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>{c.refresh}</button>
    </div>
    {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
    {message && <p role="status" className="rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-xs text-teal-200">{message}</p>}
    {!loading && !projects.length ? <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-xs text-slate-500">{c.noProjects}</div> : <>
      <form onSubmit={upload} className="grid gap-3 rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#121e39] to-[#0d1527] p-5 md:grid-cols-2">
        <h3 className="md:col-span-2 flex items-center gap-2 text-sm font-bold text-white"><FileUp className="h-4 w-4 text-blue-300"/>{c.uploadTitle}</h3>
        <select required value={projectId} onChange={event => loadProjectCreatives(event.target.value)} className={field}>
          <option value="">{c.project}</option>{projects.map(item => <option key={item.id} value={item.id}>{item.name} · {item.client_name}</option>)}
        </select>
        <input key={file ? file.name : 'empty'} required type="file" accept=".jpg,.jpeg,.png,.webp,.mp4,.pdf" onChange={event => setFile(event.target.files?.[0] || null)} aria-label={c.chooseFile} className={field}/>
        {creatives.some(asset => asset.status === 'changes_requested') && <select value={revisionOfAssetId} onChange={event => setRevisionOfAssetId(event.target.value)} aria-label={lang === 'en' ? 'Previous version' : lang === 'pt' ? 'Versão anterior' : 'Versión anterior'} className={field}><option value="">{lang === 'en' ? 'New asset (not a revision)' : lang === 'pt' ? 'Novo material (não é revisão)' : 'Material nuevo (no es una revisión)'}</option>{creatives.filter(asset => asset.status === 'changes_requested').map(asset => <option key={asset.id} value={asset.id}>#{asset.id} · {asset.original_filename}</option>)}</select>}
        <p className="text-[11px] text-slate-500 md:col-span-2">{c.limit}</p>
        <button disabled={!file || !projectId || working} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white disabled:opacity-50">{working ? c.uploading : c.upload}</button>
      </form>
      {loading ? <div className="rounded-2xl border border-white/10 bg-[#0d1527] p-8 text-center text-xs text-slate-400">{c.loading}</div> : creatives.length ? <div className="grid gap-4 xl:grid-cols-2">
        {creatives.map(asset => <article key={asset.id} className="rounded-2xl border border-white/10 bg-[#0d1527] p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><div className="flex items-center gap-2 text-blue-300"><Image className="h-4 w-4"/><span className="text-[9px] font-bold uppercase tracking-[.15em]">CREATIVE #{asset.id}</span></div><h3 className="mt-2 break-words text-sm font-bold text-white">{asset.original_filename}</h3>{asset.revision_of_asset_id && <p className="mt-1 text-[10px] text-amber-200/80">{lang === 'en' ? 'Revision of' : lang === 'pt' ? 'Revisão de' : 'Versión de'} #{asset.revision_of_asset_id}</p>}<p className="mt-1 text-[11px] text-slate-500">{asset.mime_type} · {Math.ceil(asset.file_size / 1024)} KB · {new Date(asset.created_at).toLocaleDateString(lang === 'en' ? 'en-US' : lang === 'pt' ? 'pt-BR' : 'es-AR')}</p>{asset.campaign_name && <p className="mt-1 text-[11px] text-blue-200/80">{lang === 'en' ? 'Campaign' : lang === 'pt' ? 'Campanha' : 'Campaña'}: {asset.campaign_name}</p>}<p className="mt-1 text-[11px] text-slate-500">{c.uploader} #{asset.uploaded_by}</p></div>
            <span className="shrink-0 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-[10px] font-semibold text-blue-200">{labels[lang][asset.status] || asset.status}</span>
          </div>
          {asset.latest_comment && <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/5 bg-white/[0.025] p-3 text-xs text-slate-400">{asset.latest_comment}</p>}
          <button type="button" onClick={() => toggleHistory(asset.id)} className="mt-3 text-[11px] font-semibold text-blue-300 hover:text-blue-200">{historyOpen[asset.id] ? c.hideHistory : c.history}</button>
          {historyOpen[asset.id] && <div className="mt-2 space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
            {historyLoading === asset.id ? <p className="text-xs text-slate-500">{c.historyLoading}</p> : reviewHistory[asset.id]?.length ? reviewHistory[asset.id].map(item => <div key={item.id} className="border-l-2 border-blue-400/40 pl-3 py-1">
              <p className="text-[11px] font-semibold text-slate-200">{c.decision}: {labels[lang][item.decision] || item.decision}</p>
              <p className="mt-1 text-[10px] text-slate-500">{c.reviewer} {item.reviewer_name} ({item.reviewer_role}) · {new Date(item.created_at).toLocaleString(lang === 'en' ? 'en-US' : lang === 'pt' ? 'pt-BR' : 'es-AR')}</p>
              {item.comment && <p className="mt-1 whitespace-pre-wrap text-xs text-slate-400">{item.comment}</p>}
            </div>) : <p className="text-xs text-slate-500">{c.noHistory}</p>}
          </div>}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[.06] pt-4">
            <button type="button" onClick={() => download(asset.id)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-white/5"><Download className="h-3.5 w-3.5"/>{c.download}</button>
            {asset.status === 'uploaded' && <button type="button" onClick={() => review(asset.id,'approved')} disabled={workingId === asset.id} className="rounded-lg bg-teal-600 px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-50"><ShieldCheck className="mr-1 inline h-3.5 w-3.5"/>{c.approve}</button>}
            {asset.status === 'uploaded' && <button type="button" onClick={() => review(asset.id,'changes_requested')} disabled={workingId === asset.id} className="rounded-lg border border-amber-400/20 px-3 py-2 text-[10px] font-semibold text-amber-200 disabled:opacity-50">{c.changes}</button>}
            {asset.status === 'uploaded' && <button type="button" onClick={() => review(asset.id,'rejected')} disabled={workingId === asset.id} className="rounded-lg border border-rose-400/20 px-3 py-2 text-[10px] font-semibold text-rose-200 disabled:opacity-50">{c.reject}</button>}
          </div>
          {asset.status === 'uploaded' && <textarea value={comments[asset.id] || ''} onChange={event => setComments(current => ({...current,[asset.id]:event.target.value}))} maxLength={5000} rows={2} placeholder={c.comment} className={`mt-3 ${field}`}/>}
        </article>)}
      </div> : <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-5 py-10 text-center text-xs text-slate-500">{c.noFiles}</div>}
    </>}
  </section>;
}
