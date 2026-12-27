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

  // Support ticket form state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketPriority, setTicketPriority] = useState('medium');
  const [ticketSuccess, setTicketSuccess] = useState('');

  useEffect(() => {
    async function fetchDashboard() {
      if (!token) return;
      try {
        const res = await fetch('/api/client/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setDashboardData(data);
        }
      } catch (err) {
        console.error('Error fetching dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, [token]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subject: ticketSubject, message: ticketMessage, priority: ticketPriority })
      });
      if (res.ok) {
        setTicketSuccess('Ticket creado exitosamente');
        setTicketSubject('');
        setTicketMessage('');
      }
    } catch (err) {
      console.error('Error creating ticket:', err);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            {user?.role.toUpperCase()} · PORTAL PRIVADO
          </span>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {user?.full_name}
          </h1>
          <p className="text-xs text-slate-500">{user?.email} · «Nosotros te llevamos los clientes, ustedes solo venden»</p>
        </div>

        <button
          onClick={() => setCurrentView('conductores-pro')}
          className="px-6 py-3 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
        >
          Contratar Nuevos Servicios
        </button>
      </div>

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
        <button
          onClick={() => setActiveTab('licenses')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'licenses' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Licencias y Dispositivos
        </button>
        <button
          onClick={() => setActiveTab('marketing')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'marketing' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          <BarChart2 className="w-3.5 h-3.5" /> Meta Ads
        </button>
        <button
          onClick={() => setActiveTab('social')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'social' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          <Share2 className="w-3.5 h-3.5" /> Redes y Creatividades
        </button>
        <button
          onClick={() => setActiveTab('store')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'store' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          <ShoppingBag className="w-3.5 h-3.5" /> Tienda Online
        </button>
        <button
          onClick={() => setActiveTab('downloads')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'downloads' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Descargas
        </button>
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <span className="text-xs text-slate-500">Suscripciones Activas</span>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  {dashboardData?.subscriptions?.length || 0}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <span className="text-xs text-slate-500">Licencias Emitidas</span>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  {dashboardData?.licenses?.length || 0}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <span className="text-xs text-slate-500">Campañas Activas</span>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">1</p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <span className="text-xs text-slate-500">Tickets de Soporte</span>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  {dashboardData?.tickets?.length || 0}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Estado de Contrataciones y Módulos</h3>
              <p className="text-xs text-slate-500">Los módulos habilitados corresponden a tus servicios activos en MarketAI.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">Activo</span>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Conductores Pro (App Android)</h4>
                  <p className="text-xs text-slate-500">Licencia, descargas y soporte habilitados.</p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">Conectado</span>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Gestión Meta Ads & Leads</h4>
                  <p className="text-xs text-slate-500">Campañas publicitarias y métricas en vivo.</p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100 text-purple-800">Disponible</span>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Tiendas Online WooCommerce</h4>
                  <p className="text-xs text-slate-500">Creación de tienda y catálogo profesional.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'subscriptions' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Suscripciones y Órdenes de Pago</h3>
            {dashboardData?.subscriptions?.length === 0 ? (
              <p className="text-xs text-slate-500">No tienes suscripciones activas actualmente.</p>
            ) : (
              <div className="space-y-4">
                {dashboardData?.subscriptions?.map((sub: any) => (
                  <div key={sub.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="space-y-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white">{sub.plan_name}</h4>
                      <p className="text-xs text-slate-500">Próxima renovación: {new Date(sub.current_period_end).toLocaleDateString()}</p>
                    </div>
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                      {sub.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'licenses' && (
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
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between font-mono text-xs">
                      <span>{lic.license_key}</span>
                      <span className="text-slate-500">Dispositivos: {lic.current_devices}/{lic.max_devices}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'marketing' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Panel de Campañas Meta Ads</h3>
                <p className="text-xs text-slate-500">Monitoreo de inversión publicitaria, alcance y clientes potenciales (Leads).</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Conectado</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Inversión Publicitaria</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">$45,000 ARS</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Alcance Total</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">38,400</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Clics (CTR 3.4%)</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">1,310</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-xs text-slate-500">Consultas Generadas (Leads)</span>
                <p className="text-2xl font-bold text-emerald-600">84</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'social' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Gestión de Creatividades y Aprobaciones</h3>
              <p className="text-xs text-slate-500">Revisa, aprueba o solicita cambios en las piezas de contenido preparadas por MarketAI.</p>
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">Pendiente de Aprobación</span>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">Campaña Captación de Clientes - Banner #1</h4>
                  <p className="text-xs text-slate-500">«Nosotros te llevamos los clientes, ustedes solo venden» - Formato Carrusel Meta</p>
                </div>
                <div className="flex items-center gap-3">
                  <button className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-500">Aprobar</button>
                  <button className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl">Solicitar Cambios</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'store' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tu Tienda Online Profesional (WooCommerce)</h3>
                <p className="text-xs text-slate-500">Estado de instalación, catálogo de productos y pedidos sincronizados.</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Instalada</span>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">tienda.marketai.com.ar</h4>
                <p className="text-xs text-slate-500">WooCommerce v8.9 · Pasarela de pago configurada</p>
              </div>
              <a href="#" className="px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 rounded-xl">Visitar Tienda</a>
            </div>
          </div>
        )}

        {activeTab === 'downloads' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Descargas de Software</h3>
            <div className="space-y-4">
              {dashboardData?.releases?.map((rel: any) => (
                <div key={rel.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="space-y-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white">Conductores Pro ({rel.version_number})</h4>
                    <p className="text-xs text-slate-500">{rel.changelog}</p>
                  </div>
                  <a
                    href={rel.file_path}
                    download
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Descargar APK
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Nuevo Ticket de Soporte</h3>
              {ticketSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {ticketSuccess}
                </div>
              )}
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
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Send className="w-4 h-4" /> Enviar Ticket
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
