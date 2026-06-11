import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';

// Page Imports
import { Auth } from './pages/Auth';
import { DashboardOverview } from './pages/DashboardOverview';
import { SkillGapAnalysis } from './pages/SkillGapAnalysis';
import { LearningRoadmap } from './pages/LearningRoadmap';
import { InterviewReadiness } from './pages/InterviewReadiness';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { AIRecommendations } from './pages/AIRecommendations';
import { ProfileSettings } from './pages/ProfileSettings';

const DashboardLayout: React.FC = () => {
  const { loading, isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading profile data...</span>
        </div>
      </div>
    );
  }

  // Redirect to authorization screen if not logged in
  if (!isAuthenticated) {
    return <Auth />;
  }

  // Map active ID to view components & titles
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardOverview setCurrentPage={setCurrentPage} />;
      case 'skills':
        return <SkillGapAnalysis />;
      case 'roadmap':
        return <LearningRoadmap />;
      case 'interview':
        return <InterviewReadiness />;
      case 'resume':
        return <ResumeAnalyzer />;
      case 'recommendations':
        return <AIRecommendations />;
      case 'settings':
        return <ProfileSettings />;
      default:
        return <DashboardOverview setCurrentPage={setCurrentPage} />;
    }
  };

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return 'SkillGap Executive Dashboard';
      case 'skills':
        return 'Skill Gap Analysis';
      case 'roadmap':
        return 'Learning Roadmap';
      case 'interview':
        return 'AI Mock Interviews';
      case 'resume':
        return 'ATS Resume Analyzer';
      case 'recommendations':
        return 'AI Career recommendations';
      case 'settings':
        return 'Settings';
      default:
        return 'Dashboard Overview';
    }
  };

  return (
    <div className="relative min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden font-sans">
      
      {/* Dynamic backdrop glows for premium design feel */}
      <div className="absolute top-[10%] left-[10%] w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] animate-glow-pulse-1 pointer-events-none" />
      <div className="absolute bottom-[20%] right-[10%] w-[350px] h-[350px] bg-teal-500/5 rounded-full blur-[90px] animate-glow-pulse-2 pointer-events-none" />

      {/* Slide-out Mobile overlay backdrops */}
      {mobileSidebarOpen && (
        <div 
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm md:hidden cursor-pointer"
        />
      )}

      {/* Navigation sidebar */}
      <div className={`
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 transition-transform duration-300 md:relative fixed z-40
      `}>
        <Sidebar 
          currentPage={currentPage} 
          setCurrentPage={(page) => {
            setCurrentPage(page);
            setMobileSidebarOpen(false);
          }} 
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
        />
      </div>

      {/* Main Panel */}
      <div className="flex-1 min-h-screen flex flex-col min-w-0 transition-all duration-300">
        
        {/* Navigation upper bar */}
        <Navbar 
          currentPageTitle={getPageTitle()} 
          onMenuClick={() => setMobileSidebarOpen(!mobileSidebarOpen)} 
        />

        {/* Contents area */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto relative z-10">
          {renderPage()}
        </main>
      </div>

    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DashboardLayout />
      </AuthProvider>
    </ThemeProvider>
  );
}
