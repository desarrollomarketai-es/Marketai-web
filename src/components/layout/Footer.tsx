import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

interface FooterProps {
  setCurrentView: (view: string) => void;
}

export function Footer({ setCurrentView }: FooterProps) {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-[#060911] border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
                M
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Market<span className="text-blue-600">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Plataforma comercial y tecnológica oficial para la distribución global de software profesional, licencias y servicios corporativos.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Productos</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentView('conductores-pro')} className="hover:text-blue-600 transition-colors">Conductores Pro</button></li>
              <li><span className="text-slate-400 cursor-not-allowed">MarketAI Cloud (Próximamente)</span></li>
              <li><span className="text-slate-400 cursor-not-allowed">Fleet Analytics API</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Soporte y Ayuda</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentView('support')} className="hover:text-blue-600 transition-colors">Centro de Soporte</button></li>
              <li><button onClick={() => setCurrentView('legal')} className="hover:text-blue-600 transition-colors">{t('footer.terms')}</button></li>
              <li><button onClick={() => setCurrentView('legal')} className="hover:text-blue-600 transition-colors">{t('footer.privacy')}</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Seguridad Comercial</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Pagos protegidos con Mercado Pago y cifrado SSL de extremo a extremo. Licenciamiento centralizado automatizado.
            </p>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} MarketAI Technologies Inc. {t('footer.rights')}</p>
          <div className="flex items-center gap-6">
            <button onClick={() => setCurrentView('legal')} className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('footer.terms')}</button>
            <button onClick={() => setCurrentView('legal')} className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('footer.privacy')}</button>
            <button onClick={() => setCurrentView('legal')} className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('footer.subscriptionsPolicy')}</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
