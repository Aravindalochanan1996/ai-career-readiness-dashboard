import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Upload, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  AlertCircle,
  Briefcase,
  FileText,
  Clock,
  ArrowRight
} from 'lucide-react';

interface AnalysisResults {
  readinessScore: number;
  skillGapScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  proficiencyLevels: Record<string, number>;
}

export const SkillGapAnalysis: React.FC = () => {
  const { user, updateRole } = useAuth();
  
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Frontend Developer');
  const [resumeText, setResumeText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<AnalysisResults | null>(null);

  // Quick select roles
  const rolesList = [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Scientist',
    'DevOps Engineer'
  ];

  // Fetch past results on load
  useEffect(() => {
    const fetchLatestAnalysis = async () => {
      try {
        const latest = await api.get('/resume/analysis');
        if (latest && latest.atsScore) {
          // Map resume analysis structure to skill gap results
          setResults({
            readinessScore: latest.atsScore - 5,
            skillGapScore: 100 - (latest.atsScore - 5),
            matchingSkills: latest.detectedKeywords || [],
            missingSkills: latest.missingKeywords || [],
            proficiencyLevels: (latest.detectedKeywords || []).reduce((acc: any, skill: string) => {
              acc[skill] = 85;
              return acc;
            }, {})
          });
        }
      } catch (err) {
        console.error('Error fetching past analysis', err);
      }
    };
    fetchLatestAnalysis();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleTextAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAnalyzing(true);

    if (!resumeText.trim()) {
      setError('Please paste your resume text to begin analysis.');
      setAnalyzing(false);
      return;
    }

    try {
      // 1. Update target role if it changed
      if (targetRole !== user?.targetRole) {
        await updateRole(targetRole);
      }

      // 2. Perform analysis request
      const response = await api.post('/skills/analyze', {
        resumeText,
        targetRole
      });

      setResults(response.analysis);
    } catch (err: any) {
      setError(err.message || 'Error occurred during analysis processing.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAnalyzing(true);

    if (!file) {
      setError('Please select a file to upload.');
      setAnalyzing(false);
      return;
    }

    try {
      // 1. Update target role if it changed
      if (targetRole !== user?.targetRole) {
        await updateRole(targetRole);
      }

      // 2. Perform file upload
      const response = await api.upload('/resume/upload', file);
      
      // Map ATS results back to skills format
      setResults({
        readinessScore: response.analysis.atsScore - 5,
        skillGapScore: 100 - (response.analysis.atsScore - 5),
        matchingSkills: response.analysis.detectedKeywords,
        missingSkills: response.analysis.missingKeywords,
        proficiencyLevels: response.analysis.detectedKeywords.reduce((acc: any, val: string) => {
          acc[val] = 85;
          return acc;
        }, {})
      });
    } catch (err: any) {
      setError(err.message || 'Error uploading and analyzing resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn font-sans pb-12">
      
      {/* Overview Intro */}
      <div>
        <h3 className="font-poppins font-bold text-2xl text-slate-800 dark:text-slate-100">
          Skills Gap & Readiness Checker
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Upload your resume and choose your target job. Our AI compiles your matched skills and flags gaps.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Upload & Input Console */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-6">
            
            {/* Input target role */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Briefcase size={14} />
                Target Job Role
              </label>
              
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
              >
                {rolesList.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Resume Upload Form */}
            <form onSubmit={handleFileUpload} className="space-y-4 pt-2 border-t border-slate-200/40 dark:border-slate-800/40">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <FileText size={14} />
                Method 1: Upload File (.txt, .pdf)
              </span>

              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-brand-primary dark:hover:border-blue-500 rounded-3xl p-6 text-center transition-colors relative cursor-pointer">
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".txt,.pdf"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload size={32} className="mx-auto text-slate-400 dark:text-slate-600 mb-3" />
                {file ? (
                  <span className="text-sm font-semibold text-brand-primary truncate block max-w-full px-2">
                    {file.name}
                  </span>
                ) : (
                  <>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Drag & drop or click to browse
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Max file size: 2MB (.txt files parsed dynamically)
                    </p>
                  </>
                )}
              </div>

              <button
                type="submit"
                disabled={analyzing || !file}
                className="w-full py-3 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-2xl transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-sm"
              >
                {analyzing ? 'Processing file...' : 'Upload & Analyze Resume'}
              </button>
            </form>

            {/* Resume Paste Form */}
            <form onSubmit={handleTextAnalyze} className="space-y-4 pt-4 border-t border-slate-200/40 dark:border-slate-800/40">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <FileText size={14} />
                Method 2: Paste Resume Text
              </span>

              <textarea
                rows={5}
                placeholder="Paste the plain text content of your resume here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-sm text-slate-700 dark:text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />

              <button
                type="submit"
                disabled={analyzing || !resumeText.trim()}
                className="w-full py-3.5 px-4 bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold rounded-2xl transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-sm flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <>
                    <Clock size={16} className="animate-spin" />
                    <span>Analyzing skills...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Run AI Analysis</span>
                  </>
                )}
              </button>
            </form>

          </div>
        </div>

        {/* Right Side: Analysis Display */}
        <div className="lg:col-span-7">
          {results ? (
            <div className="space-y-6">
              
              {/* Score Indicator Widget */}
              <div className="glass-card rounded-3xl p-6 grid grid-cols-2 gap-4 items-center">
                <div className="text-center p-4 border-r border-slate-200/40 dark:border-slate-800/40">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Readiness Score
                  </span>
                  <span className="text-5xl font-extrabold text-brand-primary font-poppins">
                    {results.readinessScore}%
                  </span>
                  <div className="w-full bg-slate-200/50 dark:bg-slate-800/65 h-1.5 rounded-full mt-3 overflow-hidden max-w-[150px] mx-auto">
                    <div className="bg-brand-primary h-full rounded-full" style={{ width: `${results.readinessScore}%` }} />
                  </div>
                </div>
                
                <div className="text-center p-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Skill Gap Score
                  </span>
                  <span className="text-5xl font-extrabold text-brand-secondary-teal font-poppins">
                    {results.skillGapScore}%
                  </span>
                  <div className="w-full bg-slate-200/50 dark:bg-slate-800/65 h-1.5 rounded-full mt-3 overflow-hidden max-w-[150px] mx-auto">
                    <div className="bg-brand-secondary-teal h-full rounded-full" style={{ width: `${results.skillGapScore}%` }} />
                  </div>
                </div>
              </div>

              {/* Skills Listings */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Matching Skills */}
                <div className="glass-card rounded-3xl p-6">
                  <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                    <CheckCircle2 size={18} className="text-emerald-500" />
                    <span>Matching Skills ({results.matchingSkills.length})</span>
                  </h4>
                  {results.matchingSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {results.matchingSkills.map(skill => (
                        <span 
                          key={skill}
                          className="px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No matching skills detected in uploaded content.</p>
                  )}
                </div>

                {/* Missing Skills */}
                <div className="glass-card rounded-3xl p-6">
                  <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                    <XCircle size={18} className="text-brand-accent-amber" />
                    <span>Skills Gap ({results.missingSkills.length})</span>
                  </h4>
                  {results.missingSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {results.missingSkills.map(skill => (
                        <span 
                          key={skill}
                          className="px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Awesome! Your skills perfectly match the target profile.</p>
                  )}
                </div>
              </div>

              {/* Action Widget */}
              {results.missingSkills.length > 0 && (
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 text-white flex flex-col md:flex-row justify-between items-center gap-4 shadow-xl shadow-blue-500/10">
                  <div className="space-y-1 text-center md:text-left">
                    <h5 className="font-poppins font-bold text-lg">Generate Personalized Learning Path?</h5>
                    <p className="text-xs text-blue-100">Build a week-by-week learning roadmap covering these missing skills.</p>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await api.post('/learning/roadmap/generate', {
                          skills: results.missingSkills,
                          targetRole
                        });
                        window.location.reload(); // Quick refresh to load the new roadmap
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl px-5 py-3 text-xs font-bold transition-all shadow-md shrink-0 active:scale-[0.98]"
                  >
                    <span>Create Roadmap</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

            </div>
          ) : (
            <div className="glass-card rounded-3xl p-12 text-center flex flex-col items-center justify-center h-full min-h-[300px]">
              <Sparkles size={40} className="text-slate-400 dark:text-slate-600 mb-4 animate-pulse" />
              <h4 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-200">Awaiting Resume Content</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-sm">
                Submit your CV text or drag in a text file on the left console to trigger AI scoring.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
