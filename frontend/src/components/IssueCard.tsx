import { useState } from 'react';
import { ReviewIssue } from '../types/review';
import SeverityBadge from './SeverityBadge';
import { ChevronDown, ChevronUp, Code2, Sparkles, CheckCircle2 } from 'lucide-react';

interface IssueCardProps {
  issue: ReviewIssue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="glass-panel rounded-xl overflow-hidden border border-slate-800 transition-all">
      {/* Header Bar */}
      <div
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-800/40 select-none"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <SeverityBadge severity={issue.severity} />
          <div>
            <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              {issue.title}
              {issue.file && (
                <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {issue.file}{issue.line ? `:${issue.line}` : ''}
                </span>
              )}
            </h4>
            <span className="text-xs text-slate-400 font-medium">
              Category: <span className="text-indigo-400">{issue.category}</span>
            </span>
          </div>
        </div>

        <button className="text-slate-400 hover:text-slate-200 p-1">
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="p-4 pt-0 space-y-4 border-t border-slate-800/60 bg-dark-900/40">
          <div className="mt-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Description
            </h5>
            <p className="text-sm text-slate-300 leading-relaxed">{issue.description}</p>
          </div>

          {issue.whyItMatters && (
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Why It Matters
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">{issue.whyItMatters}</p>
            </div>
          )}

          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Suggested Recommendation
            </h5>
            <p className="text-sm text-slate-300 leading-relaxed mb-2">{issue.suggestion}</p>
          </div>

          {issue.suggestedFixSnippet && (
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                Suggested Refactored Code Fix
              </h5>
              <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
                <pre className="overflow-x-auto">
                  <code>{issue.suggestedFixSnippet}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default IssueCard;
