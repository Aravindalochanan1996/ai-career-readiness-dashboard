import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  Award, 
  BookOpen, 
  ChevronRight, 
  Sparkles,
  RefreshCw,
  TrendingUp,
  FileCheck,
  UserCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';

interface DashboardMetrics {
  targetRole: string;
  readinessScore: number;
  skillGapScore: number;
  interviewReadyScore: number;
  resumeAtsScore: number;
  history: number[];
}

interface RecommendationsData {
  nextSkills: string[];
  certifications: string[];
}

export const DashboardOverview: React.FC<{ setCurrentPage: (page: string) => void }> = ({ setCurrentPage }) => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recs, setRecs] = useState<RecommendationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const metricsData = await api.get('/dashboard/overview');
      setMetrics(metricsData);
      
      const recsData = await api.get('/recommendations');
      setRecs(recsData);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  // Pre-formatted chart data based on loaded metrics
  const readiness = metrics?.readinessScore || 0;
  const gap = metrics?.skillGapScore || 0;
  const interview = metrics?.interviewReadyScore || 0;
  const resume = metrics?.resumeAtsScore || 0;

  // 1. Radar Chart Data (Skill proficiency levels)
  const radarData = [
    { subject: 'Coding', A: readiness > 0 ? readiness : 60, fullMark: 100 },
    { subject: 'System Design', A: readiness > 0 ? Math.max(10, readiness - 20) : 40, fullMark: 100 },
    { subject: 'Testing', A: readiness > 0 ? Math.max(15, readiness - 10) : 50, fullMark: 100 },
    { subject: 'Databases', A: readiness > 0 ? Math.max(5, readiness - 5) : 55, fullMark: 100 },
    { subject: 'DevOps', A: readiness > 0 ? Math.max(20, readiness - 25) : 35, fullMark: 100 },
    { subject: 'Architecture', A: readiness > 0 ? Math.max(25, readiness - 30) : 30, fullMark: 100 },
  ];

  // 2. Line Chart Data (Learning Progress tracker over 5 weeks)
  const progressHistory = metrics?.history || [0, 0, 0, 0, 0];
  const lineData = progressHistory.map((val, idx) => ({
    name: `Week ${idx + 1}`,
    Progress: val === 0 ? [20, 35, 48, 65, 75][idx] : val
  }));

  // 3. Pie Chart Data (Distribution of Skill matches vs gaps)
  const pieData = [
    { name: 'Matched Skills', value: readiness > 0 ? readiness : 65 },
    { name: 'Skill Gap', value: gap > 0 ? gap : 35 },
  ];
  const COLORS = ['#2563EB', '#14B8A6']; // Blue & Teal

  // 4. Bar Chart Data (Interview Confidence Scores)
  const barData = [
    { name: 'Coding', Score: interview > 0 ? interview : 55 },
    { name: 'Behavioral', Score: interview > 0 ? Math.min(100, interview + 10) : 65 },
    { name: 'Algorithms', Score: interview > 0 ? Math.max(0, interview - 15) : 45 },
    { name: 'System Design', Score: interview > 0 ? Math.max(0, interview - 10) : 50 },
  ];

  return (
    <div className="space-y-8 animate-fadeIn font-sans">
      
      {/* Upper banner section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-600/10 to-teal-500/10 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-xl">
        <div>
          <h2 className="font-poppins font-bold text-xl md:text-2xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
            Targeting: <span className="text-brand-primary">{metrics?.targetRole || 'Frontend Developer'}</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Analyze gaps, complete roadmap goals, and prepare for interviews.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 shadow-sm active:scale-[0.98] transition-all disabled:opacity-50 shrink-0"
        >
          <RefreshCw size={15} className={`${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Analysis</span>
        </button>
      </div>

      {/* KPI Cards (Executive Dashboard) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Career Readiness */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Career Readiness</span>
            <span className="p-2 rounded-xl bg-blue-500/10 text-brand-primary"><Award size={18} /></span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-poppins">
              {readiness}%
            </span>
            <span className="text-xs font-medium text-emerald-500 flex items-center gap-0.5">
              <TrendingUp size={12} />
              +4.2%
            </span>
          </div>
          <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className="bg-brand-primary h-full rounded-full transition-all duration-1000" 
              style={{ width: `${readiness}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">Target proficiency comparison score</p>
        </div>

        {/* KPI 2: Skill Gap Score */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Skill Gaps Remaining</span>
            <span className="p-2 rounded-xl bg-teal-500/10 text-brand-secondary-teal"><BookOpen size={18} /></span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-poppins">
              {gap}%
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {gap > 0 ? 'Action required' : 'Fully matched!'}
            </span>
          </div>
          <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className="bg-brand-secondary-teal h-full rounded-full transition-all duration-1000" 
              style={{ width: `${gap}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">Missing industry skill ratio</p>
        </div>

        {/* KPI 3: Interview Score */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Mock Interview Score</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-brand-accent-green"><UserCheck size={18} /></span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-poppins">
              {interview}%
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {interview > 0 ? `${interview > 75 ? 'Strong' : 'Average'}` : 'Not started'}
            </span>
          </div>
          <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className="bg-brand-accent-green h-full rounded-full transition-all duration-1000" 
              style={{ width: `${interview}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">Confidence rating from AI mocks</p>
        </div>

        {/* KPI 4: ATS Score */}
        <div className="glass-card rounded-3xl p-6 relative overflow-hidden group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Resume ATS Rating</span>
            <span className="p-2 rounded-xl bg-amber-500/10 text-brand-accent-amber"><FileCheck size={18} /></span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-poppins">
              {resume}%
            </span>
            <span className="text-xs font-medium text-amber-500">
              {resume > 0 ? `${resume > 80 ? 'Excellent' : 'Needs tuning'}` : 'Upload resume'}
            </span>
          </div>
          <div className="w-full bg-slate-200/50 dark:bg-slate-800/60 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className="bg-brand-accent-amber h-full rounded-full transition-all duration-1000" 
              style={{ width: `${resume}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">ATS formatting & keyword rating</p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Skill Distribution Chart */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-100 mb-4">
            Skill Matches vs Gaps
          </h3>
          <div className="flex items-center gap-4">
            <div style={{ width: '200px', height: '200px', flexShrink: 0 }}>
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      background: 'rgba(15, 23, 42, 0.9)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-3 flex-1">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i] }} />
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-400 font-medium">{d.name}</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{d.value}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/60 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${d.value}%`, backgroundColor: COLORS[i] }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 2: Radar Chart for Skills proficiency */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-100 mb-4">
            Skill Area Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#475569" strokeDasharray="3 3" opacity={0.2} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b' }} />
              <Radar
                name="Proficiency"
                dataKey="A"
                stroke="#2563EB"
                fill="#2563EB"
                fillOpacity={0.25}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 3: Line Chart for Learning Progress */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-100 mb-4">
            Learning Roadmap Progress
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} />
              <Tooltip
                contentStyle={{ 
                  borderRadius: '16px', 
                  background: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff' 
                }}
              />
              <Line
                type="monotone"
                dataKey="Progress"
                stroke="#14B8A6"
                strokeWidth={3}
                dot={{ r: 5, fill: '#14B8A6', strokeWidth: 0 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 4: Bar Chart for Interview Score Breakdown */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-100 mb-4">
            Mock Interview Score Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} />
              <Tooltip
                contentStyle={{ 
                  borderRadius: '16px', 
                  background: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff' 
                }}
              />
              <Bar dataKey="Score" fill="#22C55E" radius={[10, 10, 0, 0]} maxBarSize={45}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.Score > 70 ? '#22C55E' : '#F59E0B'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Recommendation Center Summary Widget */}
      <div className="glass-card rounded-3xl p-6 grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2">
          <div className="flex items-center gap-2 text-brand-primary dark:text-sky-400">
            <Sparkles size={18} className="animate-pulse" />
            <h4 className="font-poppins font-bold text-lg">Next Career Milestones</h4>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Based on your missing skills, our AI recommends starting with the <strong>{recs?.nextSkills?.[0] || 'TypeScript'}</strong> goals in your learning roadmap. You are also qualified to prepare for the <strong>{recs?.certifications?.[0] || 'Professional Certificate'}</strong> certification.
          </p>
        </div>
        
        <div className="md:col-span-4 flex justify-start md:justify-end">
          <button
            onClick={() => setCurrentPage('recommendations')}
            className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-dark text-white rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
          >
            <span>View AI Suggestions</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

    </div>
  );
};
