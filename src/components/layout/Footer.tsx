import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Sparkles, ArrowUpRight, Globe2 } from 'lucide-react';

interface FooterProps { setCurrentView: (view: string) => void; }

export function Footer({ setCurrentView }: FooterProps) {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();
  return <footer className="border-t border-white/[0.08] bg-[#060a14] text-slate-400">
    <div className="mx-auto max-w-[1180px] px-6 py-16 sm:px-8">
      <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#315CF5] to-[#18B6A4] text-white"><Sparkles size={19}/></span><span className="font-['Space_Grotesk'] text-xl font-bold tracking-tight text-white">Market<span className="text-blue-400">AI</span></span></div>
          <p className="text-xs leading-7 text-slate-500">Tecnología, inteligencia artificial y soluciones digitales para llevar ideas ambiciosas a resultados reales.</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[9px] font-bold tracking-[.15em] text-slate-400"><Globe2 size={13} className="text-teal-300"/> INTELLIGENCE IN MOTION</div>
        </div>
        <div><h4 className="mb-5 text-[10px] font-bold tracking-[.18em] text-white">EXPLORAR</h4><div className="flex flex-col gap-3 text-xs"><button onClick={() => setCurrentView('home')} className="text-left hover:text-white">Inicio</button><button onClick={() => setCurrentView('conductores-pro')} className="text-left hover:text-white">Conductores Pro</button><button onClick={() => setCurrentView('register')} className="text-left hover:text-white">Crear cuenta</button></div></div>
        <div><h4 className="mb-5 text-[10px] font-bold tracking-[.18em] text-white">ACOMPAÑAMIENTO</h4><div className="flex flex-col gap-3 text-xs"><button onClick={() => setCurrentView('support')} className="text-left hover:text-white">Soporte y consultas</button><button onClick={() => setCurrentView('client-dashboard')} className="text-left hover:text-white">Portal del cliente</button><button onClick={() => setCurrentView('legal')} className="text-left hover:text-white">Privacidad y términos</button></div></div>
        <div><h4 className="mb-5 text-[10px] font-bold tracking-[.18em] text-white">HABLEMOS</h4><p className="text-xs leading-6 text-slate-500">¿Tenés un desafío? Podemos ayudarte a convertirlo en una solución.</p><button onClick={() => setCurrentView('support')} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-blue-300 hover:text-white">Contactar MarketAI <ArrowUpRight size={14}/></button></div>
      </div>
      <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-7 text-[10px] text-slate-600 sm:flex-row"><p>© {currentYear} MarketAI. {t('footer.rights')}</p><div className="flex gap-5"><button onClick={() => setCurrentView('legal')} className="hover:text-slate-300">{t('footer.terms')}</button><button onClick={() => setCurrentView('legal')} className="hover:text-slate-300">{t('footer.privacy')}</button><button onClick={() => setCurrentView('legal')} className="hover:text-slate-300">{t('footer.subscriptionsPolicy')}</button></div></div>
    </div>
  </footer>;
}
