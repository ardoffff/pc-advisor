
import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import RecommendationEngine from './components/RecommendationEngine';
import DiagnosisCenter from './components/DiagnosisCenter';
import PCBuilder from './components/PCBuilder';
import UpgradeAdvisor from './components/UpgradeAdvisor';
import PerformanceLab from './components/PerformanceLab';
import ImageLab from './components/ImageLab';
import ChatAssistant from './components/ChatAssistant';
import AuthModal from './components/AuthModal';
import { AppTab, User, PCRecommendationResponse, AppState } from './types';
import { db } from './services/dbService';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<PCRecommendationResponse | null>(null);
  const [restoredToast, setRestoredToast] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState<string>('');

  // Initial Rehydration
  useEffect(() => {
    db.init();
    setUser(authService.getCurrentUser());
    
    const savedState = db.getAppState();
    if (savedState.activeTab) {
      setActiveTab(savedState.activeTab);
      const lastUpdate = new Date(savedState.lastUpdated).getTime();
      const now = new Date().getTime();
      if (now - lastUpdate < 1000 * 60 * 30) { // 30 mins
        setRestoredToast(true);
        setTimeout(() => setRestoredToast(false), 4000);
      }
    }
  }, []);

  // Continuous Persistence
  useEffect(() => {
    db.saveAppState({ activeTab });
  }, [activeTab]);

  const handleAuthSuccess = () => {
    setUser(authService.getCurrentUser());
    setShowAuth(false);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setActiveTab(AppTab.DASHBOARD);
    setShowMenu(false);
  };

  const handleDashboardAction = (tab: AppTab, prompt?: string) => {
    if (tab === AppTab.RECOMMENDATION) {
      setSelectedRecommendation(null);
      if (prompt) setInitialPrompt(prompt);
    }
    setActiveTab(tab);
  };

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DASHBOARD:
        return <Dashboard onNavigate={handleDashboardAction} />;
      case AppTab.RECOMMENDATION:
        return (
          <RecommendationEngine 
            initialResult={selectedRecommendation} 
            initialPrompt={initialPrompt}
            onPromptConsumed={() => setInitialPrompt('')}
          />
        );
      case AppTab.DIAGNOSIS:
        return <DiagnosisCenter />;
      case AppTab.BUILDER:
        return <PCBuilder />;
      case AppTab.UPGRADE:
        return <UpgradeAdvisor />;
      case AppTab.PERFORMANCE:
        return <PerformanceLab />;
      case AppTab.IMAGELAB:
        return <ImageLab />;
      case AppTab.PROFILE:
        return (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
             <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white text-3xl font-black">
                    {user?.name?.[0]?.toUpperCase() || 'G'}
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">{user?.name || 'Guest User'}</h2>
                    <p className="text-slate-500 font-medium">{user?.email || 'Anonymous Session'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                   <div className="p-6 bg-slate-50 rounded-3xl">
                     <div className="text-2xl font-black text-slate-900">{db.getSavedRecommendations().length}</div>
                     <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Saved Builds</div>
                   </div>
                   <div className="p-6 bg-slate-50 rounded-3xl">
                     <div className="text-2xl font-black text-slate-900">{db.getDiagnosisSessions().length}</div>
                     <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Diagnostic History</div>
                   </div>
                </div>
             </div>
             
             <div className="grid grid-cols-1 gap-4">
               <h3 className="text-xl font-bold text-slate-800 px-4">Recommendation History</h3>
               {db.getSavedRecommendations().map(rec => (
                 <div key={rec.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex justify-between items-center hover:shadow-md transition-all cursor-pointer">
                    <div>
                       <div className="font-black text-slate-900">{rec.prebuiltMatches.find(m => m.isBestChoice)?.model || rec.prebuiltMatches[0]?.model || 'Custom System'}</div>
                       <div className="text-xs text-slate-400">{rec.analyzedNeeds.usageType} • ${rec.analyzedNeeds.budget} Budget</div>
                    </div>
                    <button onClick={() => { setSelectedRecommendation(rec); setActiveTab(AppTab.RECOMMENDATION); }} className="text-blue-600 font-bold text-sm">View Build</button>
                 </div>
               ))}
               {db.getSavedRecommendations().length === 0 && (
                 <div className="p-10 text-center text-slate-400 bg-white border border-dashed border-slate-200 rounded-[2rem]">
                   No saved builds yet. Start a recommendation to see them here.
                 </div>
               )}
             </div>
          </div>
        );
      default:
        return <Dashboard onNavigate={handleDashboardAction} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onSuccess={handleAuthSuccess} />
      
      {restoredToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
          <span className="text-xs font-bold tracking-tight">Your technical session has been restored</span>
        </div>
      )}

      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-[60]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center gap-12">
              <div 
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setActiveTab(AppTab.DASHBOARD)}
              >
                <div className="bg-blue-600 p-2.5 rounded-2xl text-white shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <span className="text-2xl font-black text-slate-900 tracking-tighter">PC Advisor AI</span>
              </div>
              <div className="hidden xl:flex items-center gap-2">
                {[
                  { id: AppTab.DASHBOARD, label: 'Dashboard' },
                  { id: AppTab.RECOMMENDATION, label: 'Architect' },
                  { id: AppTab.BUILDER, label: 'Forge' },
                  { id: AppTab.UPGRADE, label: 'Upgrade' },
                  { id: AppTab.PERFORMANCE, label: 'Perf Lab' },
                  { id: AppTab.DIAGNOSIS, label: 'Diagnostics' },
                  { id: AppTab.IMAGELAB, label: 'Vision' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleDashboardAction(item.id)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                      activeTab === item.id 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center relative">
               <div className="relative">
                 <button 
                  onClick={() => user ? setShowMenu(!showMenu) : setShowAuth(true)}
                  className={`h-11 w-11 rounded-2xl border flex items-center justify-center font-black text-lg hover:scale-105 transition-all ${
                    user 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-100' 
                    : 'bg-white border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600'
                  }`}
                 >
                   {user ? user.name?.[0]?.toUpperCase() : (
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                   )}
                 </button>
                 {showMenu && user && (
                   <div className="absolute top-full right-0 mt-3 w-56 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-2 py-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
                      <button onClick={() => { setActiveTab(AppTab.PROFILE); setShowMenu(false); }} className="w-full text-left px-5 py-3 rounded-xl hover:bg-slate-50 text-sm font-bold text-slate-700">My Profile</button>
                      <button onClick={handleLogout} className="w-full text-left px-5 py-3 rounded-xl hover:bg-slate-50 text-sm font-bold text-rose-600">Sign Out</button>
                   </div>
                 )}
               </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {renderContent()}
      </main>

      <ChatAssistant />

      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 grayscale opacity-50">
             <div className="bg-slate-800 p-1.5 rounded-lg text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
             </div>
             <span className="font-bold text-slate-800">PC Advisor AI</span>
          </div>
          <p className="text-slate-400 text-xs font-medium">Session ID: {authService.getAnonymousId().slice(0, 8)} • AI Context Persistent</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
