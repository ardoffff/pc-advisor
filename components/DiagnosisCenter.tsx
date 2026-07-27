
import React, { useState, useEffect, useMemo } from 'react';
import { startDiagnosis } from '../services/geminiService';
import { db } from '../services/dbService';
import { DiagnosisSession } from '../types';

const CATEGORIES = [
  { id: 'gaming', label: 'Gaming Performance', icon: '🎮', example: 'My frame rate drops significantly after 15 minutes of playing Cyberpunk 2077.' },
  { id: 'screen', label: 'Display & Screen', icon: '🖥️', example: 'I see green horizontal lines flickering across the bottom of my monitor.' },
  { id: 'startup', label: 'Startup/Power', icon: '⚡', example: 'My PC turns on, fans spin, but the screen stays black and I hear three long beeps.' },
  { id: 'heat', label: 'Heat & Noise', icon: '🔥', example: 'My laptop fan sounds like a jet engine even when I am just browsing the web.' },
  { id: 'network', label: 'Internet/WiFi', icon: '🌐', example: 'I keep getting disconnected from my WiFi every few minutes during Zoom calls.' },
  { id: 'bsod', label: 'System Crashes', icon: '🛑', example: 'I keep getting a Blue Screen of Death with the error "MEMORY_MANAGEMENT".' }
];

const ANALYZING_MESSAGES = [
  "Mapping symptoms to hardware patterns...",
  "Running safety check protocols...",
  "Searching technical advisories...",
  "Designing your recovery path...",
  "Almost ready to assist..."
];

