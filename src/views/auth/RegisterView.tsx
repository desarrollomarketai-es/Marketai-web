import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, User, ArrowRight, AlertCircle, ShieldCheck, Sparkles, BrainCircuit } from 'lucide-react';

interface RegisterViewProps { setCurrentView: (view: string) => void; }

export function RegisterView({ setCurrentView }: RegisterViewProps) {
  const { t } = useLanguage();
  const { login } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, full_name: fullName })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
        setCurrentView('client-dashboard');
      } else {
        setError(data.error || 'No se pudo crear la cuenta');
      }
    } catch {
      setError('No pudimos conectar con MarketAI. Intentá nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return <div className="ma-auth-page">
    <div className="ma-auth-aside">
      <div className="ma-auth-brand"><span><Sparkles size={20}/></span><b>Market<span>AI</span></b></div>
      <div className="ma-auth-aside-copy"><div className="ma-kicker">YOUR NEXT CHAPTER</div><h1>Conectá tu negocio<br/><span>con nuevas posibilidades.</span></h1><p>Creá tu espacio MarketAI para administrar tus productos, servicios, licencias y solicitudes en un solo lugar.</p></div>
      <div className="ma-auth-visual"><div className="ma-auth-orbit"/><div className="ma-auth-orbit second"/><div className="ma-auth-visual-core"><BrainCircuit size={58}/></div><span className="ma-auth-node one"/><span className="ma-auth-node two"/><span className="ma-auth-node three"/></div>
      <div className="ma-auth-aside-foot"><ShieldCheck size={15}/> TU ESPACIO DIGITAL, EN UN SOLO LUGAR</div>
    </div>
    <div className="ma-auth-main">
      <div className="ma-auth-card">
        <div className="ma-auth-mobile-brand"><Sparkles size={18}/> Market<span>AI</span></div>
        <div className="ma-auth-step">CREATE ACCOUNT <span> / 02</span></div>
        <h2>{t('auth.registerTitle')}</h2><p className="ma-auth-subtitle">{t('auth.registerSubtitle')}</p>
        {error && <div role="alert" className="ma-auth-error"><AlertCircle size={16}/>{error}</div>}
        <form onSubmit={handleSubmit} className="ma-auth-form">
          <label>{t('auth.fullNameLabel')}<span className="ma-auth-input"><User size={16}/><input type="text" autoComplete="name" required maxLength={150} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Tu nombre completo"/></span></label>
          <label>{t('auth.emailLabel')}<span className="ma-auth-input"><Mail size={16}/><input type="email" autoComplete="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@ejemplo.com"/></span></label>
          <label>{t('auth.passwordLabel')}<span className="ma-auth-input"><Lock size={16}/><input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 8 caracteres"/></span></label>
          <button type="submit" disabled={loading} className="ma-button ma-button-primary ma-auth-submit">{loading ? 'Creando cuenta…' : t('auth.registerBtn')} <ArrowRight size={17}/></button>
        </form>
        <div className="ma-auth-bottom">{t('auth.hasAccount')} <button onClick={() => setCurrentView('login')}>{t('auth.loginHere')}</button></div>
        <div className="ma-auth-secure"><ShieldCheck size={14}/> Tus datos se transmiten mediante una conexión segura.</div>
      </div>
    </div>
  </div>;
}
