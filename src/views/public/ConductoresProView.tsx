import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, Download, ShieldCheck, Zap, ArrowRight, Smartphone, Clock, Award, AlertCircle } from 'lucide-react';

interface ConductoresProViewProps {
  setCurrentView: (view: string) => void;
}

export function ConductoresProView({ setCurrentView }: ConductoresProViewProps) {
  const { t } = useLanguage();
  const { isAuthenticated, token } = useAuth();
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      setCurrentView('login');
      return;
    }

    setLoadingCheckout(true);
    setCheckoutError('');

    try {
      const res = await fetch('/api/payments/create-preference', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ plan_id: 1 })
      });

      const data = await res.json();
      if (res.ok && data.init_point) {
        // Redirect to Mercado Pago Sandbox checkout
        window.location.href = data.init_point;
      } else {
        setCheckoutError(data.error || 'Error al iniciar la pasarela de pagos');
      }
    } catch (err) {
      setCheckoutError('Error de conexión con el servidor de pagos');
    } finally {
      setLoadingCheckout(false);
    }
  };

  return (
    <div className="space-y-20 pb-20">
      
      {/* Product Hero */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28 bg-gradient-to-b from-blue-50/60 via-transparent to-transparent dark:from-blue-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5" />
                7 días de prueba gratis sin compromiso
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                {t('conductores.title')}
              </h1>

              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                {t('conductores.description')}
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={handleSubscribe}
                  disabled={loadingCheckout}
                  className="px-8 py-4 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/25 flex items-center gap-2"
                >
                  {loadingCheckout ? 'Procesando...' : t('conductores.subscribeBtn')}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#download-section"
                  className="px-8 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  {t('client.downloadApk')}
                </a>
              </div>

              {checkoutError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {checkoutError}
                </div>
              )}
            </div>

            {/* Product Mockup / Badge Box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
                    CP
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Conductores Pro v2.4</h3>
                    <p className="text-xs text-slate-500">Android 8.0+</p>
                  </div>
                </div>
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                  Activo
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-500">Optimización de Rutas IA</span>
                  <span className="font-semibold text-emerald-600">Activado</span>
                </div>
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-500">Cálculo de Ganancias Netas</span>
                  <span className="font-semibold text-emerald-600">En tiempo real</span>
                </div>
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-500">Alertas de Alta Demanda</span>
                  <span className="font-semibold text-emerald-600">Sincronizado</span>
                </div>
              </div>

              <div className="pt-2 text-center text-xs text-slate-500">
                Licenciamiento centralizado automatizado por MarketAI
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('conductores.featuresTitle')}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Diseñado específicamente para resolver los desafíos diarios de los conductores profesionales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Rutas Inteligentes</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Algoritmos avanzados para evitar congestiones y maximizar los viajes completados por hora.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Ganancias Netas</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Descuento automático de combustible, desgaste y comisiones de plataforma para conocer tu utilidad real.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Zonas de Demanda</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Predicción en vivo de tarifas dinámicas y áreas con mayor concentración de pasajeros solicitantes.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">
              04
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Seguridad Avanzada</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Monitoreo de velocidad, alertas de fatiga y botones de emergencia integrados en la interfaz.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('conductores.pricingTitle')}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Comienza gratis hoy mismo. Sin contratos de permanencia.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border-2 border-blue-600 rounded-3xl p-8 lg:p-12 shadow-xl max-w-xl mx-auto space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-bl-xl">
            Más Popular
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{t('conductores.monthlyPlan')}</h3>
            <p className="text-xs text-slate-500">Acceso total a Conductores Pro en 1 dispositivo</p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{t('conductores.priceMonthly')}</span>
            <span className="text-xs text-slate-500">/ mes</span>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> {t('conductores.feature1')}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> {t('conductores.feature2')}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> {t('conductores.feature3')}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> {t('conductores.feature4')}
            </div>
          </div>

          <button
            onClick={handleSubscribe}
            disabled={loadingCheckout}
            className="w-full py-4 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
          >
            {loadingCheckout ? 'Conectando con Mercado Pago...' : t('conductores.subscribeBtn')}
          </button>

          <p className="text-[11px] text-center text-slate-500">
            {t('conductores.trialNotice')} · Pagos seguros procesados por Mercado Pago Sandbox.
          </p>
        </div>
      </section>

      {/* Download Section */}
      <section id="download-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-100 dark:bg-slate-900/50 rounded-3xl p-8 lg:p-16 border border-slate-200 dark:border-slate-800 text-center space-y-6">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Descarga la aplicación oficial
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
          Obtén el archivo APK oficial de Conductores Pro v2.4. Requiere suscripción activa o licencia válida para operar.
        </p>
        <div className="pt-2 flex justify-center">
          <a
            href="/downloads/conductores-pro-v2.4.0.apk"
            className="px-8 py-4 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-xl hover:opacity-90 transition-all flex items-center gap-2 shadow-lg"
            download
          >
            <Download className="w-4 h-4" />
            Descargar Conductores Pro APK (v2.4.0)
          </a>
        </div>
      </section>

    </div>
  );
}