const DiagnosisCenter: React.FC = () => {
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzingStep, setAnalyzingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<DiagnosisSession | null>(null);
  const [phase, setPhase] = useState<'INPUT' | 'UNDERSTANDING' | 'STEPS'>('INPUT');

  useEffect(() => {
    const active = db.getActiveDiagnosis();
    if (active) {
      setSession(active);
      setPhase('STEPS');
    }
  }, []);

  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setAnalyzingStep((prev) => (prev + 1) % ANALYZING_MESSAGES.length);
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const inputStrength = useMemo(() => {
    const len = problem.trim().length;
    const hasWhen = /when|during|since|after/.test(problem.toLowerCase());
    const hasWhat = /running|playing|opening|using/.test(problem.toLowerCase());
    const score = (len > 30 ? 2 : 0) + (hasWhen ? 1 : 0) + (hasWhat ? 1 : 0);
    return { score, isReady: score >= 2 };
  }, [problem]);

  const handleSolve = (solved: boolean) => {
    if (!session) return;
    db.closeDiagnosis(session.id, solved ? 'solved' : 'unsolved');
    setSession(null);
    setProblem('');
    setError(null);
    setPhase('INPUT');
  };

  const handleStart = async () => {
    if (!problem.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const newSession = await startDiagnosis(problem);
      setSession(newSession);
      setPhase('UNDERSTANDING');
    } catch (e: any) {
      setError(e.message || "Diagnostic failed. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const parseDescription = (desc: string) => {
    if (!desc.includes('|')) return { objective: '', action: desc, outcome: '' };
    const parts = desc.split('|').map(p => p.trim());
    return {
      objective: parts[0]?.replace('Objective:', '').trim(),
      action: parts[1]?.replace('Action:', '').trim(),
      outcome: parts[2]?.replace('Outcome:', '').trim()
    };
  };

  if (phase === 'STEPS' && session) {
    const currentStep = session.steps[session.currentStepIndex];
    const { objective, action, outcome } = parseDescription(currentStep.description);
    const progress = ((session.currentStepIndex + 1) / session.steps.length) * 100;

    return (
      <div className="max-w-4xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="space-y-8">
          <div className="flex justify-between items-end px-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                 <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Collaborative Recovery</span>
              </div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Step {session.currentStepIndex + 1}: {currentStep.title}</h2>
            </div>
            <button onClick={() => handleSolve(false)} className="text-slate-400 hover:text-rose-500 text-xs font-bold transition-colors">Pause Investigation</button>
          </div>

          <div className="bg-white rounded-[3.5rem] shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-100 p-6 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest min-w-[100px]">Path Progress</div>
                <div className="h-1.5 flex-1 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-700" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
              <div className="ml-8 text-xs font-black text-slate-400">{Math.round(progress)}%</div>
            </div>

            <div className="p-12 space-y-10">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 flex items-center gap-2">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  The Objective
                </h4>
                <p className="text-xl font-bold text-slate-800 leading-snug">
                  {objective || "This step helps us isolate potential software conflicts or hardware instability."}
                </p>
              </div>

              <div className="bg-slate-50 rounded-[2.5rem] p-10 border border-slate-100 space-y-4 relative">
                <div className="absolute top-8 right-8 text-[10px] font-black uppercase tracking-widest text-slate-300">Procedure</div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Recommended Action</h4>
                <p className="text-lg text-slate-600 leading-relaxed font-medium">
                  {action}
                </p>
                
                {(currentStep.difficulty === 'Hard' || currentStep.difficulty === 'Professional') && (
                  <div className="mt-6 flex gap-4 bg-amber-50 border border-amber-100 p-5 rounded-3xl">
                    <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-black text-amber-900">Safety Notice</p>
                      <p className="text-xs font-medium text-amber-700 leading-relaxed">This step involves internal components. Ensure power is disconnected and you are grounded to prevent static discharge.</p>
                    </div>
                  </div>
                )}
              </div>

              {outcome && (
                <div className="flex gap-4 px-4 items-start">
                   <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                   </div>
                   <div className="space-y-1">
                     <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Success Indicator</h4>
                     <p className="text-sm font-bold text-slate-700">{outcome}</p>
                   </div>
                </div>
              )}

              <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={() => {
                    if (session.currentStepIndex + 1 < session.steps.length) {
                      const updated = { ...session, currentStepIndex: session.currentStepIndex + 1 };
                      setSession(updated);
                      db.saveDiagnosisSession(updated);
                    } else {
                      handleSolve(false);
                    }
                  }}
                  className="bg-white border-2 border-slate-100 text-slate-400 font-bold py-6 rounded-[2rem] hover:border-slate-300 hover:text-slate-600 transition-all flex flex-col items-center gap-1 group"
                >
                  <span className="text-lg">Issue Persists</span>
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Try alternative approach</span>
                </button>
                <button 
                  onClick={() => handleSolve(true)}
                  className="bg-emerald-600 text-white font-black py-6 rounded-[2rem] text-xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex flex-col items-center gap-1"
                >
                  <span className="text-lg">Great, it's fixed!</span>
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Complete session</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-xs font-medium text-slate-400">Your safety is our priority. If you feel uncomfortable with any step, stop immediately and consult a professional.</p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'UNDERSTANDING' && session) {
    return (
      <div className="max-w-4xl mx-auto py-8 animate-in zoom-in-95 duration-500">
        <div className="bg-white rounded-[3.5rem] shadow-2xl border border-slate-200 overflow-hidden p-12 space-y-12">
           <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">Diagnosis Found</h2>
              <p className="text-slate-500 font-medium text-xl">I've analyzed the symptoms. Here is my current hypothesis.</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2.5rem] space-y-2">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Probable Cause</h4>
                   <p className="text-indigo-900 font-black text-xl leading-relaxed">"{session.probableCause}"</p>
                </div>
                <div className="px-4 space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Core Findings</h4>
                  <div className="space-y-3">
                    {session.symptomsAnalyzed.map((s, i) => (
                      <div key={i} className="flex gap-3 items-center text-sm font-bold text-slate-600">
                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                 <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] relative overflow-hidden h-full flex flex-col justify-between">
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Safe Repair Grade</h4>
                      <div className="flex items-end gap-3">
                        <span className={`text-5xl font-black ${
                          session.riskLevel === 'Low' ? 'text-emerald-400' :
                          session.riskLevel === 'Medium' ? 'text-amber-400' : 'text-rose-500'
                        }`}>{session.riskLevel}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        {session.riskLevel === 'High' 
                          ? "This path involves delicate internals. We'll proceed with extreme caution."
                          : "This is a safe, standard procedure suitable for most users."}
                      </p>
                    </div>
                    <button 
                      onClick={() => setPhase('STEPS')}
                      className="w-full bg-white text-slate-900 font-black py-5 rounded-[1.5rem] mt-8 hover:bg-slate-100 transition-all flex items-center justify-center gap-3"
                    >
                      Start Recovery Path
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Diagnostic Center</h2>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto font-medium">Your personal technical investigator. Describe the symptoms, and we'll isolate the source.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map(cat => (
          <button 
            key={cat.id}
            onClick={() => setProblem(cat.example)}
            className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-500 hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-sm"
          >
            <span>{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      <div className="bg-white p-2 rounded-[3.5rem] shadow-2xl border border-slate-100">
        <div className="p-8 space-y-6">
          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-sm font-medium animate-bounce text-center">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div className="flex justify-between items-center px-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Describe the anomaly</label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Quality of Input</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={`w-3 h-1.5 rounded-full transition-all duration-500 ${inputStrength.score >= i ? 'bg-indigo-500' : 'bg-slate-100'}`}></div>
                  ))}
                </div>
              </div>
            </div>
            
            <textarea 
              value={problem}
              onChange={e => setProblem(e.target.value)}
              placeholder="e.g. My computer is making a clicking sound and won't boot into Windows since this morning..."
              className="w-full h-48 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] p-8 outline-none focus:border-indigo-500/20 transition-all resize-none text-xl text-slate-900 font-medium shadow-inner"
            />
          </div>

          <button 
            onClick={handleStart}
            disabled={loading || !inputStrength.isReady}
            className="w-full bg-indigo-600 text-white font-black py-6 rounded-[2.5rem] text-2xl hover:bg-indigo-700 transition-all shadow-xl disabled:opacity-50"
          >
            {loading ? (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-3">
                  <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <span>{ANALYZING_MESSAGES[analyzingStep]}</span>
                </div>
              </div>
            ) : (
              "Initialize AI Investigation"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisCenter;
