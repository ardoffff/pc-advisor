
import React, { useState, useEffect, useMemo } from 'react';
import { getAdvancedRecommendation } from '../services/geminiService';
import { PCRecommendationResponse, PCModel } from '../types';
import { db } from '../services/dbService';
import { authService } from '../services/authService';
import AuthModal from './AuthModal';

interface RecommendationEngineProps {
  initialResult?: PCRecommendationResponse | null;
  initialPrompt?: string;
  onPromptConsumed?: () => void;
}

const THINKING_STEPS = [
  "Mapping your requirements...",
  "Analyzing component synergy...",
  "Verifying thermal footprints...",
  "Refining budget allocation...",
  "Constructing expert rationale..."
];

const DEEP_THINKING_STEPS = [
  "Initializing Deep Reasoning Core...",
  "Running multi-variate synergy simulations...",
  "Analyzing global market trends...",
  "Correlating benchmark datasets...",
  "Synthesizing architectural trade-offs..."
];

const SUGGESTED_PROMPTS = [
  { label: "Budget Gaming", text: "Gaming build for around $800. Main games: Fortnite, Roblox." },
  { label: "Pro Editor", text: "Heavy 4K video editing workstation. Budget $3000." },
  { label: "Light Student", text: "Light laptop for uni with great battery. Under $1000." }
];

