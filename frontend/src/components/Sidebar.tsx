import React from 'react';
import { 
  LayoutDashboard, 
  Award, 
  Map, 
  MessagesSquare, 
  FileText, 
  Sparkles, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentPage, 
  setCurrentPage, 
  isOpen, 
  setIsOpen 
}) => {
  const { logout, user } = useAuth();

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'skills', name: 'Skill Gap Analysis', icon: Award },
    { id: 'roadmap', name: 'Learning Roadmap', icon: Map },
    { id: 'interview', name: 'Interview Readiness', icon: MessagesSquare },
    { id: 'resume', name: 'Resume Analyzer', icon: FileText },
    { id: 'recommendations', name: 'AI Recommendations', icon: Sparkles },
    { id: 'settings', name: 'Profile Settings', icon: Settings },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out border-r border-slate-200/40 dark:border-slate-800/40 glass-card flex flex-col justify-between
        ${isOpen ? 'w-64' : 'w-20'} 
        md:translate-x-0 -translate-x-full md:relative md:block
      `}
    >
      {/* Sidebar Header */}
      <div>
        <div className="flex items-center justify-between p-6 border-b border-slate-200/40 dark:border-slate-800/40">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary-sky text-white font-bold text-lg shadow-lg shadow-blue-500/20 shrink-0">
              S
            </div>
            <span className={`font-poppins font-bold text-xl bg-gradient-to-r from-brand-primary to-brand-secondary-teal bg-clip-text text-transparent transition-opacity duration-200
              ${isOpen ? 'opacity-100' : 'opacity-0 w-0'}
            `}>
              SkillGap AI
            </span>
          </div>
          
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="hidden md:flex p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        {/* Sidebar Menu Items */}
        <nav className="p-4 space-y-1.5 flex-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 font-medium font-sans text-sm group relative
                  ${isActive 
                    ? 'bg-brand-primary text-white shadow-lg shadow-blue-500/20' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-100'
                  }
                `}
              >
                <Icon size={18} className={`${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-brand-primary dark:group-hover:text-white transition-colors'}`} />
                <span className={`transition-all duration-200 overflow-hidden whitespace-nowrap ${isOpen ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0 md:group-hover:max-w-xs'}`}>
                  {item.name}
                </span>
                
                {/* Micro tooltip when sidebar is collapsed */}
                {!isOpen && (
                  <span className="absolute left-20 bg-slate-900 dark:bg-slate-800 text-white text-xs px-2.5 py-1.5 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md z-50">
                    {item.name}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/40 space-y-4">
        {/* User Card */}
        {user && isOpen && (
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-100/30 dark:bg-slate-800/20 border border-slate-200/20 dark:border-slate-700/20">
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-semibold text-sm truncate text-slate-800 dark:text-slate-200">{user.name}</h4>
              <p className="text-xs truncate text-slate-500 dark:text-slate-400">{user.targetRole}</p>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-red-500 dark:text-red-400 hover:bg-red-500/10 transition-colors font-medium text-sm"
        >
          <LogOut size={18} />
          <span className={`transition-all duration-200 overflow-hidden whitespace-nowrap ${isOpen ? 'opacity-100' : 'opacity-0 w-0'}`}>
            Log Out
          </span>
        </button>
      </div>
    </aside>
  );
};
