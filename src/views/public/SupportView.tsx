import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { AlertCircle, ArrowUpRight, CheckCircle2, FileKey2, Headphones, LifeBuoy, MessageSquareText, Send, ShieldCheck, Sparkles } from 'lucide-react';

interface SupportViewProps { setCurrentView: (view: string) => void; }

export function SupportView({ setCurrentView }: SupportViewProps) {
  const { isAuthenticated, token } = useAuth();
  const { language, t } = useLanguage();
  const interestOptions = {
    es: ['Inteligencia artificial', 'Software a medida', 'Tiendas online: Shopify, Tiendanube o WooCommerce', 'Agencia digital y Meta Ads', 'Aplicaciones Android', 'Consultoría tecnológica', 'Otra consulta'],
    en: ['Artificial intelligence', 'Custom software', 'Online stores: Shopify, Tiendanube or WooCommerce', 'Digital agency and Meta Ads', 'Android applications', 'Technology consulting', 'Other inquiry'],
    pt: ['Inteligência artificial', 'Software sob medida', 'Lojas online: Shopify, Tiendanube ou WooCommerce', 'Agência digital e Meta Ads', 'Aplicativos Android', 'Consultoria tecnológica', 'Outra consulta']
  }[language];
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState('');
  const [consent, setConsent] = useState(false);
  const [serviceInterest, setServiceInterest] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('medium');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setSuccessMsg(''); setErrorMsg('');
    try {
      const res = await fetch(isAuthenticated ? '/api/support/tickets' : '/api/contact/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(isAuthenticated && token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(isAuthenticated ? { subject, message, priority } : { full_name: fullName, email, company, service_interest: serviceInterest, message, website, consent })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo enviar la consulta');
      setSuccessMsg(isAuthenticated ? t('contactPage.receivedPrivate') : t('contactPage.receivedPublic'));
      setSubject(''); setMessage(''); setPriority('medium'); setFullName(''); setEmail(''); setCompany(''); setServiceInterest(''); setWebsite(''); setConsent(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de conexión con el servidor');
    } finally { setLoading(false); }
  };

  return <div className="min-h-[75vh] bg-[#080d19] px-4 py-14 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-12 grid gap-8 lg:grid-cols-[1fr_.7fr] lg:items-end">
        <div><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-3 py-2 text-[9px] font-bold tracking-[.18em] text-teal-200"><span className="h-1.5 w-1.5 rounded-full bg-teal-300"/> {isAuthenticated ? t('contactPage.privateKicker') : t('contactPage.publicKicker')}</div><h1 className="font-['Space_Grotesk'] text-4xl font-semibold tracking-tight sm:text-5xl">{isAuthenticated ? <>{t('contactPage.privateTitle')}</> : <>{t('contactPage.publicTitle')}</>}</h1><p className="mt-5 max-w-xl text-sm leading-7 text-slate-400">{isAuthenticated ? t('contactPage.privateLead') : t('contactPage.publicLead')}</p></div>
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121e39] to-[#0c1426] p-5"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-blue-300/20 bg-blue-500/10 text-blue-200"><Headphones size={23}/></span><div><b className="block text-sm">{isAuthenticated ? t('contactPage.privateTeam') : t('contactPage.publicTeam')}</b><span className="mt-1 block text-[10px] text-slate-500">{isAuthenticated ? 'Atención centralizada para tu cuenta y tus servicios.' : 'Un primer contacto para conversar sobre tus objetivos y necesidades.'}</span></div><Sparkles className="ml-auto text-violet-300" size={19}/></div>
      </div>
      <div className="ma-contact-visual" style={{backgroundImage:"linear-gradient(90deg,rgba(7,11,22,.95),rgba(7,11,22,.52)),url(/assets/marketai-digital-network.svg)"}}><div><span>MARKETAI / CONNECTED POSSIBILITIES</span><b>{t('contactPage.heroVisual')}</b></div><Sparkles size={28}/></div>
      <div className="grid gap-7 lg:grid-cols-[.72fr_1.28fr]">
        <div className="space-y-4">
          {(isAuthenticated ? [{icon:FileKey2,title:'Licencias y productos',text:'Activación, dispositivos y acceso a tus herramientas.'},{icon:MessageSquareText,title:'Servicios contratados',text:'Consultas sobre proyectos, campañas y entregables.'},{icon:ShieldCheck,title:'Cuenta y seguridad',text:'Ayuda con tu acceso y los datos de tu cuenta.'}] : [{icon:Sparkles,title:'Inteligencia y software',text:'Agentes de IA, automatizaciones y sistemas a medida.'},{icon:FileKey2,title:'Tiendas online',text:'Shopify, Tiendanube y WooCommerce listas para vender.'},{icon:MessageSquareText,title:'Publicidad digital',text:'Campañas Meta Ads, creatividades y captación de clientes.'}]).map((item) => {const Icon=item.icon;return <div key={item.title} className="flex gap-4 rounded-2xl border border-white/10 bg-[#0d1527] p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.04] text-blue-300"><Icon size={19}/></span><div><b className="text-xs text-slate-100">{item.title}</b><p className="mt-2 text-[11px] leading-5 text-slate-500">{item.text}</p></div></div>;})}
          <div className="rounded-2xl border border-violet-300/15 bg-violet-400/[0.06] p-5"><LifeBuoy size={20} className="mb-3 text-violet-200"/><b className="text-xs text-violet-100">{t('contactPage.supportTag')}</b><p className="mt-2 text-[11px] leading-5 text-slate-400">{isAuthenticated ? 'Tus solicitudes quedan asociadas a tu cuenta para que puedas consultar su seguimiento desde el Portal Cliente.' : t('contactPage.supportText')}</p></div>
        </div>
        <div className="rounded-[24px] border border-white/10 bg-gradient-to-br from-[#121d34] to-[#0b1222] p-6 shadow-[0_25px_80px_rgba(0,0,0,.25)] sm:p-9">
          <div className="mb-7 flex items-center justify-between"><div><div className="text-[9px] font-bold tracking-[.18em] text-blue-300">{isAuthenticated ? 'NEW SUPPORT REQUEST' : 'START A PROJECT'}</div><h2 className="mt-2 font-['Space_Grotesk'] text-2xl font-semibold">{isAuthenticated ? t('contactPage.privateForm') : t('contactPage.publicForm')}</h2></div><span className="grid h-11 w-11 place-items-center rounded-xl border border-blue-300/20 bg-blue-500/10 text-blue-200"><Send size={18}/></span></div>
          {!isAuthenticated && <p className="mb-6 text-xs leading-6 text-slate-400">{t('contactPage.publicIntro')}</p>}
          {successMsg && <div className="mb-5 flex items-center gap-2 rounded-xl border border-teal-300/20 bg-teal-400/10 p-3 text-xs text-teal-200"><CheckCircle2 size={16}/>{successMsg}</div>}
          {errorMsg && <div role="alert" className="mb-5 flex items-center gap-2 rounded-xl border border-rose-300/20 bg-rose-400/10 p-3 text-xs text-rose-200"><AlertCircle size={16}/>{errorMsg}</div>}
          <form onSubmit={handleSubmit} className="relative space-y-5">
            {!isAuthenticated && <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true"><label>Dejar vacío<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>}
            {!isAuthenticated ? <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-[11px] font-semibold text-slate-300">{t('contactPage.name')}<input required maxLength={150} value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Tu nombre" className="min-h-12 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-xs text-white outline-none focus:border-blue-400/60"/></label>
                <label className="grid gap-2 text-[11px] font-semibold text-slate-300">{t('contactPage.email')}<input required type="email" maxLength={255} value={email} onChange={e=>setEmail(e.target.value)} placeholder="nombre@empresa.com" className="min-h-12 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-xs text-white outline-none focus:border-blue-400/60"/></label>
              </div>
              <label className="grid gap-2 text-[11px] font-semibold text-slate-300">{t('contactPage.company')}<input maxLength={150} value={company} onChange={e=>setCompany(e.target.value)} placeholder="Nombre de tu negocio" className="min-h-12 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-xs text-white outline-none focus:border-blue-400/60"/></label>
              <label className="grid gap-2 text-[11px] font-semibold text-slate-300">{t('contactPage.interest')}<select required value={serviceInterest} onChange={e=>setServiceInterest(e.target.value)} className="min-h-12 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-xs text-white outline-none focus:border-blue-400/60"><option value="">{t('contactPage.choose')}</option>{interestOptions.map((option)=><option key={option} value={option}>{option}</option>)}</select></label>
            </> : <>
              <label className="grid gap-2 text-[11px] font-semibold text-slate-300">Asunto<input required maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="¿En qué podemos ayudarte?" className="min-h-12 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-xs text-white outline-none transition focus:border-blue-400/60"/></label>
              <label className="grid gap-2 text-[11px] font-semibold text-slate-300">Prioridad<select value={priority} onChange={(e) => setPriority(e.target.value)} className="min-h-12 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-xs text-white outline-none focus:border-blue-400/60"><option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option><option value="urgent">Urgente</option></select></label>
            </>}
            <label className="grid gap-2 text-[11px] font-semibold text-slate-300">{isAuthenticated ? '{t('contactPage.messagePrivate')}' : '{t('contactPage.messagePublic')}'}<textarea required maxLength={10000} rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={isAuthenticated ? '{t('contactPage.messagePlaceholderPrivate')}' : '{t('contactPage.messagePlaceholderPublic')}'} className="resize-y rounded-xl border border-white/10 bg-[#080f1e] px-4 py-3 text-xs leading-6 text-white outline-none transition focus:border-blue-400/60"/></label>
            {!isAuthenticated && <label className="flex items-start gap-3 text-[10px] leading-5 text-slate-400"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 accent-blue-500"/><span>{t('contactPage.consent')} Consultá nuestra <button type="button" onClick={()=>setCurrentView('legal')} className="text-blue-300 underline">{t('contactPage.privacy')}</button>.</span></label>}
            <button type="submit" disabled={loading || (!isAuthenticated && !consent)} className="ma-button ma-button-primary w-full disabled:cursor-not-allowed disabled:opacity-50">{loading ? t('contactPage.sending') : isAuthenticated ? t('contactPage.sendPrivate') : t('contactPage.sendPublic')} <ArrowUpRight size={17}/></button>
          </form>
        </div>
      </div>
    </div>
  </div>;
}
