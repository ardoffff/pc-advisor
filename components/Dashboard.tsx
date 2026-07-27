
import React, { useState } from 'react';
import { AppTab } from '../types';
import { db } from '../services/dbService';

interface DashboardProps {
  onNavigate: (tab: AppTab, prompt?: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const activeSession = db.getActiveDiagnosis();

  const handleQuickAction = () => {
    if (quickPrompt.trim()) {
      onNavigate(AppTab.RECOMMENDATION, quickPrompt);
    }
  };

  return (
    <div className="space-y-16 py-8 animate-in fade-in duration-700">
      {/* Hero with AI Input */}
      <div className="text-center space-y-10">
        <div className="space-y-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100 mb-2">
            <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></span>
            Expert AI Architect Online
          </div>
          <h1 className="text-6xl md:text-7xl font-black text-slate-900 leading-[0.95] tracking-tighter">
            Build your dream PC with <span className="text-blue-600">Pure Intelligence.</span>
          </h1>
          <p className="text-2xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
            From professional workstations to elite gaming rigs, our AI guides every component decision.
          </p>
        </div>

        <div className="max-w-2xl mx-auto relative group">
           <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[3rem] blur opacity-15 group-hover:opacity-30 transition-all duration-1000"></div>
           <div className="relative bg-white p-3 rounded-[3rem] shadow-2xl flex items-center border border-slate-100">
             <input 
              type="text" 
              value={quickPrompt}
              onChange={e => setQuickPrompt(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleQuickAction()}
              placeholder="Tell our AI what you need to do..." 
              className="flex-1 bg-transparent border-none outline-none px-8 text-xl text-slate-800 font-bold placeholder:text-slate-300"
             />
             <button 
              onClick={handleQuickAction}
              className="bg-blue-600 text-white px-10 py-5 rounded-[2.5rem] font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 transform active:scale-95"
             >
               Consult
             </button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="group bg-white p-10 rounded-[4rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all flex flex-col items-start space-y-6 relative overflow-hidden">
          <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-xl shadow-blue-100">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Systems Architect</h2>
            <p className="text-base text-slate-500 font-medium leading-relaxed">Map your workflow to the perfect hardware combination.</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.RECOMMENDATION)}
            className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl text-sm"
          >
            Get Recommendation
          </button>
        </div>

        <div className="group bg-white p-10 rounded-[4rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all flex flex-col items-start space-y-6 relative overflow-hidden">
          <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-xl shadow-emerald-100">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Custom Forge</h2>
            <p className="text-base text-slate-500 font-medium leading-relaxed">Choose every part and verify compatibility in real-time.</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.BUILDER)}
            className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-emerald-700 transition-all shadow-xl text-sm"
          >
            Build Your Own
          </button>
        </div>

        <div className="group bg-white p-10 rounded-[4rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all flex flex-col items-start space-y-6 relative overflow-hidden">
          <div className="bg-indigo-600 text-white p-4 rounded-2xl shadow-xl shadow-indigo-100">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Diagnostic Lab</h2>
            <p className="text-base text-slate-500 font-medium leading-relaxed">Resolve instability and performance bottlenecks with AI.</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.DIAGNOSIS)}
            className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl text-sm"
          >
            Launch Diagnostic
          </button>
        </div>

        <div className="group bg-white p-10 rounded-[4rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all flex flex-col items-start space-y-6 relative overflow-hidden">
          <div className="bg-rose-600 text-white p-4 rounded-2xl shadow-xl shadow-rose-100">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Upgrade Advisor</h2>
            <p className="text-base text-slate-500 font-medium leading-relaxed">Breathe new life into your machine. Isolate and solve bottlenecks.</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.UPGRADE)}
            className="bg-rose-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-rose-700 transition-all shadow-xl text-sm"
          >
            Find Upgrades
          </button>
        </div>

        <div className="group bg-white p-10 rounded-[4rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all flex flex-col items-start space-y-6 relative overflow-hidden">
          <div className="bg-amber-500 text-white p-4 rounded-2xl shadow-xl shadow-amber-100">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Performance Lab</h2>
            <p className="text-base text-slate-500 font-medium leading-relaxed">Predict real-world FPS and render times for any title.</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.PERFORMANCE)}
            className="bg-amber-500 text-white px-8 py-4 rounded-2xl font-black hover:bg-amber-600 transition-all shadow-xl text-sm"
          >
            Test Performance
          </button>
        </div>

        <div className="group bg-white p-10 rounded-[4rem] border border-slate-200 shadow-xl hover:shadow-2xl transition-all flex flex-col items-start space-y-6 relative overflow-hidden">
          <div className="bg-cyan-600 text-white p-4 rounded-2xl shadow-xl shadow-cyan-100">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Vision Lab</h2>
            <p className="text-base text-slate-500 font-medium leading-relaxed">Reimagine your setup with AI hardware photo editing.</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.IMAGELAB)}
            className="bg-cyan-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-cyan-700 transition-all shadow-xl text-sm"
          >
            Launch Vision
          </button>
        </div>
      </div>

      {activeSession && (
        <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl border border-slate-800 animate-in slide-in-from-bottom-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)]"></span>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400">Continuous Investigation</span>
            </div>
            <h3 className="text-3xl font-black tracking-tight">"{activeSession.problemDescription}"</h3>
            <p className="text-slate-400 font-medium">Currently refining isolation steps ({activeSession.currentStepIndex + 1} of {activeSession.steps.length})</p>
          </div>
          <button 
            onClick={() => onNavigate(AppTab.DIAGNOSIS)}
            className="bg-white text-slate-900 px-10 py-5 rounded-[2rem] font-black hover:bg-slate-100 transition-all shadow-xl"
          >
            Continue Troubleshooting
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
