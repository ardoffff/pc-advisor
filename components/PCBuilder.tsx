
import React, { useState, useEffect, useMemo } from 'react';
import { PCPart, PCBuild, PartType } from '../types';
import { db } from '../services/dbService';
import { checkBuildCompatibility } from '../services/geminiService';

const PART_CATEGORIES: { type: PartType; icon: string; label: string }[] = [
  { type: 'CPU', icon: '🧠', label: 'Processor' },
  { type: 'Motherboard', icon: '📟', label: 'Motherboard' },
  { type: 'GPU', icon: '🎮', label: 'Graphics Card' },
  { type: 'RAM', icon: '⚡', label: 'Memory' },
  { type: 'Storage', icon: '💾', label: 'Storage' },
  { type: 'PSU', icon: '🔌', label: 'Power Supply' },
  { type: 'Case', icon: '📦', label: 'Chassis' },
  { type: 'Cooler', icon: '❄️', label: 'Thermal Solution' },
];

const PCBuilder: React.FC = () => {
  const allParts = db.getParts();
  const [build, setBuild] = useState<PCBuild>({
    parts: {},
    totalPrice: 0,
    compatibility: {
      isCompatible: true,
      issues: [],
      warnings: [],
      summary: "Select components to begin analysis."
    }
  });
  
  const [activeCategory, setActiveCategory] = useState<PartType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [checking, setChecking] = useState(false);

  const handleExport = () => {
    if (Object.keys(build.parts).length === 0) return;
    
    const partsList = PART_CATEGORIES.map(cat => {
      const part = build.parts[cat.type];
      return part ? `${cat.label}: ${part.name} - $${part.price}\n  Specs: ${part.specs}` : `${cat.label}: Not Selected`;
    }).join('\n\n');
    
    const content = `PC Build Export\n\nTotal Price: $${build.totalPrice}\nEstimated Wattage: ${estimatedWattage}W\n\n${partsList}`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pc-build.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const performanceEstimate = useMemo(() => {
    const cpu = build.parts['CPU'];
    const gpu = build.parts['GPU'];
    
    if (!cpu || !gpu) return null;
    
    const scoreMap: Record<string, number> = {
      'Ultra': 100,
      'High': 80,
      'Mid': 55,
      'Entry': 30
    };
    
    const cpuScore = scoreMap[cpu.performanceTier] || 30;
    const gpuScore = scoreMap[gpu.performanceTier] || 30;
    
    const overall = (cpuScore * 0.3) + (gpuScore * 0.7);
    
    let fps1080 = 60;
    let fps1440 = 30;
    let fps4k = 15;
    
    if (overall > 90) {
      fps1080 = 240; fps1440 = 144; fps4k = 80;
    } else if (overall > 70) {
      fps1080 = 165; fps1440 = 100; fps4k = 50;
    } else if (overall > 50) {
      fps1080 = 120; fps1440 = 60; fps4k = 30;
    } else if (overall > 30) {
      fps1080 = 75; fps1440 = 45; fps4k = 0;
    }
    
    return {
      fps1080,
      fps1440,
      fps4k,
      score: Math.round(overall)
    };
  }, [build.parts]);

  useEffect(() => {
    // Fix: Explicitly cast p to PCPart and type sum as number to resolve operator '+' errors
    const totalPrice = Object.values(build.parts).reduce((sum: number, p) => sum + ((p as PCPart)?.price || 0), 0);
    setBuild(prev => ({ ...prev, totalPrice }));
  }, [build.parts]);

  const estimatedWattage = useMemo(() => {
    // Fix: Explicitly cast p to PCPart and type sum as number to resolve operator '+' errors
    return Object.values(build.parts).reduce((sum: number, p) => sum + ((p as PCPart)?.wattage || 0), 0);
  }, [build.parts]);

  const psuWattage = useMemo(() => {
    return build.parts['PSU']?.wattage || 0;
  }, [build.parts]);

  const filteredParts = useMemo(() => {
    if (!activeCategory) return [];
    return allParts
      .filter(p => p.type === activeCategory)
      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.specs.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [activeCategory, searchQuery, allParts]);

  const handleSelectPart = (part: PCPart) => {
    setBuild(prev => ({
      ...prev,
      parts: { ...prev.parts, [part.type]: part }
    }));
    setActiveCategory(null);
    setSearchQuery('');
  };

  const removePart = (type: PartType) => {
    const newParts = { ...build.parts };
    delete newParts[type];
    setBuild(prev => ({ ...prev, parts: newParts }));
  };

  const handleCheckCompatibility = async () => {
    if (Object.keys(build.parts).length === 0) return;
    setChecking(true);
    try {
      const result = await checkBuildCompatibility(build);
      setBuild(prev => ({ ...prev, compatibility: result }));
    } catch (e) {
      console.error(e);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left: Build Slots */}
        <div className="flex-1 space-y-8">
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Custom Forge</h2>
            <p className="text-slate-500 font-medium">Engineer your perfect machine component by component.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PART_CATEGORIES.map(cat => {
              const selected = build.parts[cat.type];
              return (
                <div 
                  key={cat.type}
                  className={`p-6 rounded-[2.5rem] border-2 transition-all group relative overflow-hidden flex flex-col justify-between min-h-[140px] ${
                    selected 
                    ? 'bg-white border-blue-100 shadow-xl' 
                    : 'bg-slate-50 border-slate-100 border-dashed hover:border-blue-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${
                      selected ? 'bg-blue-50 text-blue-600' : 'bg-slate-200 text-slate-400'
                    }`}>
                      {cat.icon}
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{cat.label}</div>
                      {selected ? (
                        <div className="font-black text-slate-800 line-clamp-2 leading-tight pr-8">{selected.name}</div>
                      ) : (
                        <button 
                          onClick={() => setActiveCategory(cat.type)}
                          className="text-sm font-bold text-blue-600 hover:text-blue-700 underline underline-offset-4"
                        >
                          Choose Part
                        </button>
                      )}
                    </div>
                    {selected && (
                      <button 
                        onClick={() => removePart(cat.type)}
                        className="absolute top-4 right-4 p-2 text-slate-300 hover:text-rose-500 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    )}
                  </div>
                  {selected && (
                    <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                       <span className="text-xs font-bold text-slate-400 line-clamp-1 flex-1">{selected.specs}</span>
                       <span className="text-lg font-black text-slate-900 ml-2">${selected.price}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Summary & AI Status */}
        <div className="lg:w-96 space-y-6">
          <div className="bg-slate-900 text-white rounded-[3rem] p-10 shadow-2xl space-y-10 sticky top-28">
            <div className="space-y-2">
              <h3 className="text-2xl font-black tracking-tight">Build Intel</h3>
              <p className="text-slate-400 text-sm font-medium">Real-time AI hardware verification.</p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-end">
                 <div className="text-xs font-black uppercase tracking-widest text-slate-500">Project Budget</div>
                 <div className="text-4xl font-black text-white">${build.totalPrice}</div>
              </div>

              {performanceEstimate && (
                <div className="space-y-4">
                  <div className="text-xs font-black uppercase tracking-widest text-slate-500">Estimated Gaming Performance</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-800 p-3 rounded-2xl text-center">
                       <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">1080p</div>
                       <div className="text-white font-black">{performanceEstimate.fps1080} <span className="text-[10px] text-slate-500">FPS</span></div>
                    </div>
                    <div className="bg-slate-800 p-3 rounded-2xl text-center">
                       <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">1440p</div>
                       <div className="text-white font-black">{performanceEstimate.fps1440} <span className="text-[10px] text-slate-500">FPS</span></div>
                    </div>
                    <div className="bg-slate-800 p-3 rounded-2xl text-center">
                       <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">4K</div>
                       <div className="text-white font-black">{performanceEstimate.fps4k > 0 ? performanceEstimate.fps4k : '--'} <span className="text-[10px] text-slate-500">FPS</span></div>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                 <div className="flex justify-between items-center px-1">
                   <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Estimated Load</div>
                   <div className="text-xs font-black text-slate-300">{estimatedWattage}W / {psuWattage ? `${psuWattage}W` : '---'}</div>
                 </div>
                 <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-700 ${estimatedWattage > psuWattage && psuWattage > 0 ? 'bg-rose-500' : 'bg-blue-500'}`} 
                    style={{ width: psuWattage > 0 ? `${Math.min((estimatedWattage / psuWattage) * 100, 100)}%` : '0%' }}
                   ></div>
                 </div>
              </div>

              <div className="p-6 bg-slate-800 rounded-3xl space-y-4">
                 <div className="flex items-center gap-3">
                   <div className={`w-3 h-3 rounded-full ${
                     build.compatibility.isCompatible ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                   }`}></div>
                   <span className="text-xs font-black uppercase tracking-widest text-slate-300">Compatibility Status</span>
                 </div>
                 <p className="text-sm font-medium leading-relaxed text-slate-200">
                   {build.compatibility.summary}
                 </p>
                 
                 {(build.compatibility.issues.length > 0 || build.compatibility.warnings.length > 0) && (
                   <div className="space-y-3 pt-2">
                      {build.compatibility.issues.map((issue, i) => (
                        <div key={i} className="text-[11px] font-bold text-rose-400 flex gap-2">
                          <span className="shrink-0">•</span> {issue}
                        </div>
                      ))}
                      {build.compatibility.warnings.map((warning, i) => (
                        <div key={i} className="text-[11px] font-bold text-amber-400 flex gap-2">
                          <span className="shrink-0">•</span> {warning}
                        </div>
                      ))}
                   </div>
                 )}
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={handleCheckCompatibility}
                  disabled={checking || Object.keys(build.parts).length === 0}
                  className="flex-1 bg-blue-600 text-white font-black py-4 rounded-[2rem] hover:bg-blue-700 transition-all shadow-xl disabled:opacity-30 disabled:cursor-not-allowed group overflow-hidden relative"
                >
                  {checking ? (
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      <span>Analyzing...</span>
                    </div>
                  ) : (
                    <span className="text-sm">Verify Synergy</span>
                  )}
                </button>

                <button 
                  onClick={handleExport}
                  disabled={Object.keys(build.parts).length === 0}
                  className="px-6 bg-slate-800 text-white font-black py-4 rounded-[2rem] hover:bg-slate-700 transition-all shadow-xl disabled:opacity-30 disabled:cursor-not-allowed group overflow-hidden relative"
                  title="Export Build"
                >
                  <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part Selection Modal */}
      {activeCategory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95">
              <div className="p-8 border-b border-slate-50 flex flex-col gap-6 bg-slate-50">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm">
                      {PART_CATEGORIES.find(c => c.type === activeCategory)?.icon}
                    </div>
                    <h3 className="text-2xl font-black text-slate-900">Choose {activeCategory}</h3>
                  </div>
                  <button onClick={() => { setActiveCategory(null); setSearchQuery(''); }} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-all">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>
                
                <div className="relative">
                  <input 
                    type="text" 
                    autoFocus
                    placeholder={`Search ${activeCategory}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                  />
                  <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-white">
                {filteredParts.length > 0 ? (
                  filteredParts.map(part => (
                    <button 
                      key={part.id}
                      onClick={() => handleSelectPart(part)}
                      className="w-full bg-white border border-slate-100 p-6 rounded-3xl flex justify-between items-center hover:border-blue-400 hover:shadow-lg transition-all text-left group"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="font-black text-slate-900 group-hover:text-blue-600 transition-colors pr-4">{part.name}</div>
                        <div className="text-xs font-bold text-slate-400">{part.specs}</div>
                      </div>
                      <div className="text-right min-w-[100px]">
                         <div className="font-black text-slate-900 text-xl">${part.price}</div>
                         <div className="text-[9px] font-black uppercase text-blue-500 tracking-widest">{part.performanceTier} Tier</div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-12 space-y-4">
                    <div className="text-5xl">🔭</div>
                    <div className="text-slate-400 font-bold">No components found matching "{searchQuery}"</div>
                  </div>
                )}
              </div>

              <div className="p-8 bg-slate-50 text-center border-t border-slate-100">
                 <p className="text-xs text-slate-400 font-medium">Can't find a specific component? Our AI-driven builder is constantly expanding its database.</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default PCBuilder;
