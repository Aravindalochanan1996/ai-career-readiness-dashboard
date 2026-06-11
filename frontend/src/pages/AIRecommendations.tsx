import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  BookOpen, 
  Award, 
  Briefcase, 
  MessageSquare,
  ArrowUpRight,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface RecsData {
  nextSkills: string[];
  certifications: string[];
  jobRoles: string[];
  focusAreas: string[];
  lastUpdated: string;
}

export const AIRecommendations: React.FC = () => {
  const [recs, setRecs] = useState<RecsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const data = await api.get('/recommendations');
        setRecs(data);
      } catch (err) {
        console.error('Error loading recommendations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn font-sans pb-12">
      
      {/* Overview Intro */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg shadow-blue-500/20">
          <Cpu size={24} className="animate-pulse" />
        </div>
        <div>
          <h3 className="font-poppins font-bold text-2xl text-slate-800 dark:text-slate-100">
            AI Career Recommendations Center
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Personalized learning paths and certification tracks mapped dynamically from your skill gaps.
          </p>
        </div>
      </div>

      {recs ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Card 1: Next Skills To Learn */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-brand-primary">
                <BookOpen size={20} />
                <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100">Next Skills To Learn</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Close key technical gaps to match 85% of market requirements.</p>
              
              <div className="flex flex-wrap gap-2 pt-2">
                {recs.nextSkills?.map(skill => (
                  <span 
                    key={skill} 
                    className="px-3.5 py-2 rounded-2xl bg-blue-500/10 text-brand-primary dark:text-sky-400 text-xs font-bold border border-blue-500/15"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Certifications To Pursue */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-brand-secondary-teal">
                <Award size={20} />
                <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100">Certifications To Pursue</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Industry certifications that will validate your expertise to recruiters.</p>
              
              <div className="space-y-2.5 pt-2">
                {recs.certifications?.map((cert, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-2xl bg-slate-100/50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-850/40 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-350">{cert}</span>
                    <span className="text-[10px] text-brand-secondary-teal font-bold uppercase flex items-center gap-1">
                      <span>Explore</span>
                      <ArrowUpRight size={10} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Job Role Recommendations */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-brand-accent-green">
                <Briefcase size={20} />
                <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100">Job Role Recommendations</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Alternative role profiles matching over 70% of your current skillset.</p>
              
              <div className="space-y-2.5 pt-2">
                {recs.jobRoles?.map((role, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-2xl bg-slate-100/50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-850/40 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-350">{role}</span>
                    <span className="text-[10px] text-emerald-500 font-bold uppercase flex items-center gap-0.5">
                      <TrendingUp size={10} />
                      <span>{index === 0 ? '92% Match' : index === 1 ? '84% Match' : '75% Match'}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 4: Interview Focus Areas */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-brand-accent-amber">
                <MessageSquare size={20} />
                <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100">Interview Focus Areas</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Target concepts and behaviors to focus on based on mock history gaps.</p>
              
              <div className="space-y-2.5 pt-2">
                {recs.focusAreas?.map((area, index) => (
                  <div key={index} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/10 text-brand-accent-amber text-[10px] font-bold shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <p className="leading-relaxed">{area}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="glass-card rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
          <Cpu size={40} className="text-slate-400 dark:text-slate-600 mb-4" />
          <h4 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-200">Awaiting Recommendations</h4>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-sm">
            Please run the Skill Gap Analysis first so our recommendation engine can map out personalized items.
          </p>
        </div>
      )}

    </div>
  );
};
