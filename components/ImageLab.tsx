
import React, { useState, useRef } from 'react';
import { editImage } from '../services/geminiService';

const ImageLab: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setProcessedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!sourceImage || !prompt.trim()) return;
    setLoading(true);
    setError(null);
    setProcessedImage(null); // Clear previous result for visual feedback
    try {
      const base64 = sourceImage.split(',')[1];
      const mime = sourceImage.split(',')[0].split(':')[1].split(';')[0];
      const result = await editImage(base64, mime, prompt);
      setProcessedImage(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to process image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Hardware Vision Lab</h2>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto">Enhance, filter, or modify your hardware setup photos with AI. Try "Add a retro cyber filter" or "Remove the background cables".</p>
      </div>

      <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-200 space-y-8">
        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-sm font-medium animate-bounce text-center">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2">Source Image</h3>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-all overflow-hidden relative group"
            >
              {sourceImage ? (
                <img src={sourceImage} className="w-full h-full object-cover" alt="Source" />
              ) : (
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto text-slate-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Upload Photo</span>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2">Processed Result</h3>
            <div className="aspect-square bg-slate-900 rounded-[2rem] flex items-center justify-center overflow-hidden relative">
              {processedImage ? (
                <img src={processedImage} className="w-full h-full object-cover" alt="Processed" />
              ) : (
                <div className="text-center space-y-2 opacity-30">
                  <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>
                  </div>
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                    {loading ? "Processing..." : "Awaiting Generation"}
                  </span>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center">
                  <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
           <div className="flex justify-between items-center px-2">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transformation Prompt</label>
           </div>
           <div className="flex gap-4">
             <input 
               type="text"
               value={prompt}
               onChange={e => setPrompt(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && handleEdit()}
               placeholder="e.g. Add a retro neon glow and improve contrast"
               className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
             />
             <button 
               onClick={handleEdit}
               disabled={loading || !sourceImage || !prompt.trim()}
               className="bg-blue-600 text-white px-8 rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50 min-w-[120px]"
             >
               {loading ? 'Thinking...' : 'Execute'}
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ImageLab;
