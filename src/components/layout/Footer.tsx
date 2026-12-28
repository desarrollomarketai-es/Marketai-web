import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Globe2 } from 'lucide-react';

interface FooterProps { setCurrentView: (view: string) => void; }

const footerCopy = {
 es: {
  description: 'Inteligencia artificial, software y soluciones digitales para llevar ideas ambiciosas a resultados reales.',
  pill: 'TECNOLOGÍA EN MOVIMIENTO',
  groups: [
   { title: 'SOLUCIONES', items: [['Inteligencia artificial', 'solution-ai'], ['Software empresarial', 'solution-software'], ['Automatización', 'solution-automation']] },
   { title: 'PRODUCTOS Y SERVICIOS', items: [['Conductores Pro', 'conductores-pro'], ['MarketAI Cleaner', 'solution-cleaner'], ['Tiendas online', 'solution-ecommerce'], ['Agencia digital', 'solution-agency']] },
   { title: 'MARKETAI', items: [['Empresa', 'solution-company'], ['Consultoría', 'solution-consulting'], ['Contacto', 'support'], ['Portal de clientes', 'client-dashboard']] }
  ]
 },
 en: {
  description: 'Artificial intelligence, software and digital solutions that turn ambitious ideas into practical outcomes.',
  pill: 'TECHNOLOGY IN MOTION',
  groups: [
   { title: 'SOLUTIONS', items: [['Artificial intelligence', 'solution-ai'], ['Business software', 'solution-software'], ['Automation', 'solution-automation']] },
   { title: 'PRODUCTS & SERVICES', items: [['Conductores Pro', 'conductores-pro'], ['MarketAI Cleaner', 'solution-cleaner'], ['Online stores', 'solution-ecommerce'], ['Digital agency', 'solution-agency']] },
   { title: 'MARKETAI', items: [['Company', 'solution-company'], ['Technology consulting', 'solution-consulting'], ['Contact', 'support'], ['Client portal', 'client-dashboard']] }
  ]
 },
 pt: {
  description: 'Inteligência artificial, software e soluções digitais para transformar ideias ambiciosas em resultados concretos.',
  pill: 'TECNOLOGIA EM MOVIMENTO',
  groups: [
   { title: 'SOLUÇÕES', items: [['Inteligência artificial', 'solution-ai'], ['Software empresarial', 'solution-software'], ['Automação', 'solution-automation']] },
   { title: 'PRODUTOS E SERVIÇOS', items: [['Conductores Pro', 'conductores-pro'], ['MarketAI Cleaner', 'solution-cleaner'], ['Lojas online', 'solution-ecommerce'], ['Agência digital', 'solution-agency']] },
   { title: 'MARKETAI', items: [['Empresa', 'solution-company'], ['Consultoria tecnológica', 'solution-consulting'], ['Contato', 'support'], ['Portal do cliente', 'client-dashboard']] }
  ]
 }
} as const;

export function Footer({ setCurrentView }: FooterProps) {
 const { t, language } = useLanguage();
 const { isAuthenticated } = useAuth();
 const year = new Date().getFullYear();
 const copy = footerCopy[language];
 return <footer className="ma-footer">
  <div className="ma-footer-inner">
   <div className="ma-footer-brand">
    <div className="ma-brand"><span className="ma-brand-mark"><Sparkles size={20}/></span><span><b>Market<span>AI</span></b><small>INTELLIGENCE IN MOTION</small></span></div>
    <p>{copy.description}</p>
    <span className="ma-footer-pill"><Globe2 size={13}/> {copy.pill}</span>
   </div>
   {copy.groups.map(group => <div key={group.title}><h4>{group.title}</h4><div className="ma-footer-links">{group.items.map(([label, view]) => <button key={view} onClick={() => setCurrentView(view === 'client-dashboard' && !isAuthenticated ? 'login' : view)}>{label}</button>)}</div></div>)}
  </div>
  <div className="ma-footer-bottom">
   <span>© {year} MarketAI. {t('footer.rights')}</span>
   <div><button onClick={() => setCurrentView('legal')}>{t('footer.terms')}</button><button onClick={() => setCurrentView('legal')}>{t('footer.privacy')}</button><button onClick={() => setCurrentView('legal')}>{t('footer.subscriptionsPolicy')}</button></div>
  </div>
 </footer>;
}
