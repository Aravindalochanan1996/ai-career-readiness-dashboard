import React from 'react';
import { Sun, Moon, Bell, Menu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentPageTitle: string;
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPageTitle, onMenuClick }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/40 dark:border-slate-800/40 glass-card px-6 py-4 flex items-center justify-between">
      {/* Page Title & Mobile Drawer Trigger */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <Menu size={20} />
        </button>
        
        <h1 className="font-poppins font-bold text-xl md:text-2xl text-slate-800 dark:text-slate-100 capitalize">
          {currentPageTitle}
        </h1>
      </div>

      {/* Nav Controls */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all duration-200 relative"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications */}
        <button
          className="p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all duration-200 relative"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-accent-amber rounded-full ring-2 ring-white dark:ring-slate-900" />
        </button>

        <div className="w-px h-6 bg-slate-200/60 dark:bg-slate-800/60 mx-1 hidden sm:block" />

        {/* User profile dropdown trigger */}
        {user && (
          <div className="flex items-center gap-2.5 pl-1">
            <div className="hidden sm:block text-right">
              <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{user.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">{user.targetRole}</p>
            </div>
            
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-md flex items-center justify-center border border-indigo-200/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
