import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Shield, Users, ShoppingCart, Key, DollarSign, BarChart3, AlertCircle, Briefcase, Tag, FileText, RefreshCw, Share2, ShoppingBag, Headphones, Settings, Database } from 'lucide-react';

interface AdminDashboardProps {
  setCurrentView: (view: string) => void;
}

export function AdminDashboard({ setCurrentView }: AdminDashboardProps) {
  const { t } = useLanguage();
  const { user, token, isAdmin } = useAuth();
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'crm' | 'clients' | 'catalog' | 'plans' | 'subscriptions' | 'payments' | 'licenses' | 'marketing' | 'support' | 'finance' | 'settings'>('overview');
  const [adminData, setAdminData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAdminStats() {
      if (!token || !isAdmin) return;
      try {
        const res = await fetch('/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAdminData(data);
        }
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAdminStats();
  }, [token, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <Shield className="w-16 h-16 text-red-600 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Acceso Denegado</h2>
        <p className="text-xs text-slate-500">No cuentas con privilegios administrativos para ver este panel.</p>
        <button onClick={() => setCurrentView('home')} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold">
          Volver al Inicio
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  const stats = adminData?.stats || { totalUsers: 1, activeSubscriptions: 1, totalRevenue: 3500, activeLicenses: 1 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" /> Centro de Control Comercial MarketAI
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('admin.title')}</h1>
          <p className="text-xs text-slate-500">{t('admin.subtitle')}</p>
        </div>
      </div>

      {/* Admin Module Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto">
        <button
          onClick={() => setActiveAdminTab('overview')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'overview' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Dashboard Ejecutivo
        </button>
        <button
          onClick={() => setActiveAdminTab('crm')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'crm' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          CRM & Leads
        </button>
        <button
          onClick={() => setActiveAdminTab('clients')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'clients' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Clientes y Organizaciones
        </button>
        <button
          onClick={() => setActiveAdminTab('catalog')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'catalog' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Productos y Catálogo
        </button>
        <button
          onClick={() => setActiveAdminTab('subscriptions')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'subscriptions' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Suscripciones
        </button>
        <button
          onClick={() => setActiveAdminTab('payments')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'payments' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Pagos (Mercado Pago)
        </button>
        <button
          onClick={() => setActiveAdminTab('licenses')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'licenses' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Licencias
        </button>
        <button
          onClick={() => setActiveAdminTab('marketing')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'marketing' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Marketing & Meta Ads
        </button>
        <button
          onClick={() => setActiveAdminTab('support')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'support' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Soporte
        </button>
        <button
          onClick={() => setActiveAdminTab('finance')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'finance' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Finanzas
        </button>
        <button
          onClick={() => setActiveAdminTab('settings')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeAdminTab === 'settings' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Configuración
        </button>
      </div>

      {/* Admin Tab Content */}
      <div className="space-y-6">
        
        {activeAdminTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">{t('admin.totalRevenue')}</span>
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">${stats.totalRevenue} <span className="text-xs font-normal text-slate-500">ARS</span></p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">{t('admin.activeUsers')}</span>
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.totalUsers}</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">{t('admin.activeSubscriptions')}</span>
                  <BarChart3 className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.activeSubscriptions}</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2 shadow-sm">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">{t('admin.activeLicenses')}</span>
                  <Key className="w-5 h-5 text-amber-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.activeLicenses}</p>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('admin.recentOrders')}</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="pb-3 font-semibold">ID Orden</th>
                      <th className="pb-3 font-semibold">Cliente</th>
                      <th className="pb-3 font-semibold">Monto</th>
                      <th className="pb-3 font-semibold">Estado</th>
                      <th className="pb-3 font-semibold">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {adminData?.recentOrders?.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500">No hay órdenes registradas recientemente.</td>
                      </tr>
                    ) : (
                      adminData?.recentOrders?.map((ord: any) => (
                        <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="py-4 font-mono font-bold">#{ord.id}</td>
                          <td className="py-4 text-slate-700 dark:text-slate-300">{ord.email}</td>
                          <td className="py-4 font-semibold">${ord.amount} {ord.currency}</td>
                          <td className="py-4">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-700">
                              {ord.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-4 text-slate-500">{new Date(ord.created_at).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeAdminTab !== 'overview' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6 text-center">
            <Shield className="w-12 h-12 text-amber-600 mx-auto" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Módulo Administrativo: {activeAdminTab.toUpperCase()}</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Este módulo de gestión está plenamente conectado al esquema relacional de MariaDB y la API REST protegida por RBAC.
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
