import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Globe, Sun, Moon, Monitor, Shield, LogOut, User, Menu, X, ShoppingCart } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export function Navbar({ currentView, setCurrentView }: NavbarProps) {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
        
        {/* Zone 1: Brand Wordmark */}
        <div 
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-3 cursor-pointer shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20">
            M
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Market<span className="text-blue-600">AI</span>
            </span>
            <span className="text-[10px] tracking-widest text-slate-500 dark:text-slate-400 uppercase font-medium">
              Commercial Tech
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button 
            onClick={() => setCurrentView('home')} 
            className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap ${currentView === 'home' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
          >
            {t('nav.home')}
          </button>
          <button 
            onClick={() => setCurrentView('conductores-pro')} 
            className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap ${currentView === 'conductores-pro' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
          >
            {t('nav.conductoresPro')}
          </button>
          <button 
            onClick={() => setCurrentView('support')} 
            className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap ${currentView === 'support' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
          >
            {t('nav.support')}
          </button>
          {isAuthenticated && (
            <button 
              onClick={() => setCurrentView('client-dashboard')} 
              className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap ${currentView === 'client-dashboard' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
            >
              {t('nav.dashboard')}
            </button>
          )}
          {isAdmin && (
            <button 
              onClick={() => setCurrentView('admin-dashboard')} 
              className={`text-amber-600 dark:text-amber-400 font-semibold hover:opacity-80 transition-opacity whitespace-nowrap flex items-center gap-1.5`}
            >
              <Shield className="w-4 h-4" />
              {t('nav.admin')}
            </button>
          )}
        </nav>

        {/* Zone 3: Controls & Primary Actions */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => { setLangMenuOpen(!langMenuOpen); setThemeMenuOpen(false); }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="uppercase">{language}</span>
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-32 py-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-50">
                <button onClick={() => { setLanguage('es'); setLangMenuOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between">
                  Español {language === 'es' && '✓'}
                </button>
                <button onClick={() => { setLanguage('en'); setLangMenuOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between">
                  English {language === 'en' && '✓'}
                </button>
                <button onClick={() => { setLanguage('pt'); setLangMenuOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between">
                  Português {language === 'pt' && '✓'}
                </button>
              </div>
            )}
          </div>

          {/* Theme Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => { setThemeMenuOpen(!themeMenuOpen); setLangMenuOpen(false); }}
              className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {theme === 'light' ? <Sun className="w-4 h-4" /> : theme === 'dark' ? <Moon className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
            </button>

            {themeMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 py-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-50">
                <button onClick={() => { setTheme('light'); setThemeMenuOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2">
                  <Sun className="w-3.5 h-3.5" /> Claro {theme === 'light' && '✓'}
                </button>
                <button onClick={() => { setTheme('dark'); setThemeMenuOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2">
                  <Moon className="w-3.5 h-3.5" /> Oscuro {theme === 'dark' && '✓'}
                </button>
                <button onClick={() => { setTheme('system'); setThemeMenuOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2">
                  <Monitor className="w-3.5 h-3.5" /> Sistema {theme === 'system' && '✓'}
                </button>
              </div>
            )}
          </div>

          {/* Auth Button */}
          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={() => setCurrentView('client-dashboard')}
                className="flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900"
              >
                <User className="w-3.5 h-3.5" />
                <span className="max-w-[120px] truncate">{user?.full_name}</span>
              </button>
              <button
                onClick={logout}
                className="p-2 text-slate-500 hover:text-red-600 transition-colors"
                title={t('nav.logout')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setCurrentView('login')}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 transition-colors"
              >
                {t('nav.login')}
              </button>
              <button
                onClick={() => setCurrentView('register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
              >
                {t('nav.register')}
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 dark:text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-6 space-y-4">
          <button onClick={() => { setCurrentView('home'); setMobileMenuOpen(false); }} className="block w-full text-left font-medium text-slate-700 dark:text-slate-200 py-2">
            {t('nav.home')}
          </button>
          <button onClick={() => { setCurrentView('conductores-pro'); setMobileMenuOpen(false); }} className="block w-full text-left font-medium text-slate-700 dark:text-slate-200 py-2">
            {t('nav.conductoresPro')}
          </button>
          <button onClick={() => { setCurrentView('support'); setMobileMenuOpen(false); }} className="block w-full text-left font-medium text-slate-700 dark:text-slate-200 py-2">
            {t('nav.support')}
          </button>
          {isAuthenticated ? (
            <>
              <button onClick={() => { setCurrentView('client-dashboard'); setMobileMenuOpen(false); }} className="block w-full text-left font-medium text-blue-600 dark:text-blue-400 py-2">
                {t('nav.dashboard')}
              </button>
              {isAdmin && (
                <button onClick={() => { setCurrentView('admin-dashboard'); setMobileMenuOpen(false); }} className="block w-full text-left font-medium text-amber-600 py-2">
                  {t('nav.admin')}
                </button>
              )}
              <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="block w-full text-left font-medium text-red-600 py-2">
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <button onClick={() => { setCurrentView('login'); setMobileMenuOpen(false); }} className="w-full py-2.5 text-center text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {t('nav.login')}
              </button>
              <button onClick={() => { setCurrentView('register'); setMobileMenuOpen(false); }} className="w-full py-2.5 text-center text-sm font-semibold text-white bg-blue-600 rounded-lg">
                {t('nav.register')}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
