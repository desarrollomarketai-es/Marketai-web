import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Globe, Sun, Moon, Monitor, Shield, LogOut, User, Menu, X, ChevronDown, Sparkles, ArrowUpRight } from 'lucide-react';

interface NavbarProps { currentView: string; setCurrentView: (view: string) => void; }

const menuSets = {
 es: [
  {label:'Soluciones',items:[{title:'Inteligencia artificial',desc:'Agentes, asistentes y automatización',view:'solution-ai'},{title:'Software empresarial',desc:'Sistemas y plataformas a medida',view:'solution-software'},{title:'Automatización',desc:'Procesos conectados y eficientes',view:'solution-automation'}]},
  {label:'Productos',items:[{title:'Conductores Pro',desc:'Tecnología para conductores',view:'conductores-pro'},{title:'MarketAI Cleaner',desc:'Aplicación Android',view:'solution-cleaner'},{title:'Próximos productos',desc:'Nuestro ecosistema en expansión',view:'solution-products'}]},
  {label:'Servicios',items:[{title:'Tiendas online',desc:'Shopify · Tiendanube · WooCommerce',view:'solution-ecommerce'},{title:'Desarrollo a medida',desc:'Aplicaciones e integraciones',view:'solution-software'},{title:'Consultoría tecnológica',desc:'Estrategia y acompañamiento',view:'solution-consulting'}]}
 ],
 en: [
  {label:'Solutions',items:[{title:'Artificial intelligence',desc:'Agents, assistants and automation',view:'solution-ai'},{title:'Business software',desc:'Custom systems and platforms',view:'solution-software'},{title:'Automation',desc:'Connected and efficient processes',view:'solution-automation'}]},
  {label:'Products',items:[{title:'Conductores Pro',desc:'Technology for drivers',view:'conductores-pro'},{title:'MarketAI Cleaner',desc:'Android application',view:'solution-cleaner'},{title:'Upcoming products',desc:'Our expanding ecosystem',view:'solution-products'}]},
  {label:'Services',items:[{title:'Online stores',desc:'Shopify · Tiendanube · WooCommerce',view:'solution-ecommerce'},{title:'Custom development',desc:'Applications and integrations',view:'solution-software'},{title:'Technology consulting',desc:'Strategy and guidance',view:'solution-consulting'}]}
 ],
 pt: [
  {label:'Soluções',items:[{title:'Inteligência artificial',desc:'Agentes, assistentes e automação',view:'solution-ai'},{title:'Software empresarial',desc:'Sistemas e plataformas sob medida',view:'solution-software'},{title:'Automação',desc:'Processos conectados e eficientes',view:'solution-automation'}]},
  {label:'Produtos',items:[{title:'Conductores Pro',desc:'Tecnologia para motoristas',view:'conductores-pro'},{title:'MarketAI Cleaner',desc:'Aplicativo Android',view:'solution-cleaner'},{title:'Próximos produtos',desc:'Nosso ecossistema em expansão',view:'solution-products'}]},
  {label:'Serviços',items:[{title:'Lojas online',desc:'Shopify · Tiendanube · WooCommerce',view:'solution-ecommerce'},{title:'Desenvolvimento sob medida',desc:'Aplicativos e integrações',view:'solution-software'},{title:'Consultoria tecnológica',desc:'Estratégia e acompanhamento',view:'solution-consulting'}]}
 ]
};
const navLabels = {
 es:{home:'Inicio',agency:'Agencia digital',company:'Empresa',contact:'Contacto',login:'Ingresar',account:'Mi cuenta',portal:'Portal de clientes',admin:'Administración',logout:'Cerrar sesión',dark:'Oscuro',light:'Claro',system:'Sistema'},
 en:{home:'Home',agency:'Digital agency',company:'Company',contact:'Contact',login:'Sign in',account:'My account',portal:'Client portal',admin:'Administration',logout:'Sign out',dark:'Dark',light:'Light',system:'System'},
 pt:{home:'Início',agency:'Agência digital',company:'Empresa',contact:'Contato',login:'Entrar',account:'Minha conta',portal:'Portal do cliente',admin:'Administração',logout:'Sair',dark:'Escuro',light:'Claro',system:'Sistema'}
};

