import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldCheck, Zap, Cpu, ArrowRight, CheckCircle2, Star, Download, Headphones } from 'lucide-react';

interface HomeViewProps {
  setCurrentView: (view: string) => void;
}

export function HomeView({ setCurrentView }: HomeViewProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32 bg-gradient-to-b from-blue-50/50 via-transparent to-transparent dark:from-blue-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold tracking-wide">
              <Zap className="w-3.5 h-3.5" />
              {t('hero.badge')}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] text-balance">
              {t('hero.title')}
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed text-balance">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => setCurrentView('conductores-pro')}
                className="w-full sm:w-auto px-8 py-4 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/25 flex items-center justify-center gap-2 group"
              >
                {t('hero.conductoresBtn')}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                onClick={() => setCurrentView('register')}
                className="w-full sm:w-auto px-8 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all flex items-center justify-center gap-2"
              >
                {t('nav.register')}
              </button>
            </div>

          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-4 p-2">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
                15K+
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{t('hero.statsClients')}</h4>
                <p className="text-xs text-slate-500">Operando internacionalmente</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-2 border-t md:border-t-0 md:border-x border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                99.9%
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{t('hero.statsUptime')}</h4>
                <p className="text-xs text-slate-500">Servidores redundantes</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-2">
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-lg">
                24/7
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{t('hero.statsSupport')}</h4>
                <p className="text-xs text-slate-500">Atención especializada</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Featured Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('products.title')}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            {t('products.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Product Card 1: Conductores Pro */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col justify-between shadow-sm hover:border-blue-500 transition-all group">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-lg shadow-blue-500/20">
                  CP
                </div>
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {t('products.trialBadge')}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  Conductores Pro
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  La aplicación móvil definitiva para optimizar rutas, calcular ganancias netas y proteger la cuenta de conductores de plataformas.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" /> Optimización de rutas y zonas de alta demanda
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" /> Cálculo automático de ganancias netas
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" /> Sistema de licencias y seguridad avanzada
                </div>
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500">Desde</span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">$3,500 <span className="text-xs font-normal text-slate-500">ARS / mes</span></p>
              </div>
              <button
                onClick={() => setCurrentView('conductores-pro')}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors flex items-center gap-2"
              >
                {t('products.learnMore')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Product Card 2: MarketAI Cloud (Coming Soon) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col justify-between shadow-sm opacity-90">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold text-2xl">
                  MC
                </div>
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  Próximamente
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  MarketAI Cloud Infrastructure
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Infraestructura en la nube de alta disponibilidad optimizada para despliegues de agentes de inteligencia artificial y microservicios corporativos.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-slate-400" /> Despliegues automáticos con Docker
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-slate-400" /> Balanceo de carga y failover global
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-slate-400" /> Monitoreo y telemetría en tiempo real
                </div>
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500">Acceso anticipado</span>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">En desarrollo activo</p>
              </div>
              <button
                disabled
                className="px-5 py-2.5 text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-xl cursor-not-allowed"
              >
                Próximamente
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Institutional Value Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-100 dark:bg-slate-900/40 rounded-3xl p-8 lg:p-16 border border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Ingeniería de software con estándares internacionales
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              En MarketAI construimos plataformas comerciales robustas, seguras y preparadas para soportar altos volúmenes de transacciones financieras y validaciones de licencias en tiempo real.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Seguridad y Cifrado</h4>
                  <p className="text-xs text-slate-500">Protección de datos personales y pasarelas de pago con validación de servidor.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Cpu className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Licenciamiento Automatizado</h4>
                  <p className="text-xs text-slate-500">Emisión y control de dispositivos conectados sin intervención manual.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">¿Listo para comenzar?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Regístrate en segundos y obtén acceso inmediato a la plataforma de pruebas con Mercado Pago Sandbox y licencias para Conductores Pro.
            </p>
            <button
              onClick={() => setCurrentView('register')}
              className="w-full py-3.5 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
            >
              Crear Cuenta Comercial
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
