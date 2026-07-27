
import React, { useState } from 'react';
import { getUpgradeAdvice } from '../services/geminiService';

const UpgradeAdvisor: React.FC = () => {
  const [specs, setSpecs] = useState('');
  const [budget, setBudget] = useState(300);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!specs.trim()) return;
    setLoading(true);
    try {
      const data = await getUpgradeAdvice(specs, budget);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Upgrade Advisor</h2>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto font-medium">Breathe new life into your current machine. Isolate bottlenecks and find the perfect next piece.</p>
      </div>

      <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border border-slate-100 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Current Specifications</label>
             <textarea 
               value={specs}
               onChange={e => setSpecs(e.target.value)}
               placeholder="e.g. Ryzen 5 3600, RTX 2060, 16GB RAM, 500W PSU"
               className="w-full h-40 bg-slate-50 border-2 border-slate-100 rounded-[2rem] p-6 text-lg font-bold text-slate-800 outline-none focus:border-blue-500/20 transition-all resize-none"
             />
          </div>
          <div className="space-y-4">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Upgrade Budget: ${budget}</label>
             <div className="flex flex-col h-40 justify-center gap-6 bg-slate-50 rounded-[2rem] p-10">
                <input 
                  type="range" 
                  min="50" max="2000" step="50"
                  value={budget}
                  onChange={e => setBudget(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs font-black text-slate-400">
                  <span>$50</span>
                  <span>$1000</span>
                  <span>$2000+</span>
                </div>
             </div>
          </div>
        </div>

        <button 
          onClick={handleAnalyze}
          disabled={loading || !specs.trim()}
          className="w-full bg-slate-900 text-white font-black py-6 rounded-[2rem] text-xl hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50"
        >
          {loading ? "Simulating Market Paths..." : "Analyze Bottlenecks"}
        </button>

        {result && (
          <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700">
             <div className="bg-blue-50 border border-blue-100 p-8 rounded-[2.5rem] flex flex-col md:flex-row gap-8 items-center">
                <div className="w-20 h-20 bg-blue-600 text-white rounded-[1.5rem] flex items-center justify-center text-3xl shrink-0">📉</div>
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-400">Primary Bottleneck Identified</h4>
                  <p className="text-2xl font-black text-slate-900 leading-tight">{result.bottleneck}</p>
                  <p className="text-slate-500 font-medium">{result.rationale}</p>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.upgrades.map((up: any, i: number) => (
                  <div key={i} className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-lg space-y-4 hover:border-blue-400 transition-all group">
                     <div className="flex justify-between items-start">
                        <div className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors">{up.part}</div>
                        <div className="text-emerald-500 font-black text-xs">+{up.gain}</div>
                     </div>
                     <p className="text-xs text-slate-400 font-medium leading-relaxed">{up.reason}</p>
                     <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                        <span className="text-xl font-black text-slate-900">${up.price}</span>
                        <button className="text-[10px] font-black uppercase text-blue-600 hover:underline">Find Deal</button>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpgradeAdvisor;
