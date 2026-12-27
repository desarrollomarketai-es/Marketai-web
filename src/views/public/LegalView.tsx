import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Shield, FileText, Lock } from 'lucide-react';

export function LegalView() {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t('legalPage.title')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t('legalPage.intro')}
        </p>
      </div>

      <div role="note" className="rounded-xl border border-amber-300/30 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">{t('legalPage.notice')}</div>

      <div className="space-y-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 lg:p-12 shadow-sm">
        
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <FileText className="w-5 h-5" />
            <h2>{t('legalPage.termsTitle')}</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('legalPage.termsBody')}
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <Lock className="w-5 h-5" />
            <h2>{t('legalPage.privacyTitle')}</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('legalPage.privacyBody')}
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <Shield className="w-5 h-5" />
            <h2>{t('legalPage.billingTitle')}</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('legalPage.billingBody')}
          </p>
        </section>

      </div>
    </div>
  );
}
