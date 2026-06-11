import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Settings, 
  Key, 
  Briefcase, 
  User, 
  Moon, 
  Sun,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export const ProfileSettings: React.FC = () => {
  const { user, updateRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Frontend Developer');
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const rolesList = [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Scientist',
    'DevOps Engineer'
  ];

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setSaving(true);

    try {
      // 1. Update target role
      if (targetRole !== user?.targetRole) {
        await updateRole(targetRole);
      }

      // 2. Save Gemini key to localStorage for client request use (or config fallback)
      if (geminiKey) {
        localStorage.setItem('gemini_api_key', geminiKey);
      } else {
        localStorage.removeItem('gemini_api_key');
      }

      setSuccess('Settings updated successfully.');
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving configurations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8 animate-fadeIn font-sans pb-12">
      
      {/* Overview Intro */}
      <div>
        <h3 className="font-poppins font-bold text-2xl text-slate-800 dark:text-slate-100">
          Profile & Dashboard Settings
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Configure default target roles, store local generative AI credentials, and customize theme options.
        </p>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8">
        
        {/* Success/Error Alerts */}
        {success && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm mb-6">
            <CheckCircle size={18} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          {/* User Parameters */}
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border-b border-slate-200/40 dark:border-slate-800/40 pb-2">
              <User size={14} />
              User Profile Profile
            </span>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Full Name</label>
                <input
                  type="text"
                  disabled
                  value={user?.name || ''}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Address</label>
                <input
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Job Target Configs */}
          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border-b border-slate-200/40 dark:border-slate-800/40 pb-2">
              <Briefcase size={14} />
              Default Job Target
            </span>

            <div className="space-y-1.5 max-w-md">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Target Role Profile</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 px-4 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
              >
                {rolesList.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          {/* AI Credentials config */}
          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border-b border-slate-200/40 dark:border-slate-800/40 pb-2">
              <Key size={14} />
              Generative AI Credentials
            </span>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Gemini API Key</label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-colors placeholder-slate-500"
              />
              <span className="text-[10px] text-slate-500 leading-relaxed block mt-1.5">
                Adding your custom Google Gemini Key enables dynamic AI responses inside resume parser, roadmaps, and mock interview evaluators. If left blank, the platform functions using structured sandbox simulation models.
              </span>
            </div>
          </div>

          {/* Theme custom toggler */}
          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border-b border-slate-200/40 dark:border-slate-800/40 pb-2">
              <Settings size={14} />
              Theme Preference
            </span>

            <div className="flex items-center justify-between p-4 bg-slate-100/50 dark:bg-slate-950 rounded-2xl border border-slate-200/40 dark:border-slate-850/40 max-w-sm">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                <span>{theme === 'dark' ? 'Dark Mode Active' : 'Light Mode Active'}</span>
              </div>
              
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                Toggle Theme
              </button>
            </div>
          </div>

          {/* Action triggers */}
          <div className="pt-6 border-t border-slate-200/40 dark:border-slate-800/40 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="py-3.5 px-6 bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold rounded-2xl transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] disabled:opacity-50 text-sm"
            >
              {saving ? 'Updating configurations...' : 'Save Settings'}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
};
