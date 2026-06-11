import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, AlertCircle, Sparkles } from 'lucide-react';

export const Auth: React.FC = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (!name) {
          setError('Name is required');
          setLoading(false);
          return;
        }
        await register(name, email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 flex items-center justify-center p-4 overflow-hidden font-sans">
      
      {/* Background Decorative Neon Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/15 rounded-full blur-[120px] animate-glow-pulse-1 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-500/10 rounded-full blur-[120px] animate-glow-pulse-2 pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-5xl grid md:grid-cols-12 rounded-3xl border border-slate-800/60 overflow-hidden bg-slate-900/40 backdrop-blur-2xl shadow-2xl z-10">
        
        {/* Left Side: Brand presentation */}
        <div className="hidden md:flex md:col-span-5 bg-gradient-to-br from-blue-600 to-indigo-950 p-12 flex-col justify-between relative overflow-hidden">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]" />
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 text-white font-bold text-lg backdrop-blur-md border border-white/20">
              S
            </div>
            <span className="font-poppins font-bold text-xl text-white">SkillGap AI</span>
          </div>

          <div className="space-y-4 relative z-10">
            <h2 className="font-poppins font-bold text-3xl text-white leading-tight">
              Unlock Your <br />
              <span className="text-sky-300">Career Potential</span>
            </h2>
            <p className="text-slate-200/80 text-sm leading-relaxed">
              Analyze your skills against current market standards, build learning roadmaps, and practice with real generative mock interviews.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300 relative z-10">
            <Sparkles size={14} className="text-sky-300 animate-pulse" />
            <span>Powering career transformations daily</span>
          </div>
        </div>

        {/* Right Side: Form processing */}
        <div className="col-span-12 md:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-slate-900/30">
          <div className="max-w-md mx-auto w-full space-y-8">
            
            {/* Header titles */}
            <div>
              <h3 className="font-poppins font-bold text-2xl sm:text-3xl text-slate-100">
                {isLogin ? 'Welcome back' : 'Create an account'}
              </h3>
              <p className="text-slate-400 text-sm mt-2">
                {isLogin 
                  ? 'Sign in to access your skills analytics dashboard' 
                  : 'Start mapping your skills to target job roles today'
                }
              </p>
            </div>

            {/* Error alerts */}
            {error && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Input fields */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="space-y-2">
                  <label htmlFor="name" className="text-xs font-semibold text-slate-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="name"
                      type="text"
                      required
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950/60 border border-slate-800 focus:border-blue-500 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-semibold text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 focus:border-blue-500 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-xs font-semibold text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="password"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 focus:border-blue-500 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>

              {/* Submit trigger */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-2xl transition-all duration-200 shadow-lg shadow-blue-500/20 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none mt-2"
              >
                {loading 
                  ? 'Processing credentials...' 
                  : isLogin ? 'Sign In' : 'Create Free Account'
                }
              </button>
            </form>

            {/* Toggle login vs register state */}
            <div className="text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                {isLogin 
                  ? "Don't have an account? Sign Up" 
                  : 'Already have an account? Sign In'
                }
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
