import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { User, CreditCard, Key, Download, Headphones, Shield, CheckCircle2, Clock, AlertCircle, BarChart2, Share2, ShoppingBag, FileText, Send } from 'lucide-react';

interface ClientDashboardProps {
  setCurrentView: (view: string) => void;
}

export function ClientDashboard({ setCurrentView }: ClientDashboardProps) {
  const { t } = useLanguage();
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'subscriptions' | 'licenses' | 'marketing' | 'social' | 'store' | 'downloads' | 'support'>('overview');
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  // Support ticket form state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketPriority, setTicketPriority] = useState('medium');
  const [ticketSuccess, setTicketSuccess] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [ticketLoading, setTicketLoading] = useState(false);
  const [downloadingRelease, setDownloadingRelease] = useState<number | null>(null);
  const [downloadError, setDownloadError] = useState('');

  const activeEntitlements = [
    ...(dashboardData?.subscriptions || []).filter((item: any) =>
      ['active', 'trialing'].includes(item.status) &&
      item.current_period_end &&
      new Date(item.current_period_end).getTime() > Date.now()
    ).map((item: any) => ({ name: item.product_name || item.plan_name, slug: item.product_slug || '', source: 'subscription' })),
    ...(dashboardData?.licenses || []).filter((item: any) =>
      item.status === 'active' && new Date(item.expires_at).getTime() > Date.now()
    ).map((item: any) => ({ name: item.product_name, slug: item.product_slug || '', source: 'license' })),
    // Only approved one-time orders grant a permanent purchase entitlement.
    // Subscription-linked orders must follow the subscription's current status and period.
    ...(dashboardData?.orders || []).filter((item: any) =>
      item.status === 'approved' && !item.subscription_id
    ).map((item: any) => ({ name: item.product_name || item.plan_name, slug: item.product_slug || '', source: 'purchase' }))
  ].filter((item: any, index: number, all: any[]) => all.findIndex((candidate: any) => candidate.slug && candidate.slug === item.slug) === index);
  const activeSlugs = activeEntitlements.map((item: any) => String(item.slug).toLowerCase());
  const hasAdsModule = activeSlugs.some((slug: string) => /meta|ads|agencia|marketing|publicidad/.test(slug));
  const hasStoreModule = activeSlugs.some((slug: string) => /tienda|ecommerce|e-commerce|woocommerce|shopify|tiendanube/.test(slug));
  const hasLicenses = (dashboardData?.licenses || []).some((item: any) =>
    item.status === 'active' && new Date(item.expires_at).getTime() > Date.now()
  );
  const hasDownloads = (dashboardData?.releases || []).length > 0;

  useEffect(() => {
    async function fetchDashboard() {
      if (!token) { setLoading(false); return; }
      try {
        setDashboardError('');
        const res = await fetch('/api/client/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'No se pudo cargar tu portal');
        setDashboardData(data);
      } catch (err) {
        setDashboardError(err instanceof Error ? err.message : 'Error al cargar tu portal');
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, [token]);

  const handleDownload = async (releaseId: number, version: string) => {
    if (!token || downloadingRelease !== null) return;
    setDownloadingRelease(releaseId);
    setDownloadError('');
    try {
      const response = await fetch(`/api/downloads/${releaseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'No se pudo descargar el archivo');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `Conductores-Pro-${version.replace(/[^a-zA-Z0-9._-]/g, '_')}.apk`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Error al descargar el archivo');
    } finally {
      setDownloadingRelease(null);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || ticketLoading) return;
    setTicketLoading(true);
    setTicketSuccess('');
    setTicketError('');
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subject: ticketSubject, message: ticketMessage, priority: ticketPriority })
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'No se pudo crear el ticket');
      setTicketSuccess('Ticket creado exitosamente');
      setTicketSubject('');
      setTicketMessage('');
      const refreshed = await fetch('/api/client/dashboard', { headers: { Authorization: `Bearer ${token}` } });
      if (refreshed.ok) setDashboardData(await refreshed.json());
    } catch (err) {
      setTicketError(err instanceof Error ? err.message : 'Error al crear el ticket');
    } finally {
      setTicketLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 space-y-8 text-slate-100">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-[26px] border border-blue-300/15 bg-[radial-gradient(ellipse_at_90%_10%,rgba(49,92,245,.2),transparent_42%),linear-gradient(125deg,#121e39,#0b1222)] p-8 shadow-[0_22px_70px_rgba(0,0,0,.22)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            {user?.role.toUpperCase()} · PORTAL PRIVADO
          </span>
          <h1 className="font-['Space_Grotesk'] text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {user?.full_name}
          </h1>
          <p className="text-xs text-slate-500">{user?.email} · «Nosotros te llevamos los clientes, ustedes solo venden»</p>
        </div>

        <button
          onClick={() => setCurrentView('home')}
          className="px-6 py-3 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
        >
          Contratar Nuevos Servicios
        </button>
      </div>

      {dashboardError && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-xs text-rose-200">{dashboardError} · Actualizá la página para volver a intentar.</div>}

      {/* Modular Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'overview' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Resumen General
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'subscriptions' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Suscripciones y Pagos
        </button>
        {hasLicenses && <button onClick={() => setActiveTab('licenses')} className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'licenses' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>Licencias y dispositivos</button>}
        {hasAdsModule && <><button onClick={() => setActiveTab('marketing')} className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'marketing' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}><BarChart2 className="w-3.5 h-3.5"/> Meta Ads</button><button onClick={() => setActiveTab('social')} className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'social' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}><Share2 className="w-3.5 h-3.5"/> Creatividades</button></>}
        {hasStoreModule && <button onClick={() => setActiveTab('store')} className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'store' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}><ShoppingBag className="w-3.5 h-3.5"/> Tienda online</button>}
        {hasDownloads && <button onClick={() => setActiveTab('downloads')} className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'downloads' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>Descargas</button>}
        <button
          onClick={() => setActiveTab('support')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'support' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Soporte
        </button>
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#101a2d] p-5"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Suscripciones activas</span><p className="mt-3 text-3xl font-bold text-white">{dashboardData?.subscriptions?.filter((sub: any) => ['active', 'trialing'].includes(sub.status)).length || 0}</p></div>
              <div className="rounded-2xl border border-white/10 bg-[#101a2d] p-5"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Licencias emitidas</span><p className="mt-3 text-3xl font-bold text-white">{dashboardData?.licenses?.length || 0}</p></div>
              <div className="rounded-2xl border border-white/10 bg-[#101a2d] p-5"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Servicios habilitados</span><p className="mt-3 text-3xl font-bold text-white">{activeEntitlements.length}</p></div>
              <div className="rounded-2xl border border-white/10 bg-[#101a2d] p-5"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Solicitudes de soporte</span><p className="mt-3 text-3xl font-bold text-white">{dashboardData?.tickets?.length || 0}</p></div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-[#0d1527] p-6 sm:p-8 space-y-5">
              <div><h3 className="text-lg font-bold text-white">Tus productos y servicios</h3><p className="mt-1 text-xs text-slate-400">Este portal muestra únicamente los servicios con una suscripción vigente o una licencia activa en tu cuenta.</p></div>
              {activeEntitlements.length ? <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{activeEntitlements.map((item: any) => <article key={item.slug || item.name} className="rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#14213b] to-[#0d1527] p-5"><span className="inline-flex rounded-full border border-teal-300/20 bg-teal-300/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-teal-200">Servicio habilitado</span><h4 className="mt-4 text-base font-bold text-white">{item.name}</h4><p className="mt-2 text-xs leading-6 text-slate-400">{item.source === 'license' ? 'Producto con licencia vinculada a tu cuenta.' : 'Producto incluido en una suscripción vigente.'}</p></article>)}</div> : <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-7 text-center"><p className="text-sm font-semibold text-slate-200">Todavía no tenés servicios habilitados.</p><p className="mt-2 text-xs text-slate-500">Cuando contrates un producto o servicio, aparecerá aquí su espacio de gestión.</p><button onClick={() => setCurrentView('home')} className="mt-4 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white">Explorar soluciones MarketAI</button></div>}
            </div>
          </div>
        )}

        {activeTab === 'subscriptions' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Mis suscripciones</h3>
              {dashboardData?.subscriptions?.length ? (
                <div className="space-y-3">
                  {dashboardData.subscriptions.map((sub: any) => (
                    <div key={sub.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <h4 className="font-semibold text-slate-900 dark:text-white">{sub.plan_name}</h4>
                        <p className="text-xs text-slate-500">Período hasta: {new Date(sub.current_period_end).toLocaleDateString('es-AR')}</p>
                      </div>
                      <span className="w-fit rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-[10px] font-bold uppercase text-blue-300">{sub.status}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-xs text-slate-500">Todavía no hay suscripciones asociadas a tu cuenta.</p>}
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Historial de órdenes</h3>
              {dashboardData?.orders?.length ? (
                <div className="space-y-3">
                  {dashboardData.orders.map((order: any) => (
                    <div key={order.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div><b className="text-sm text-slate-900 dark:text-white">Orden #{order.id}</b><p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleDateString('es-AR')} · {order.currency}</p></div>
                      <div className="flex items-center gap-3"><b className="text-sm text-slate-900 dark:text-white">{new Intl.NumberFormat('es-AR',{style:'currency',currency:order.currency || 'ARS'}).format(Number(order.amount) || 0)}</b><span className="rounded-full border border-slate-600/40 bg-slate-700/30 px-2.5 py-1 text-[9px] font-bold uppercase text-slate-300">{order.status}</span></div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-xs text-slate-500">Todavía no hay órdenes de pago registradas.</p>}
              <p className="text-[10px] text-slate-500">La contratación y los pagos online se habilitarán después del despliegue de MarketAI.</p>
            </div>
          </div>
        )}

        {activeTab === 'licenses' && hasLicenses && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Licencias y Dispositivos Autorizados</h3>
            {dashboardData?.licenses?.length === 0 ? (
              <p className="text-xs text-slate-500">No hay licencias registradas.</p>
            ) : (
              <div className="space-y-4">
                {dashboardData?.licenses?.map((lic: any) => (
                  <div key={lic.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white">{lic.product_name}</span>
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700">{lic.status}</span>
                    </div>
                    <div className="p-3 bg-white dark:bg-[#0a1120] rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-between font-mono text-xs">
                      <span>{lic.license_key}</span>
                      <span className="text-slate-500">Dispositivos: {lic.current_devices}/{lic.max_devices}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'marketing' && hasAdsModule && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Panel de Campañas Meta Ads</h3>
                <p className="text-xs text-slate-500">Las estadísticas se mostrarán cuando se conecte una cuenta publicitaria real.</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">Sin conectar</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Inversión Publicitaria</span>
                <p className="text-lg font-semibold text-slate-400">Sin datos</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Alcance Total</span>
                <p className="text-lg font-semibold text-slate-400">Sin datos</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Clics</span>
                <p className="text-lg font-semibold text-slate-400">Sin datos</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Consultas Generadas (Leads)</span>
                <p className="text-lg font-semibold text-slate-400">Sin datos</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'social' && hasAdsModule && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Gestión de Creatividades y Aprobaciones</h3>
              <p className="text-xs text-slate-500">Revisa, aprueba o solicita cambios en las piezas de contenido preparadas por MarketAI.</p>
            </div>

            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/30 px-6 py-10 text-center">
              <Share2 className="mx-auto mb-3 h-8 w-8 text-slate-500" />
              <h4 className="text-sm font-semibold text-slate-200">Todavía no hay creatividades asignadas</h4>
              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">Cuando tu servicio de marketing esté activo, vas a poder revisar las piezas, aprobarlas o solicitar cambios desde este espacio.</p>
            </div>
          </div>
        )}

        {activeTab === 'store' && hasStoreModule && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tu Tienda Online Profesional (WooCommerce)</h3>
                <p className="text-xs text-slate-500">La información de tu tienda aparecerá cuando el servicio esté contratado y asociado a tu cuenta.</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">Sin asignar</span>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Tienda online</h4>
                <p className="text-xs text-slate-500">Todavía no hay una tienda asociada a tu cuenta.</p>
              </div>
              <span className="text-xs text-slate-500">No disponible</span>
            </div>
          </div>
        )}

        {activeTab === 'downloads' && hasDownloads && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Descargas de Software</h3>
            <div className="space-y-4">
              {downloadError && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{downloadError}</p>}
              {dashboardData?.releases?.length ? dashboardData.releases.map((rel: any) => (
                <div key={rel.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="space-y-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white">Conductores Pro ({rel.version_number})</h4>
                    <p className="text-xs text-slate-500">{rel.changelog}</p>
                  </div>
                  <button type="button" onClick={() => handleDownload(rel.id, rel.version_number)} disabled={downloadingRelease !== null} className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors flex items-center gap-2 disabled:opacity-50">
                    <Download className="w-4 h-4" />
                    {downloadingRelease === rel.id ? 'Preparando descarga…' : 'Descargar APK'}
                  </button>
                </div>
              )) : <p className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-500">Todavía no hay versiones descargables publicadas para tu cuenta.</p>}
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Nuevo Ticket de Soporte</h3>
              {ticketSuccess && (
                <div className="p-3 bg-emerald-500/10 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {ticketSuccess}
                </div>
              )}
              {ticketError && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{ticketError}</div>}
              <form onSubmit={handleCreateTicket} className="space-y-4">
                <input
                  type="text"
                  required
                  placeholder="Asunto de la consulta"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Describe tu consulta..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <button type="submit" disabled={ticketLoading} className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-2 disabled:opacity-50">
                  <Send className="w-4 h-4" /> {ticketLoading ? 'Enviando…' : 'Enviar Ticket'}
                </button>
              </form>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Historial de Tickets</h3>
              {dashboardData?.tickets?.length === 0 ? (
                <p className="text-xs text-slate-500">No hay tickets abiertos.</p>
              ) : (
                <div className="space-y-4">
                  {dashboardData?.tickets?.map((tkt: any) => (
                    <div key={tkt.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900 dark:text-white">{tkt.subject}</h4>
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">{tkt.status}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{tkt.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
