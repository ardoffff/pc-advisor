
import React, { useState } from 'react';
import { analyzeGamePerformance } from '../services/geminiService';

const POPULAR_GAMES = [
  "Cyberpunk 2077", "Valorant", "Elden Ring", "CS2", "Fortnite", "Blender Render", "Red Dead Redemption 2"
];

const PerformanceLab: React.FC = () => {
  const [specs, setSpecs] = useState('');
  const [game, setGame] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!specs.trim() || !game.trim()) return;
    setLoading(true);
    try {
      const data = await analyzeGamePerformance(specs, game);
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
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Performance Lab</h2>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto font-medium">Predict your build's prowess. Select a title and see how your hardware holds up.</p>
      </div>

      <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border border-slate-100 space-y-10">
        <div className="space-y-8">
           <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Target Build/Specs</label>
              <textarea 
                value={specs}
                onChange={e => setSpecs(e.target.value)}
                placeholder="Paste specs or describe your build (e.g. RTX 4070, i7-13700K, 32GB RAM)"
                className="w-full h-32 bg-slate-50 border-2 border-slate-100 rounded-[2rem] p-6 font-bold text-slate-800 outline-none focus:border-indigo-500/20 transition-all resize-none"
              />
           </div>

           <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Target Title</label>
              <div className="flex gap-4">
                 <input 
                   type="text"
                   value={game}
                   onChange={e => setGame(e.target.value)}
                   placeholder="Type game or software name..."
                   className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 font-bold text-slate-900 outline-none"
                 />
                 <button 
                   onClick={handleAnalyze}
                   disabled={loading || !specs.trim() || !game.trim()}
                   className="bg-indigo-600 text-white px-8 rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-lg disabled:opacity-50"
                 >
                   {loading ? "Running Simulations..." : "Predict Performance"}
                 </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                 {POPULAR_GAMES.map(g => (
                   <button key={g} onClick={() => setGame(g)} className="px-4 py-2 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:border-indigo-400 hover:text-indigo-600 transition-all">{g}</button>
                 ))}
              </div>
           </div>
        </div>

        {result && (
          <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-700">
             <div className="bg-slate-900 text-white rounded-[3rem] p-10 space-y-6">
                <div className="flex justify-between items-center">
                   <h4 className="text-2xl font-black">Expert Verdict</h4>
                   <span className="bg-indigo-600 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{result.settings}</span>
                </div>
                <p className="text-slate-400 font-medium leading-relaxed text-lg italic">"{result.summary}"</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {result.metrics.map((m: any, i: number) => (
                  <div key={i} className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-xl space-y-2 text-center relative overflow-hidden group">
                     <div className="absolute inset-0 bg-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     <div className="relative z-10">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.resolution}</div>
                        <div className="text-5xl font-black text-slate-900">{m.avgFps}</div>
                        <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Average FPS</div>
                        <div className="mt-4 pt-4 border-t border-slate-50 text-[10px] font-bold text-slate-400 uppercase">
                           1% Low: <span className="text-slate-900">{m.lowFps} FPS</span>
                        </div>
                     </div>
                  </div>
                ))}
             </div>

             <div className="bg-rose-50 border border-rose-100 p-8 rounded-[2.5rem] space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-400">Potential Constraints</h4>
                <div className="flex flex-wrap gap-3">
                   {result.potentialIssues.map((issue: string, i: number) => (
                     <span key={i} className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-rose-700 border border-rose-200 shadow-sm">{issue}</span>
                   ))}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceLab;
