import { CategoryScores } from '../types/review';
import { ShieldCheck, Bug, Zap, Wrench, Sparkles } from 'lucide-react';

interface QualityScoreProps {
  score: number;
  categoryScores?: CategoryScores;
  size?: 'sm' | 'md' | 'lg';
}

export function QualityScore({ score, categoryScores, size = 'md' }: QualityScoreProps) {
  const getScoreColor = (val: number) => {
    if (val >= 90) return { stroke: '#10b981', text: 'text-emerald-400', label: 'Excellent' };
    if (val >= 75) return { stroke: '#6366f1', text: 'text-indigo-400', label: 'Good' };
    if (val >= 60) return { stroke: '#eab308', text: 'text-yellow-400', label: 'Needs Improvement' };
    return { stroke: '#ef4444', text: 'text-red-400', label: 'Critical Attention Required' };
  };

  const colorInfo = getScoreColor(score);
  const strokeDasharray = 283;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * score) / 100;

  return (
    <div className="flex flex-col md:flex-row items-center gap-6 p-6 glass-panel rounded-2xl">
      {/* Gauge Circle */}
      <div className="relative flex items-center justify-center shrink-0">
        <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            className="text-slate-800"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            strokeWidth="8"
            stroke={colorInfo.stroke}
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-3xl font-extrabold tracking-tight ${colorInfo.text}`}>
            {score}
          </span>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            / 100 Score
          </span>
        </div>
      </div>

      {/* Details & Category Scores */}
      <div className="flex-1 w-full space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold text-slate-100">Overall Quality Rating</h4>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 ${colorInfo.text}`}>
              {colorInfo.label}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Aggregated metric combining security vulnerabilities, maintainability, and code smells.
          </p>
        </div>

        {categoryScores && (
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Security
                </span>
                <span className="font-semibold text-slate-200">{categoryScores.security}%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full" style={{ width: `${categoryScores.security}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Bug className="w-3.5 h-3.5 text-orange-400" />
                  Bugs
                </span>
                <span className="font-semibold text-slate-200">{categoryScores.bugs}%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full" style={{ width: `${categoryScores.bugs}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Zap className="w-3.5 h-3.5 text-indigo-400" />
                  Performance
                </span>
                <span className="font-semibold text-slate-200">{categoryScores.performance}%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full" style={{ width: `${categoryScores.performance}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Wrench className="w-3.5 h-3.5 text-yellow-400" />
                  Maintainability
                </span>
                <span className="font-semibold text-slate-200">{categoryScores.maintainability}%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-yellow-500 h-full" style={{ width: `${categoryScores.maintainability}%` }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default QualityScore;
