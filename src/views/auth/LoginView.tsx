import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, AlertCircle, ShieldCheck, Sparkles, BrainCircuit } from 'lucide-react';

interface LoginViewProps { setCurrentView: (view: string) => void; }

export function LoginView({ setCurrentView }: LoginViewProps) {
  const { t } = useLanguage();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
        setCurrentView(data.user.role === 'admin' ? 'admin-dashboard' : data.user.role === 'client' ? 'client-dashboard' : 'support');
      } else {
        setError(data.error || t('auth.loginInvalid'));
      }
    } catch {
      setError(t('authPage.loginError'));
    } finally {
      setLoading(false);
    }
  };

  return <div className="ma-auth-page">
    <div className="ma-auth-aside">
      <div className="ma-auth-brand"><span><Sparkles size={20}/></span><b>Market<span>AI</span></b></div>
      <div className="ma-auth-aside-copy"><div className="ma-kicker">{t('authPage.loginEyebrow')}</div><h1>{t('authPage.loginEyebrow')}<br/><span>{t('authPage.loginAccent')}</span></h1><p>{t('authPage.loginLead')}</p></div>
      <div className="ma-auth-visual"><div className="ma-auth-orbit"/><div className="ma-auth-orbit second"/><div className="ma-auth-visual-core"><BrainCircuit size={58}/></div><span className="ma-auth-node one"/><span className="ma-auth-node two"/><span className="ma-auth-node three"/></div>
      <div className="ma-auth-aside-foot"><ShieldCheck size={15}/> {t('authPage.loginFoot')}</div>
    </div>
    <div className="ma-auth-main">
      <div className="ma-auth-card">
        <div className="ma-auth-mobile-brand"><Sparkles size={18}/> Market<span>AI</span></div>
        <div className="ma-auth-step">{t('authPage.loginStep')} <span> / 01</span></div>
        <h2>{t('auth.loginTitle')}</h2><p className="ma-auth-subtitle">{t('auth.loginSubtitle')}</p>
        {error && <div role="alert" className="ma-auth-error"><AlertCircle size={16}/>{error}</div>}
        <form onSubmit={handleSubmit} className="ma-auth-form">
          <label>{t('auth.emailLabel')}<span className="ma-auth-input"><Mail size={16}/><input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("authPage.emailPlaceholder")}/></span></label>
          <label>{t('auth.passwordLabel')}<span className="ma-auth-input"><Lock size={16}/><input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"/></span></label>
          <button type="submit" disabled={loading} className="ma-button ma-button-primary ma-auth-submit">{loading ? t('authPage.logging') : t('auth.loginBtn')} <ArrowRight size={17}/></button>
        </form>
        <div className="ma-auth-bottom">{t('auth.noAccount')} <button onClick={() => setCurrentView('register')}>{t('auth.registerHere')}</button></div>
        <div className="ma-auth-secure"><ShieldCheck size={14}/> {t('authPage.secure')}</div>
      </div>
    </div>
  </div>;
}
