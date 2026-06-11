import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  CheckSquare, 
  Square, 
  BookOpen, 
  Award, 
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface Course {
  title: string;
  platform: string;
  link: string;
}

interface WeekRoadmap {
  week: number;
  theme: string;
  milestone: string;
  goals: string[];
  courses: Course[];
}

interface RoadmapData {
  weeks: WeekRoadmap[];
  completedGoals: string[];
  lastUpdated: string;
}

export const LearningRoadmap: React.FC = () => {
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  const fetchRoadmap = async () => {
    try {
      const data = await api.get('/learning/roadmap');
      setRoadmap(data);
      calculateProgress(data);
    } catch (err) {
      console.error('Error fetching roadmap', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const calculateProgress = (data: RoadmapData) => {
    let totalGoals = 0;
    data.weeks.forEach(w => {
      totalGoals += (w.goals || []).length;
    });

    const completed = (data.completedGoals || []).length;
    const percentage = Math.round((completed / (totalGoals || 1)) * 100);
    setProgress(percentage);
  };

  const handleToggleGoal = async (goalText: string) => {
    if (!roadmap) return;

    // Optimistically update UI
    const updatedCompleted = [...roadmap.completedGoals];
    const idx = updatedCompleted.indexOf(goalText);
    if (idx === -1) {
      updatedCompleted.push(goalText);
    } else {
      updatedCompleted.splice(idx, 1);
    }

    const optimisticRoadmap = {
      ...roadmap,
      completedGoals: updatedCompleted
    };
    setRoadmap(optimisticRoadmap);
    calculateProgress(optimisticRoadmap);

    try {
      const response = await api.post('/learning/roadmap/toggle', { goalText });
      setRoadmap(response.roadmap);
      setProgress(response.progressPercentage);
    } catch (err) {
      console.error('Error saving goal toggle state', err);
      // Revert if error
      fetchRoadmap();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn font-sans pb-12">
      
      {/* Page Header & Progress Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-gradient-to-br from-indigo-500/10 to-blue-600/10 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6">
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center gap-2 text-brand-primary">
            <Sparkles size={18} className="animate-pulse" />
            <h4 className="font-poppins font-bold text-lg">Your Custom Skill Development Plan</h4>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Follow the weekly targets below to close your skill gaps. Checking off goals will dynamically bump your dashboard learning score metrics.
          </p>
        </div>
        
        <div className="lg:col-span-5 flex flex-col justify-center items-center p-4 bg-white/40 dark:bg-slate-900/40 rounded-2xl border border-slate-200/30 dark:border-slate-800/30">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
            Path Completion Rate
          </span>
          <span className="text-4xl font-extrabold text-brand-primary font-poppins">
            {progress}%
          </span>
          <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2.5 rounded-full mt-3 overflow-hidden max-w-[200px]">
            <div 
              className="bg-brand-primary h-full rounded-full transition-all duration-500" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Week Timeline UI */}
      {roadmap && roadmap.weeks && roadmap.weeks.length > 0 ? (
        <div className="relative border-l-2 border-slate-200/60 dark:border-slate-800/60 ml-4 md:ml-6 space-y-12">
          {roadmap.weeks.map((w) => {
            const isWeekCompleted = w.goals.every(goal => roadmap.completedGoals.includes(goal));
            return (
              <div key={w.week} className="relative pl-8 md:pl-10 group">
                
                {/* Timeline node */}
                <div className={`absolute top-0 left-0 -translate-x-[11px] w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 border-4
                  ${isWeekCompleted 
                    ? 'bg-emerald-500 border-emerald-100 dark:border-emerald-950/40 ring-4 ring-emerald-500/10' 
                    : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-800 group-hover:border-brand-primary'
                  }
                `} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: goals & checkpoints */}
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <span className="text-xs font-bold text-brand-primary uppercase tracking-widest block mb-0.5">
                        Week {w.week}
                      </span>
                      <h4 className="font-poppins font-bold text-lg md:text-xl text-slate-800 dark:text-slate-100">
                        {w.theme}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg w-fit">
                        <Award size={14} className="text-brand-accent-amber shrink-0" />
                        <span>Milestone: {w.milestone}</span>
                      </p>
                    </div>

                    <div className="glass-card rounded-2xl p-5 space-y-3.5 border border-slate-200/30 dark:border-slate-800/30">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Checklist goals</span>
                      {w.goals && w.goals.length > 0 ? (
                        w.goals.map((goal, gIdx) => {
                          const isCompleted = roadmap.completedGoals.includes(goal);
                          return (
                            <button
                              key={gIdx}
                              onClick={() => handleToggleGoal(goal)}
                              className="w-full flex items-start gap-3.5 text-left text-sm text-slate-700 dark:text-slate-300 group/goal font-sans transition-colors hover:text-slate-900 dark:hover:text-white"
                            >
                              <span className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-600 group-hover/goal:text-brand-primary transition-colors">
                                {isCompleted 
                                  ? <CheckSquare size={18} className="text-emerald-500 dark:text-emerald-400" /> 
                                  : <Square size={18} />
                                }
                              </span>
                              <span className={`leading-relaxed transition-all ${isCompleted ? 'line-through text-slate-400 dark:text-slate-600' : ''}`}>
                                {goal}
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <p className="text-xs text-slate-500">No checkpoints declared for this week.</p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: course cards */}
                  <div className="lg:col-span-5 space-y-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Recommended Resources
                    </span>
                    
                    <div className="space-y-3">
                      {w.courses && w.courses.length > 0 ? (
                        w.courses.map((course, cIdx) => (
                          <div 
                            key={cIdx} 
                            className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850/40 hover:border-slate-300 dark:hover:border-slate-750 hover:shadow-md transition-all group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-brand-primary">
                                <BookOpen size={16} />
                              </div>
                              <div>
                                <h5 className="font-semibold text-xs text-slate-800 dark:text-slate-200 group-hover:text-brand-primary dark:group-hover:text-white transition-colors line-clamp-1">
                                  {course.title}
                                </h5>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  Platform: {course.platform}
                                </p>
                              </div>
                            </div>
                            
                            <a
                              href={course.link}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/40 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                            >
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/30 text-xs text-slate-400">
                          No resources recommended. Try regenerating.
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
          <BookOpen size={40} className="text-slate-400 dark:text-slate-600 mb-4" />
          <h4 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-200">No active Roadmap</h4>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-sm">
            Go to the Skill Gap Analysis page first and upload a resume to generate your customized learning roadmap.
          </p>
        </div>
      )}

    </div>
  );
};
