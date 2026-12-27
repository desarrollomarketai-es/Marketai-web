/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomeView } from './views/public/HomeView';
import { ConductoresProView } from './views/public/ConductoresProView';
import { SupportView } from './views/public/SupportView';
import { LegalView } from './views/public/LegalView';
import { LoginView } from './views/auth/LoginView';
import { RegisterView } from './views/auth/RegisterView';
import { ClientDashboard } from './views/client/ClientDashboard';
import { AdminDashboard } from './views/admin/AdminDashboard';
import { SolutionView } from './views/public/SolutionView';

export function AppContent() {
  const [currentView, setCurrentView] = useState<string>('home');
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const isSolution = currentView.startsWith('solution-');
  const requiresClientSession = currentView === 'client-dashboard';
  const requiresAdminSession = currentView === 'admin-dashboard';
  const accessPending = (requiresClientSession || requiresAdminSession) && isLoading;
  const accessDenied = (requiresClientSession && !isAuthenticated) || (requiresAdminSession && !isAdmin);

  useEffect(() => {
    if (isLoading) return;
    if (requiresClientSession && !isAuthenticated) setCurrentView('login');
    else if (requiresAdminSession && !isAdmin) setCurrentView(isAuthenticated ? 'home' : 'login');
  }, [isLoading, isAuthenticated, isAdmin, requiresClientSession, requiresAdminSession]);

  return <div className="min-h-screen flex flex-col bg-[#070b16] text-slate-100">
    <Navbar currentView={currentView} setCurrentView={setCurrentView}/>
    <main className="flex-1">
      {accessPending && <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite"><span className="h-10 w-10 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400"/></div>}
      {!accessPending && !accessDenied && currentView==='home' && <HomeView setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && currentView==='conductores-pro' && <ConductoresProView setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && currentView==='support' && <SupportView setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && isSolution && <SolutionView view={currentView} setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && currentView==='legal' && <LegalView/>}
      {!accessPending && !accessDenied && currentView==='login' && <LoginView setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && currentView==='register' && <RegisterView setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && currentView==='client-dashboard' && <ClientDashboard setCurrentView={setCurrentView}/>}
      {!accessPending && !accessDenied && currentView==='admin-dashboard' && <AdminDashboard setCurrentView={setCurrentView}/>}
    </main>
    <Footer setCurrentView={setCurrentView}/>
  </div>;
}
export default function App() {
  return <ThemeProvider><LanguageProvider><AuthProvider><AppContent/></AuthProvider></LanguageProvider></ThemeProvider>;
}
