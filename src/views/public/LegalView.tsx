import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Shield, FileText, Lock } from 'lucide-react';

export function LegalView() {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Documentación Legal y Políticas de MarketAI
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Transparencia, cumplimiento normativo y protección de datos para nuestros clientes y usuarios.
        </p>
      </div>

      <div className="space-y-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 lg:p-12 shadow-sm">
        
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <FileText className="w-5 h-5" />
            <h2>1. Términos y Condiciones de Uso</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            El acceso y uso de la plataforma MarketAI y sus productos digitales asociados (como Conductores Pro) implica la aceptación plena de los presentes términos. Los usuarios se comprometen a hacer un uso lícito de los servicios, respetando la propiedad intelectual y las condiciones de licenciamiento establecidas.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <Lock className="w-5 h-5" />
            <h2>2. Política de Privacidad y Protección de Datos</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            MarketAI protege estrictamente la información personal de sus clientes. Los datos de registro y transacciones son cifrados y almacenados de forma segura. No compartimos información con terceros sin consentimiento expreso, salvo requerimientos legales vinculantes.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <Shield className="w-5 h-5" />
            <h2>3. Condiciones de Suscripción y Cancelación</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Las suscripciones se renuevan automáticamente al final de cada período de facturación. Los usuarios pueden cancelar su suscripción en cualquier momento desde su Portal del Cliente, manteniendo el acceso hasta la fecha de vencimiento del período ya abonado. Los períodos de prueba de 7 días no generan cargos automáticos hasta su finalización.
          </p>
        </section>

      </div>
    </div>
  );
}
