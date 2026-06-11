import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  FileCheck, 
  CheckCircle, 
  FileText,
  BadgeAlert
} from 'lucide-react';

interface ResumeAnalysisData {
  fileName: string;
  atsScore: number;
  keywordMatch: number;
  detectedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  lastUpdated: string;
}

export const ResumeAnalyzer: React.FC = () => {
  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<ResumeAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResumeAnalysis = async () => {
      try {
        const data = await api.get('/resume/analysis');
        setAnalysis(data);
      } catch (err) {
        console.error('Error fetching resume analysis', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResumeAnalysis();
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
      <div>
        <h3 className="font-poppins font-bold text-2xl text-slate-800 dark:text-slate-100">
          ATS Resume Analyzer
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Review your parsed resume details and optimize content structure to get past automated hiring filters.
        </p>
      </div>

      {analysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: ATS Score Cards */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-card rounded-3xl p-6 relative overflow-hidden text-center">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                ATS Compatibility Rating
              </span>
              <span className="text-6xl font-extrabold text-brand-primary font-poppins">
                {analysis.atsScore}%
              </span>
              <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2.5 rounded-full mt-4 overflow-hidden max-w-[200px] mx-auto">
                <div className="bg-brand-primary h-full rounded-full" style={{ width: `${analysis.atsScore}%` }} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
                {analysis.atsScore >= 80 
                  ? 'Excellent rating! Your document is highly optimized for applicant crawlers.' 
                  : 'Needs work. Focus on adding missing keywords to bypass filters.'
                }
              </p>
            </div>

            <div className="glass-card rounded-3xl p-6 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                Keyword Density Match
              </span>
              <span className="text-5xl font-extrabold text-brand-secondary-teal font-poppins">
                {analysis.keywordMatch}%
              </span>
              <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2 rounded-full mt-4 overflow-hidden max-w-[180px] mx-auto">
                <div className="bg-brand-secondary-teal h-full rounded-full" style={{ width: `${analysis.keywordMatch}%` }} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
                Matches the vocabulary list expected for standard <strong>{user?.targetRole}</strong> role definitions.
              </p>
            </div>
          </div>

          {/* Right Column: Keyword Lists & Suggestions */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Parsed File info */}
            <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850/40 text-slate-700 dark:text-slate-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-slate-400" />
                <span className="font-semibold">Parsed File:</span>
                <span className="italic">{analysis.fileName}</span>
              </div>
              <div>
                <span>Last Updated: {new Date(analysis.lastUpdated).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Keyword Grids */}
            <div className="grid md:grid-cols-2 gap-6">
              
              <div className="glass-card rounded-3xl p-6">
                <h4 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                  <CheckCircle size={16} className="text-emerald-500" />
                  <span>Detected Keywords ({analysis.detectedKeywords?.length})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.detectedKeywords?.map(kw => (
                    <span 
                      key={kw} 
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6">
                <h4 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                  <BadgeAlert size={16} className="text-brand-accent-amber" />
                  <span>Missing Keywords ({analysis.missingKeywords?.length})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingKeywords?.map(kw => (
                    <span 
                      key={kw} 
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/10 font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Formatting suggestions */}
            <div className="glass-card rounded-3xl p-6">
              <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                <FileCheck size={18} className="text-brand-primary" />
                <span>Resume Improvement Suggestions</span>
              </h4>
              <div className="space-y-3">
                {analysis.suggestions && analysis.suggestions.length > 0 ? (
                  analysis.suggestions.map((sug, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-2xl border border-slate-200/30 dark:border-slate-850/40"
                    >
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-500/10 text-brand-primary text-xs font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="leading-relaxed font-sans">{sug}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No suggestions available. Perfect score!</p>
                )}
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="glass-card rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
          <FileText size={40} className="text-slate-400 dark:text-slate-600 mb-4" />
          <h4 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-200">No active CV Diagnostics</h4>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-sm">
            Go to the Skill Gap Analysis page first and submit your CV content to view detailed keyword breakdowns.
          </p>
        </div>
      )}

    </div>
  );
};
