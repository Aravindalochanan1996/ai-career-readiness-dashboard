import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Send, 
  Clock
} from 'lucide-react';

interface Question {
  id: number;
  type: string;
  text: string;
}

interface EvaluationResult {
  confidenceScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
}

interface HistoryItem {
  question: string;
  answer: string;
  confidenceScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  submittedAt: string;
}

export const InterviewReadiness: React.FC = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const qList = await api.get('/interview/questions');
      setQuestions(qList);
      if (qList.length > 0) {
        setActiveQuestion(qList[0]);
      }

      const historyData = await api.get('/interview/history');
      setHistory(historyData || []);
    } catch (err) {
      console.error('Error fetching mock questions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !answer.trim()) return;

    setSubmitting(true);
    setEvaluation(null);

    try {
      const response = await api.post('/interview/feedback', {
        question: activeQuestion.text,
        answer
      });
      
      setEvaluation(response.evaluation);
      setAnswer('');
      
      // Refresh mock session history list
      const historyData = await api.get('/interview/history');
      setHistory(historyData || []);
    } catch (err) {
      console.error('Error getting interview feedback', err);
    } finally {
      setSubmitting(false);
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
      
      {/* Overview Intro */}
      <div>
        <h3 className="font-poppins font-bold text-2xl text-slate-800 dark:text-slate-100">
          AI Interview Readiness Console
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Select standard mock questions tailored for a <strong>{user?.targetRole}</strong> candidate and test your confidence score.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Question List selection */}
        <div className="lg:col-span-4 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Select a Question
          </span>
          <div className="space-y-2.5">
            {questions.map((q) => {
              const isActive = activeQuestion?.id === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setActiveQuestion(q);
                    setEvaluation(null);
                    setAnswer('');
                  }}
                  className={`w-full text-left p-4 rounded-2xl transition-all border font-sans text-sm flex gap-3
                    ${isActive 
                      ? 'bg-brand-primary text-white border-blue-500 shadow-md' 
                      : 'bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-850/40 hover:border-slate-300 dark:hover:border-slate-800 text-slate-700 dark:text-slate-300'
                    }
                  `}
                >
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider h-fit
                    ${isActive 
                      ? 'bg-white/20 text-white' 
                      : q.type === 'technical' 
                        ? 'bg-blue-500/10 text-brand-primary dark:text-sky-400' 
                        : 'bg-teal-500/10 text-brand-secondary-teal'
                    }
                  `}>
                    {q.type}
                  </span>
                  <p className="leading-snug flex-1 font-medium">{q.text}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Answer Input & Evaluation */}
        <div className="lg:col-span-8 space-y-6">
          {activeQuestion && (
            <div className="glass-card rounded-3xl p-6 space-y-6">
              
              {/* Question Banner */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-brand-primary uppercase tracking-widest block">
                  Question
                </span>
                <h4 className="font-poppins font-bold text-lg text-slate-800 dark:text-slate-100">
                  "{activeQuestion.text}"
                </h4>
              </div>

              {/* Answer Form */}
              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Your Answer
                </label>
                <textarea
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Explain your approach or provide details of a time you handled this..."
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-sm text-slate-700 dark:text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !answer.trim()}
                    className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-dark text-white rounded-2xl px-5 py-3 text-xs font-bold shadow-lg shadow-blue-500/25 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {submitting ? (
                      <>
                        <Clock size={14} className="animate-spin" />
                        <span>Evaluating...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Submit Answer</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* AI Feedback */}
              {evaluation && (
                <div className="space-y-5 pt-6 border-t border-slate-200/40 dark:border-slate-800/40 animate-fadeIn">
                  
                  {/* Score */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-bold text-xl font-poppins shadow-md">
                      {evaluation.confidenceScore}%
                    </div>
                    <div>
                      <h5 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100">AI Score Feedback</h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Calculated based on clarity, structure, and keywords</p>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-850/40">
                    {evaluation.feedback}
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Strengths */}
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl">
                      <h6 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2.5">
                        Strengths
                      </h6>
                      <ul className="text-xs text-slate-600 dark:text-slate-350 space-y-1.5 list-disc pl-4 leading-relaxed">
                        {evaluation.strengths.map((str, idx) => (
                          <li key={idx}>{str}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Improvements */}
                    <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-2xl">
                      <h6 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2.5">
                        Areas to Improve
                      </h6>
                      <ul className="text-xs text-slate-600 dark:text-slate-350 space-y-1.5 list-disc pl-4 leading-relaxed">
                        {evaluation.improvements.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Model answer */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-brand-primary uppercase tracking-widest block">
                      Recommended Model Answer
                    </span>
                    <p className="text-xs italic leading-relaxed text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-850/40">
                      {evaluation.modelAnswer}
                    </p>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* History log */}
          {history.length > 0 && (
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h4 className="font-poppins font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Clock size={18} className="text-slate-500" />
                <span>Mock Session History ({history.length})</span>
              </h4>
              
              <div className="divide-y divide-slate-200/40 dark:divide-slate-800/40 max-h-[300px] overflow-y-auto pr-2">
                {history.map((hist, index) => (
                  <div key={index} className="py-4 first:pt-0 last:pb-0 space-y-1.5 text-sm">
                    <div className="flex justify-between items-start gap-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                        Q: "{hist.question}"
                      </p>
                      <span className="shrink-0 px-2 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-lg font-poppins">
                        Score: {hist.confidenceScore}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 italic">
                      Your answer: "{hist.answer}"
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed line-clamp-2 mt-1">
                      {hist.feedback}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
