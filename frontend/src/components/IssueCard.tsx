import { useState } from 'react';
import { ReviewIssue } from '../types/review';
import SeverityBadge from './SeverityBadge';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Sparkles,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';

interface IssueCardProps {
  issue: ReviewIssue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  // Check if static or AI generated
  const isStatic =
    issue.title.includes('B036') ||
    issue.title.includes('eval') ||
    issue.title.includes('SQL') ||
    issue.title.includes('strcpy') ||
    issue.title.includes('catch') ||
    issue.title.includes('print') ||
    issue.title.includes('CWE') ||
    (issue as any).isStatic !== false;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (issue.suggestedFixSnippet) {
      navigator.clipboard.writeText(issue.suggestedFixSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="dev-card overflow-hidden border border-[#1f2b46] transition-all">
      {/* Header Bar */}
      <div
        className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#182238] select-none"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <SeverityBadge severity={issue.severity} />

          {/* Finding Origin Badge */}
          <span
            className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-1 ${
              isStatic
                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
            }`}
          >
            {isStatic ? <Cpu className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
            {isStatic ? 'Static Analyzer Finding' : 'AI-Generated Interpretation'}
          </span>

          <h4 className="text-xs sm:text-sm font-bold text-slate-100 flex items-center gap-2">
            <span>{issue.title}</span>
            {issue.file && (
              <span className="text-[11px] font-mono text-slate-400 bg-[#0e1422] px-2 py-0.5 rounded border border-[#1f2b46]">
                {issue.file}
                {issue.line ? `:${issue.line}` : ''}
              </span>
            )}
          </h4>

          <span className="text-[11px] text-slate-400 font-mono">
            Category: <span className="text-slate-200 font-semibold">{issue.category}</span>
          </span>
        </div>

        <button className="text-slate-400 hover:text-slate-200 p-1">
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="p-4 pt-3 space-y-3.5 border-t border-[#1f2b46] bg-[#0e1422]">
          {/* Description */}
          <div>
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Vulnerability / Code Smell Description
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">{issue.description}</p>
          </div>

          {/* Impact / Why It Matters */}
          {issue.whyItMatters && (
            <div className="bg-[#131b2e] border border-[#1f2b46] rounded-md p-3">
              <h5 className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mb-1 font-mono">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Engineering & Security Impact
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{issue.whyItMatters}</p>
            </div>
          )}

          {/* Recommendation */}
          <div>
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1 flex items-center gap-1.5 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Remediation Guidance
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">{issue.suggestion}</p>
          </div>

          {/* Suggested Fix Snippet */}
          {issue.suggestedFixSnippet && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5 font-mono">
                  <Code2 className="w-3.5 h-3.5 text-sky-400" />
                  Suggested Remediated Code
                </h5>
                <button
                  onClick={handleCopy}
                  className="text-[10px] font-mono text-slate-400 hover:text-slate-200 flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#131b2e] border border-[#1f2b46] cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="rounded-md overflow-hidden border border-[#1f2b46] bg-[#070a10] p-3 font-mono text-xs text-emerald-300">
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
