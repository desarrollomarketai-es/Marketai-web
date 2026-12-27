import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Globe, Sun, Moon, Monitor, Shield, LogOut, User, Menu, X, ChevronDown, Sparkles } from 'lucide-react';

interface NavbarProps { currentView: string; setCurrentView: (view: string) => void; }

export function Navbar({ currentView, setCurrentView }: NavbarProps) {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const navigate = (view: string) => { setCurrentView(view); setMobileMenuOpen(false); };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#080d1a]/85 backdrop-blur-2xl">
      <div className="mx-auto flex h-[82px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
        <button onClick={() => navigate('home')} className="group flex shrink-0 items-center gap-3 text-left">
          <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-[14px] border border-blue-300/30 bg-gradient-to-br from-[#315CF5] via-[#5264f3] to-[#18B6A4] text-white shadow-[0_8px_30px_rgba(49,92,245,.3)]">
            <Sparkles size={21} strokeWidth={1.8} />
            <span className="absolute -bottom-2 -right-2 h-6 w-6 rounded-full bg-violet-400/70 blur-md" />
          </span>
          <span className="flex flex-col">
            <span className="font-['Space_Grotesk'] text-[21px] font-bold tracking-[-.06em] text-white">Market<span className="text-[#6e9bff]">AI</span></span>
            <span className="mt-0.5 text-[8px] font-bold tracking-[.24em] text-slate-500">INTELLIGENCE IN MOTION</span>
          </span>
        </button>

        <nav className="hidden items-center gap-8 lg:flex">
          <button onClick={() => navigate('home')} className={`text-[12px] font-semibold transition-colors ${currentView === 'home' ? 'text-white' : 'text-slate-400 hover:text-white'}`}>{t('nav.home')}</button>
          <button onClick={() => navigate('conductores-pro')} className={`text-[12px] font-semibold transition-colors ${currentView === 'conductores-pro' ? 'text-white' : 'text-slate-400 hover:text-white'}`}>{t('nav.conductoresPro')}</button>
          <button onClick={() => navigate('support')} className={`text-[12px] font-semibold transition-colors ${currentView === 'support' ? 'text-white' : 'text-slate-400 hover:text-white'}`}>{t('nav.support')}</button>
          {isAuthenticated && <button onClick={() => navigate('client-dashboard')} className="text-[12px] font-semibold text-slate-400 transition-colors hover:text-white">{t('nav.dashboard')}</button>}
          {isAdmin && <button onClick={() => navigate('admin-dashboard')} className="flex items-center gap-1.5 text-[12px] font-semibold text-violet-300 transition-colors hover:text-white"><Shield size={14} /> {t('nav.admin')}</button>}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <div className="relative">
            <button onClick={() => {setLangMenuOpen(!langMenuOpen);setThemeMenuOpen(false);}} className="flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[10px] font-bold uppercase tracking-wider text-slate-300 hover:border-white/20"><Globe size={14}/>{language}<ChevronDown size={12}/></button>
            {langMenuOpen && <div className="absolute right-0 mt-2 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#111a2d] p-1 shadow-2xl">{(['es','en','pt'] as const).map((lang) => <button key={lang} onClick={() => {setLanguage(lang);setLangMenuOpen(false);}} className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-300 hover:bg-white/10">{lang === 'es' ? 'Español' : lang === 'en' ? 'English' : 'Português'} {language === lang ? '✓' : ''}</button>)}</div>}
          </div>
          <div className="relative">
            <button onClick={() => {setThemeMenuOpen(!themeMenuOpen);setLangMenuOpen(false);}} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20">{theme === 'light' ? <Sun size={15}/> : theme === 'dark' ? <Moon size={15}/> : <Monitor size={15}/>}</button>
            {themeMenuOpen && <div className="absolute right-0 mt-2 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#111a2d] p-1 shadow-2xl">{(['dark','light','system'] as const).map((mode) => <button key={mode} onClick={() => {setTheme(mode);setThemeMenuOpen(false);}} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-300 hover:bg-white/10">{mode === 'dark' ? <Moon size={13}/> : mode === 'light' ? <Sun size={13}/> : <Monitor size={13}/>} {mode === 'dark' ? 'Oscuro' : mode === 'light' ? 'Claro' : 'Sistema'} {theme === mode ? '✓' : ''}</button>)}</div>}
          </div>
          {isAuthenticated ? <>
            <button onClick={() => navigate('client-dashboard')} className="ml-2 flex items-center gap-2 rounded-xl border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-[11px] font-semibold text-blue-100"><User size={14}/><span className="max-w-[110px] truncate">{user?.full_name}</span></button>
            <button onClick={logout} title={t('nav.logout')} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-300"><LogOut size={15}/></button>
          </> : <>
            <button onClick={() => navigate('login')} className="ml-2 px-3 py-2 text-[11px] font-semibold text-slate-300 hover:text-white">{t('nav.login')}</button>
            <button onClick={() => navigate('register')} className="rounded-xl border border-blue-300/30 bg-gradient-to-r from-[#315CF5] to-[#684ee8] px-4 py-2.5 text-[11px] font-bold text-white shadow-[0_7px_24px_rgba(49,92,245,.25)] transition hover:-translate-y-0.5">{t('nav.register')} <span className="ml-1">↗</span></button>
          </>}
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white md:hidden">{mobileMenuOpen ? <X size={19}/> : <Menu size={19}/>}</button>
      </div>
      {mobileMenuOpen && <div className="border-t border-white/10 bg-[#0b1222] px-5 py-5 md:hidden"><div className="mx-auto flex max-w-[1280px] flex-col gap-1">
        <button onClick={() => navigate('home')} className="rounded-lg px-3 py-3 text-left text-sm text-slate-200 hover:bg-white/5">{t('nav.home')}</button>
        <button onClick={() => navigate('conductores-pro')} className="rounded-lg px-3 py-3 text-left text-sm text-slate-200 hover:bg-white/5">{t('nav.conductoresPro')}</button>
        <button onClick={() => navigate('support')} className="rounded-lg px-3 py-3 text-left text-sm text-slate-200 hover:bg-white/5">{t('nav.support')}</button>
        {isAuthenticated ? <><button onClick={() => navigate('client-dashboard')} className="rounded-lg px-3 py-3 text-left text-sm text-blue-200 hover:bg-white/5">{t('nav.dashboard')}</button>{isAdmin && <button onClick={() => navigate('admin-dashboard')} className="rounded-lg px-3 py-3 text-left text-sm text-violet-200 hover:bg-white/5">{t('nav.admin')}</button>}<button onClick={() => {logout();setMobileMenuOpen(false);}} className="rounded-lg px-3 py-3 text-left text-sm text-red-300 hover:bg-white/5">{t('nav.logout')}</button></> : <div className="grid grid-cols-2 gap-2 pt-3"><button onClick={() => navigate('login')} className="rounded-xl border border-white/10 py-3 text-xs font-bold text-white">{t('nav.login')}</button><button onClick={() => navigate('register')} className="rounded-xl bg-blue-600 py-3 text-xs font-bold text-white">{t('nav.register')}</button></div>}
      </div></div>}
    </header>
  );
}