export function Navbar({ currentView, setCurrentView }: NavbarProps) {
  const { language, setLanguage } = useLanguage();
  const menus = menuSets[language];
  const labels = navLabels[language];
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const navigate = (view: string) => { setCurrentView(view); setMobileMenuOpen(false); setActiveMenu(null); };
  const active = (view: string) => currentView === view ? 'text-white' : 'text-slate-300 hover:text-white';

  return <header className="ma-navbar" onKeyDown={event => { if (event.key === 'Escape') { setActiveMenu(null); setLangMenuOpen(false); setThemeMenuOpen(false); setMobileMenuOpen(false); } }}>
    <div className="ma-nav-inner">
      <button onClick={() => navigate('home')} className="ma-brand" aria-label={`MarketAI ${labels.home}`}>
        <span className="ma-brand-mark"><Sparkles size={21}/></span>
        <span><b>Market<span>AI</span></b><small>INTELLIGENCE IN MOTION</small></span>
      </button>
      <nav className="ma-nav-links" aria-label={language==='en'?'Main navigation':language==='pt'?'Navegação principal':'Navegación principal'}>
        <button className={active('home')} onClick={() => navigate('home')} aria-current={currentView === 'home' ? 'page' : undefined}>{labels.home}</button>
        {menus.map(menu => <div className="ma-nav-menu" key={menu.label} onMouseEnter={() => setActiveMenu(menu.label)} onMouseLeave={() => setActiveMenu(null)}>
          <button className={menu.items.some(i => i.view === currentView) ? 'text-white' : ''} onClick={() => setActiveMenu(activeMenu === menu.label ? null : menu.label)} aria-haspopup="true" aria-expanded={activeMenu === menu.label}>{menu.label}<ChevronDown size={13}/></button>
          {activeMenu === menu.label && <div className="ma-mega-menu">{menu.items.map(item => <button key={item.title} onClick={() => navigate(item.view)}><span>{item.title}</span><small>{item.desc}</small><ArrowUpRight size={15}/></button>)}</div>}
        </div>)}
        <button className={active('solution-agency')} onClick={() => navigate('solution-agency')}>{labels.agency}</button>
        <button className={active('solution-company')} onClick={() => navigate('solution-company')}>{labels.company}</button>
        <button className={active('support')} onClick={() => navigate('support')}>{labels.contact}</button>
      </nav>
      <div className="ma-nav-actions">
        <div className="ma-nav-tool">
          <button aria-label="Cambiar idioma" aria-expanded={langMenuOpen} onClick={() => {setLangMenuOpen(!langMenuOpen);setThemeMenuOpen(false);setActiveMenu(null);}}><Globe size={15}/>{language.toUpperCase()}<ChevronDown size={12}/></button>
          {langMenuOpen && <div className="ma-nav-pop">{(['es','en','pt'] as const).map(lang => <button key={lang} onClick={() => {setLanguage(lang);setLangMenuOpen(false);}}>{lang==='es'?'Español':lang==='en'?'English':'Português'} {language===lang?'✓':''}</button>)}</div>}
        </div>
        <div className="ma-nav-tool">
          <button aria-label="Cambiar tema" aria-expanded={themeMenuOpen} onClick={() => {setThemeMenuOpen(!themeMenuOpen);setLangMenuOpen(false);setActiveMenu(null);}}>{theme==='light'?<Sun size={15}/>:theme==='dark'?<Moon size={15}/>:<Monitor size={15}/>}</button>
          {themeMenuOpen && <div className="ma-nav-pop">{(['dark','light','system'] as const).map(mode => <button key={mode} onClick={() => {setTheme(mode);setThemeMenuOpen(false);}}>{mode==='dark'?labels.dark:mode==='light'?labels.light:labels.system}</button>)}</div>}
        </div>
        {isAuthenticated ? <><button className="ma-account" onClick={() => navigate('client-dashboard')}><User size={14}/><span>{user?.full_name || labels.account}</span></button><button className="ma-icon-action" onClick={logout} aria-label={labels.logout}><LogOut size={16}/></button></> : <><button className="ma-login" onClick={() => navigate('login')}>{labels.login}</button><button className="ma-nav-cta" onClick={() => navigate('register')}>{labels.account} <ArrowUpRight size={15}/></button></>}
        {isAdmin && <button className="ma-icon-action" onClick={() => navigate('admin-dashboard')} aria-label={labels.admin}><Shield size={16}/></button>}
      </div>
      <button className="ma-mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-expanded={mobileMenuOpen} aria-controls="ma-mobile-navigation" aria-label={language==='en'?'Open menu':language==='pt'?'Abrir menu':'Abrir menú'}>{mobileMenuOpen?<X/>:<Menu/>}</button>
    </div>
    {mobileMenuOpen && <div className="ma-mobile-panel" id="ma-mobile-navigation">
      <button onClick={() => navigate('home')}>{labels.home}</button>
      {menus.map(menu => <section key={menu.label}><b>{menu.label}</b>{menu.items.map(item => <button key={item.title} onClick={() => navigate(item.view)}>{item.title}<small>{item.desc}</small></button>)}</section>)}
      <button onClick={() => navigate('solution-agency')}>{labels.agency}</button><button onClick={() => navigate('solution-company')}>{labels.company}</button><button onClick={() => navigate('support')}>{labels.contact}</button>
      <div className="ma-mobile-preferences">
        <label>{language === 'en' ? 'Language' : language === 'pt' ? 'Idioma' : 'Idioma'}
          <select aria-label={language === 'en' ? 'Language' : 'Idioma'} value={language} onChange={event => setLanguage(event.target.value as 'es' | 'en' | 'pt')}>
            <option value="es">Español</option><option value="en">English</option><option value="pt">Português</option>
          </select>
        </label>
        <label>{language === 'en' ? 'Appearance' : language === 'pt' ? 'Aparência' : 'Apariencia'}
          <select aria-label={language === 'en' ? 'Appearance' : language === 'pt' ? 'Aparência' : 'Apariencia'} value={theme} onChange={event => setTheme(event.target.value as 'dark' | 'light' | 'system')}>
            <option value="dark">{labels.dark}</option><option value="light">{labels.light}</option><option value="system">{labels.system}</option>
          </select>
        </label>
      </div>
      {isAuthenticated ? <><button onClick={() => navigate('client-dashboard')}>{labels.portal}</button>{isAdmin&&<button onClick={() => navigate('admin-dashboard')}>{labels.admin}</button>}<button onClick={() => {logout();setMobileMenuOpen(false);}}>{labels.logout}</button></> : <div className="ma-mobile-auth"><button onClick={() => navigate('login')}>{labels.login}</button><button onClick={() => navigate('register')}>{labels.account}</button></div>}
    </div>}
  </header>;
}
