
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  subtitle?: string;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess, title, subtitle }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  // Reset internal state when the modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      // Small delay to prevent visual flicker during close animation
      const timer = setTimeout(() => {
        setEmail('');
        setSent(false);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;
    setLoading(true);
    try {
      await authService.loginWithEmail(email);
      setSent(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await authService.loginWithGoogle();
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden relative animate-in zoom-in-95 duration-300">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 z-10">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        <div className="p-10 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">{title || 'Join the Club'}</h2>
            <p className="text-slate-500 text-sm">{subtitle || 'Save your builds and track technical issues.'}</p>
          </div>

          {sent ? (
            <div className="bg-emerald-50 text-emerald-700 p-8 rounded-3xl text-center space-y-4 animate-in slide-in-from-bottom-2">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
              </div>
              <div>
                <div className="text-2xl font-black">Success!</div>
                <p className="text-sm font-medium opacity-80 mt-1">We've simulated a magic link login for you.</p>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleMagicLink} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 text-slate-900 transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-200 disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Send Magic Link'}
                </button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-4 text-slate-400 font-bold tracking-widest">or continue with</span></div>
              </div>

              <button 
                onClick={handleGoogle}
                disabled={loading}
                className="w-full bg-white border border-slate-200 text-slate-700 font-bold py-4 rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5.04c1.94 0 3.68.67 5.05 1.97l3.77-3.77C18.52 1.15 15.42 0 12 0 7.31 0 3.25 2.68 1.21 6.6L4.98 9.5C5.87 6.92 8.3 5.04 12 5.04z"/><path fill="#4285F4" d="M23.49 12.27c0-.8-.07-1.57-.2-2.31H12v4.38h6.44c-.28 1.48-1.12 2.74-2.38 3.59l3.7 2.87c2.16-2 3.44-4.94 3.44-8.53z"/><path fill="#FBBC05" d="M4.98 14.5c-.23-.68-.36-1.41-.36-2.17s.13-1.49.36-2.17L1.21 7.23C.44 8.71 0 10.33 0 12s.44 3.29 1.21 4.77l3.77-3.27z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.7-2.87c-1.1.74-2.51 1.18-4.24 1.18-3.7 0-6.13-1.88-7.02-4.46l-3.77 3.27C3.25 21.32 7.31 24 12 24z"/></svg>
                Google
              </button>
            </>
          )}

          <p className="text-center text-[10px] text-slate-400 leading-relaxed px-4">
            By continuing, you agree to our simulation of a production environment. No real data is permanently stored on a server.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
