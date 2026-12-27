/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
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
  const isSolution = currentView.startsWith('solution-');
  return <div className="min-h-screen flex flex-col bg-[#070b16] text-slate-100">
    <Navbar currentView={currentView} setCurrentView={setCurrentView}/>
    <main className="flex-1">
      {currentView==='home' && <HomeView setCurrentView={setCurrentView}/>}
      {currentView==='conductores-pro' && <ConductoresProView setCurrentView={setCurrentView}/>}
      {currentView==='support' && <SupportView setCurrentView={setCurrentView}/>}
      {isSolution && <SolutionView view={currentView} setCurrentView={setCurrentView}/>}
      {currentView==='legal' && <LegalView/>}
      {currentView==='login' && <LoginView setCurrentView={setCurrentView}/>}
      {currentView==='register' && <RegisterView setCurrentView={setCurrentView}/>}
      {currentView==='client-dashboard' && <ClientDashboard setCurrentView={setCurrentView}/>}
      {currentView==='admin-dashboard' && <AdminDashboard setCurrentView={setCurrentView}/>}
    </main>
    <Footer setCurrentView={setCurrentView}/>
  </div>;
}
export default function App() {
  return <ThemeProvider><LanguageProvider><AuthProvider><AppContent/></AuthProvider></LanguageProvider></ThemeProvider>;
}