const RecommendationEngine: React.FC<RecommendationEngineProps> = ({ initialResult, initialPrompt, onPromptConsumed }) => {
  const [naturalInput, setNaturalInput] = useState(initialPrompt || '');
  const [loading, setLoading] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [result, setResult] = useState<PCRecommendationResponse | null>(initialResult || null);
  const [error, setError] = useState<string | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [clarificationInput, setClarificationInput] = useState('');
  const [deepMode, setDeepMode] = useState(false);

  // Auto-start if initialPrompt is provided
  useEffect(() => {
    if (initialPrompt && !result && !loading) {
      handleAskAI();
      onPromptConsumed?.();
    }
  }, [initialPrompt]);

  const inputAnalysis = useMemo(() => {
    const text = naturalInput.toLowerCase();
    const hasBudget = /\$|budget|price|cost|\d{3,}/.test(text);
    const hasUsage = /play|work|edit|code|game|render|study|school|office/.test(text);
    return { hasBudget, hasUsage, isReady: hasBudget && hasUsage };
  }, [naturalInput]);

  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setThinkingStep((prev) => (prev + 1) % (deepMode ? DEEP_THINKING_STEPS.length : THINKING_STEPS.length));
      }, deepMode ? 2500 : 1800);
    }
    return () => clearInterval(interval);
  }, [loading, deepMode]);

  const handleAskAI = async (followUp?: string) => {
    setLoading(true);
    setError(null);
    try {
      const combinedInput = followUp ? `${naturalInput}. User Correction/Adjustment: ${followUp}` : naturalInput;
      const data = await getAdvancedRecommendation(combinedInput, deepMode);
      data.id = crypto.randomUUID();
      setResult(data);
      if (followUp) setNaturalInput(combinedInput);
    } catch (error: any) {
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setClarificationInput('');
    }
  };

  const handleSaveBuild = () => {
    if (!authService.isAuthenticated()) {
      setShowAuth(true);
      return;
    }
    if (result) {
      db.saveRecommendation(result);
      setResult({ ...result, isSaved: true });
    }
  };

  const handleAdjust = (adjustment: string) => {
    handleAskAI(adjustment);
  };

  if (result?.needsClarification) {
    return (
      <div className="max-w-4xl mx-auto py-12 animate-in zoom-in-95 duration-500">
        <div className="bg-white rounded-[3rem] shadow-2xl border border-blue-100 p-12 space-y-8 text-center">
           <div className="w-20 h-20 bg-blue-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
             <svg className={`w-10 h-10 text-blue-600 ${loading ? 'animate-spin' : 'animate-pulse'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
               {loading ? (
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
               ) : (
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
               )}
               {loading && <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>}
             </svg>
           </div>
           
           <h2 className="text-3xl font-black text-slate-900 tracking-tight">One quick question...</h2>
           <p className="text-xl text-slate-600 font-medium leading-relaxed">"{result.clarificationQuestion}"</p>
           
           {error && (
             <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-sm font-medium animate-bounce">
               {error}
             </div>
           )}

           <div className="space-y-4 pt-4">
             <input 
               type="text" 
               autoFocus
               disabled={loading}
               value={clarificationInput}
               onChange={e => setClarificationInput(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && handleAskAI(clarificationInput)}
               placeholder="Your answer..."
               className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl p-6 text-xl text-slate-900 font-bold text-center outline-none focus:border-blue-500/30 transition-all disabled:opacity-50"
             />
             <button 
              onClick={() => handleAskAI(clarificationInput)}
              disabled={loading || !clarificationInput.trim()}
              className="w-full bg-blue-600 text-white font-black py-5 rounded-[2rem] text-xl shadow-xl hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
             >
               {loading ? (
                 <>
                   <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                   <span>{deepMode ? DEEP_THINKING_STEPS[thinkingStep] : THINKING_STEPS[thinkingStep]}</span>
                 </>
               ) : (
                 "Continue Analysis"
               )}
             </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-6">
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onSuccess={handleSaveBuild} />

      {!result && (
        <div className="bg-white rounded-[3.5rem] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="p-12 space-y-10">
            {error && (
              <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-sm font-medium animate-bounce">
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div className="flex justify-between items-end px-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter">What are we building today?</h3>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className={`w-12 h-6 rounded-full transition-all relative ${deepMode ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                      <input type="checkbox" className="hidden" checked={deepMode} onChange={e => setDeepMode(e.target.checked)} />
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${deepMode ? 'left-7' : 'left-1'}`}></div>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-indigo-600 transition-colors">Deep Thinking</span>
                  </label>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${inputAnalysis.hasBudget ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-300'}`}>Budget Detected</span>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${inputAnalysis.hasUsage ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-300'}`}>Goal Detected</span>
                  </div>
                </div>
              </div>
              <textarea 
                value={naturalInput}
                disabled={loading}
                onChange={e => setNaturalInput(e.target.value)}
                placeholder="I need a powerful workstation for AI development using LLMs. I have a budget of $4000."
                className="w-full h-56 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] p-10 text-2xl text-slate-900 font-medium outline-none focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all resize-none shadow-inner disabled:opacity-50"
              />
              <div className="flex flex-wrap gap-2 pt-2">
                {SUGGESTED_PROMPTS.map(p => (
                  <button key={p.label} disabled={loading} onClick={() => setNaturalInput(p.text)} className="px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-500 hover:border-blue-500 hover:text-blue-600 transition-all disabled:opacity-50">{p.label}</button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => handleAskAI()}
              disabled={loading || !naturalInput.trim()}
              className={`w-full text-white font-black py-7 rounded-[2.5rem] text-2xl transition-all shadow-2xl relative overflow-hidden group ${deepMode ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200'}`}
            >
              {loading ? (
                <div className="flex flex-col items-center animate-in slide-in-from-bottom-2">
                  <span>{deepMode ? DEEP_THINKING_STEPS[thinkingStep] : THINKING_STEPS[thinkingStep]}</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-4 group-hover:scale-105 transition-transform">
                  <span>{deepMode ? 'Initiate Architectural Deep Dive' : 'Consult AI Architect'}</span>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </div>
              )}
            </button>
          </div>
        </div>
      )}

      {result && !result.needsClarification && (
        <div className="space-y-12 animate-in fade-in duration-1000">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div className="space-y-2">
              <h2 className="text-5xl font-black text-slate-900 tracking-tighter">The Best Path Forward</h2>
              <p className="text-slate-500 font-medium">Expert architecture based on your specific workload: <span className="text-blue-600 font-bold uppercase text-xs tracking-widest">{result.analyzedNeeds.usageType}</span></p>
            </div>
            <div className="flex gap-4">
              <button onClick={handleSaveBuild} className={`px-8 py-3 rounded-2xl font-bold transition-all border ${result.isSaved ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                {result.isSaved ? '✓ Saved to Profile' : 'Save Recommendation'}
              </button>
              <button onClick={() => { setResult(null); setNaturalInput(''); }} className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all">Start New Build</button>
            </div>
          </div>

          {result.groundingLinks && result.groundingLinks.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2.5rem] space-y-3">
              <div className="flex items-center gap-2">
                 <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                 <span className="text-xs font-black uppercase tracking-widest text-emerald-700">Live Market Verifications</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.groundingLinks.map((link, idx) => (
                  <a key={idx} href={link.uri} target="_blank" rel="noopener noreferrer" className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-all flex items-center gap-2">
                    {link.title}
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Highlighted Best Choice */}
              {(() => {
                const bestChoice = result.prebuiltMatches.find(m => m.isBestChoice);
                if (!bestChoice) return null;
                return (
                  <div className="bg-white rounded-[3.5rem] border-4 border-blue-600 p-12 shadow-2xl relative overflow-hidden group animate-in slide-in-from-left-8 duration-700">
                    <div className="absolute top-8 right-8 bg-blue-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest animate-bounce">Best Overall Choice</div>
                    <div className="flex flex-col md:flex-row gap-10">
                      <div className="flex-1 space-y-6">
                        <div className="space-y-1">
                          <span className="text-xs font-black text-blue-600 uppercase tracking-[0.2em]">{bestChoice.brand}</span>
                          <h3 className="text-4xl font-black text-slate-900">{bestChoice.model}</h3>
                        </div>
                        <p className="text-lg text-slate-600 leading-relaxed font-medium italic">"{bestChoice.reasoning}"</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-50 p-4 rounded-2xl"><div className="text-[9px] font-black uppercase text-slate-400">Processor</div><div className="font-bold text-sm text-slate-800">{bestChoice.specs.cpu}</div></div>
                          <div className="bg-slate-50 p-4 rounded-2xl"><div className="text-[9px] font-black uppercase text-slate-400">Graphics</div><div className="font-bold text-sm text-slate-800">{bestChoice.specs.gpu}</div></div>
                        </div>
                      </div>
                      <div className="md:w-64 flex flex-col justify-center items-center bg-blue-50 rounded-[2.5rem] p-8 border border-blue-100">
                         <div className="text-5xl font-black text-blue-600 mb-1">${bestChoice.price}</div>
                         <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-6 text-center">Market Value</div>
                         <a 
                           href={bestChoice.purchaseUrl || `https://www.google.com/search?q=buy+${encodeURIComponent(bestChoice.brand + ' ' + bestChoice.model)}`}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-200 text-center hover:bg-blue-700 transition-all transform hover:scale-105"
                         >
                           View Listings
                         </a>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Alternatives */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {result.configurations.map(config => (
                  <div key={config.id} className="bg-slate-900 text-white rounded-[3rem] p-8 shadow-xl space-y-6 animate-in slide-in-from-bottom-8 duration-1000 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Custom Build Path</span>
                          <h4 className="text-2xl font-black">{config.name}</h4>
                        </div>
                        <div className="text-emerald-400 font-black text-xl">{config.compatibilityScore}%</div>
                      </div>
                      <p className="text-sm text-slate-400 font-medium leading-relaxed mt-4">{config.description}</p>
                      <div className="space-y-2 pt-4 mt-4 border-t border-slate-800">
                        {config.pros.slice(0, 2).map((p, i) => (
                          <div key={i} className="flex gap-2 items-center text-xs font-bold text-emerald-300">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                            {p}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between items-end pt-4">
                      <div className="text-3xl font-black">${config.totalPrice}</div>
                      <a 
                        href={config.purchaseUrl || `https://www.google.com/search?q=buy+parts+for+${encodeURIComponent(config.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-black uppercase text-slate-400 hover:text-white transition-colors underline underline-offset-4"
                      >
                        Build This
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Adjustment Area */}
              <div className="bg-slate-50 border border-slate-200 rounded-[3rem] p-10 space-y-6">
                <h4 className="text-xl font-black text-slate-900 tracking-tight">Refine This Analysis</h4>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => handleAdjust("I need something cheaper but with similar performance.")} className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm">Optimize for Budget</button>
                  <button onClick={() => handleAdjust("Performance is the absolute priority, don't worry about budget as much.")} className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm">Max Performance</button>
                  <button onClick={() => handleAdjust("I really want a laptop for this, not a desktop.")} className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm">Prefer Laptop</button>
                  <button onClick={() => handleAdjust("Can you explain why the graphics card is so important here?")} className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm">Explain Choices</button>
                </div>
              </div>
            </div>

            {/* Sidebar Reasonings */}
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-700">
              <div className={`${deepMode ? 'bg-indigo-600' : 'bg-blue-600'} text-white rounded-[3rem] p-10 shadow-2xl space-y-10 transition-colors duration-1000`}>
                <h3 className="text-2xl font-black tracking-tight">{deepMode ? 'Architectural Analysis' : 'Architect\'s Rationale'}</h3>
                <div className="space-y-8">
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">The Core Priority</h4>
                    <p className="text-sm font-medium leading-relaxed opacity-95">{result.expertReasoning.whatMattersMost}</p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Why This Selection</h4>
                    <p className="text-sm font-medium leading-relaxed opacity-95">{result.expertReasoning.whyThisSetup}</p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Strategic Trade-offs</h4>
                    <p className="text-sm font-medium leading-relaxed opacity-95">{result.expertReasoning.tradeOffs}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-[3rem] p-10 space-y-6 shadow-sm">
                <h4 className="text-lg font-bold text-slate-800 tracking-tight">Hardware Benchmarks</h4>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <div className="text-[9px] font-black uppercase text-slate-400 mb-1">Recommended Target</div>
                    <div className="text-xs font-bold text-slate-800 leading-relaxed">{result.recSpecs}</div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <div className="text-[9px] font-black uppercase text-slate-400 mb-1">Minimum viable</div>
                    <div className="text-xs font-bold text-slate-800 leading-relaxed">{result.minSpecs}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendationEngine;
