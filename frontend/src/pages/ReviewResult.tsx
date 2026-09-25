import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { reviewService } from '../services/reviewService';
import { Review, Severity } from '../types/review';
import QualityScore from '../components/QualityScore';
import IssueCard from '../components/IssueCard';
import CodeEditor from '../components/CodeEditor';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import SeverityBadge from '../components/SeverityBadge';
import Button from '../components/Button';
import { formatDate } from '../utils/helpers';
import {
  FileCode2,
  ShieldCheck,
  Search,
  Filter,
  ArrowLeft,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Cpu,
  Code2,
  FileCheck,
  ShieldAlert,
  Award,
} from 'lucide-react';

interface StructuredAIReport {
  executive_summary?: string;
  risk_level?: string;
  quality_gate_status?: string;
  key_findings?: string[];
  security_interpretation?: string;
  maintainability_assessment?: string;
  remediation_plan?: string[];
}

export function ReviewResult() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'findings' | 'ai_synthesis' | 'code'>('findings');

  useEffect(() => {
    async function loadReview() {
      if (!id) return;
      try {
        const data = await reviewService.getReviewById(id);
        setReview(data);
      } catch (err) {
        console.error('Failed to load review report:', err);
      } finally {
        setLoading(false);
      }
    }
    loadReview();
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Evaluating static AST rules and generating structured AI review..." />;
  }

  if (!review) {
    return (
      <EmptyState
        title="Review Findings Not Found"
        description="The requested review report could not be found or has been purged from the database."
        actionLabel="Back to Overview"
        onAction={() => navigate('/dashboard')}
      />
    );
  }

  // Parse structured AI summary if JSON, else fallback
  let structuredAI: StructuredAIReport = {};
  if (review.summary) {
    try {
      structuredAI = JSON.parse(review.summary);
    } catch {
      structuredAI = {
        executive_summary: review.summary,
        risk_level: review.criticalIssues > 0 ? 'CRITICAL' : 'ELEVATED',
        quality_gate_status: review.criticalIssues > 0 ? 'FAILED' : 'PASSED',
        security_interpretation: 'Deterministic analysis evaluated security posture.',
        maintainability_assessment: 'Code quality and maintainability evaluated across categories.',
        remediation_plan: ['Resolve highlighted findings prior to merging.'],
      };
    }
  }

  const isGatePassed = review.criticalIssues === 0 && review.score >= 75;

  // Filter issues based on severity, category, and search query
  const filteredIssues = review.issues.filter((iss) => {
    const matchesSeverity = severityFilter === 'all' || iss.severity.toLowerCase() === severityFilter.toLowerCase();
    const matchesCategory = categoryFilter === 'all' || iss.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesSearch =
      searchQuery.trim() === '' ||
      iss.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (iss.category && iss.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (iss.file && iss.file.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSeverity && matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Navigation & Metadata Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1f2b46]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-lg bg-[#131b2e] hover:bg-[#182238] border border-[#1f2b46] text-slate-300 transition-all cursor-pointer"
            title="Return to Engineering Overview"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-100 font-mono tracking-tight">
                {review.filename}
              </h1>
              <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 font-mono text-[10px] font-bold border border-sky-500/20 uppercase">
                {review.language}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/20 uppercase">
                {review.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-3 mt-0.5 font-mono">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formatDate(review.createdAt)}
              </span>
              <span>Review ID: {review.id.slice(0, 8)}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Code2 className="w-3.5 h-3.5" />}
            onClick={() => navigate('/review/new')}
          >
            New Analysis
          </Button>
        </div>
      </div>

      {/* Quality Gate Status Banner */}
      <div className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isGatePassed
          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
          : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            isGatePassed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}>
            {isGatePassed ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 font-mono">
              <span>QUALITY GATE: {isGatePassed ? 'PASSED' : 'FAILED'}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 font-mono">
                {review.criticalIssues === 0 ? '0 Blockers' : `${review.criticalIssues} Critical Blockers`}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isGatePassed
                ? 'All security and reliability thresholds satisfied. Cleared for CI/CD staging promotion.'
                : 'Contains critical security vulnerabilities or severe code smells. Deployment gate is blocked.'}
            </p>
          </div>
        </div>

        {/* Quality Gate Rule Breakdown */}
        <div className="flex items-center gap-3 text-xs font-mono shrink-0">
          <div className="bg-[#0e1422] p-1.5 rounded border border-[#1f2b46] text-right">
            <div className="text-[9px] text-slate-400">Security</div>
            <div className="font-bold text-emerald-400">
              {review.categoryScores?.security || 100}% {review.criticalIssues === 0 ? 'PASS' : 'FAIL'}
            </div>
          </div>
          <div className="bg-[#0e1422] p-1.5 rounded border border-[#1f2b46] text-right">
            <div className="text-[9px] text-slate-400">Maintainability</div>
            <div className="font-bold text-slate-200">
              {review.categoryScores?.maintainability || 100}% PASS
            </div>
          </div>
          <div className="bg-[#0e1422] p-1.5 rounded border border-[#1f2b46] text-right">
            <div className="text-[9px] text-slate-400">Reliability</div>
            <div className="font-bold text-slate-200">
              {review.categoryScores?.bugs || 100}% PASS
            </div>
          </div>
        </div>
      </div>

      {/* Quality Score & Category Breakdown Card */}
      <div className="dev-card p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-1 flex flex-col items-center justify-center p-3 border-b md:border-b-0 md:border-r border-[#1f2b46]">
            <QualityScore score={review.score} size="lg" />
            <span className="text-xs font-semibold text-slate-300 mt-2 font-mono">
              Composite Quality Score
            </span>
          </div>

          <div className="md:col-span-2 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
              Category Pillar Evaluation
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs">
              <div className="p-2.5 rounded bg-[#0e1422] border border-[#1f2b46]">
                <div className="text-[10px] text-slate-400">Security</div>
                <div className="text-base font-bold text-emerald-400">
                  {review.categoryScores?.security || 100}%
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0e1422] border border-[#1f2b46]">
                <div className="text-[10px] text-slate-400">Reliability / Bugs</div>
                <div className="text-base font-bold text-sky-400">
                  {review.categoryScores?.bugs || 100}%
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0e1422] border border-[#1f2b46]">
                <div className="text-[10px] text-slate-400">Maintainability</div>
                <div className="text-base font-bold text-indigo-400">
                  {review.categoryScores?.maintainability || 100}%
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0e1422] border border-[#1f2b46]">
                <div className="text-[10px] text-slate-400">Performance</div>
                <div className="text-base font-bold text-amber-400">
                  {review.categoryScores?.performance || 100}%
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0e1422] border border-[#1f2b46]">
                <div className="text-[10px] text-slate-400">Code Style / AST</div>
                <div className="text-base font-bold text-purple-400">
                  {review.categoryScores?.codeStyle || 100}%
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0e1422] border border-[#1f2b46]">
                <div className="text-[10px] text-slate-400">Total Findings</div>
                <div className="text-base font-bold text-slate-100">
                  {review.totalIssues}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex items-center gap-2 border-b border-[#1f2b46] pb-2 text-xs font-mono">
        <button
          onClick={() => setActiveTab('findings')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
            activeTab === 'findings'
              ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Review Findings ({review.issues.length})
        </button>

        <button
          onClick={() => setActiveTab('ai_synthesis')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'ai_synthesis'
              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Structured AI Review Synthesis
        </button>

        <button
          onClick={() => setActiveTab('code')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'code'
              ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          Source Code Inspector
        </button>
      </div>

      {/* TAB 1: Review Findings */}
      {activeTab === 'findings' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="dev-card p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-slate-400 uppercase font-mono">
                Severity:
              </span>
              {['all', 'critical', 'high', 'medium', 'low', 'info'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                    severityFilter === sev
                      ? 'bg-sky-500 text-white font-bold'
                      : 'bg-[#0e1422] text-slate-400 hover:text-slate-200 border border-[#1f2b46]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter findings by rule, message..."
                  className="pl-8 pr-3 py-1.5 bg-[#0e1422] border border-[#1f2b46] rounded text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 w-56"
                />
              </div>
            </div>
          </div>

          {/* Issue Cards List */}
          {filteredIssues.length > 0 ? (
            <div className="space-y-3">
              {filteredIssues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          ) : (
            <div className="dev-card p-8 text-center text-slate-400 space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-200">
                No findings match the selected filters.
              </p>
              <p className="text-xs">Adjust severity filter or search parameters to inspect issues.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Structured AI Review Synthesis */}
      {activeTab === 'ai_synthesis' && (
        <div className="space-y-4">
          {/* Executive Summary Card */}
          <div className="dev-card p-5 space-y-2.5 border-l-4 border-l-indigo-500">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 font-mono flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Executive Engineering Summary
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed font-sans">
              {structuredAI.executive_summary ||
                'Automated multi-stage static analysis, AST linting, and LLM review completed successfully.'}
            </p>
          </div>

          {/* Risk & Security Interpretation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="dev-card p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Security Risk Interpretation
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {structuredAI.security_interpretation ||
                  'No high-risk injection, buffer overflow, or credential leaks detected.'}
              </p>
            </div>

            <div className="dev-card p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 font-mono flex items-center gap-1.5">
                <Cpu className="w-4 h-4" />
                Maintainability & Architecture Assessment
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {structuredAI.maintainability_assessment ||
                  'Module maintains clean bounds and adheres to single-responsibility conventions.'}
              </p>
            </div>
          </div>

          {/* Remediation Action Plan */}
          <div className="dev-card p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Recommended Remediation Plan
            </h4>
            {structuredAI.remediation_plan && structuredAI.remediation_plan.length > 0 ? (
              <ul className="space-y-2 text-xs text-slate-300 font-mono">
                {structuredAI.remediation_plan.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#0e1422] p-2 rounded border border-[#1f2b46]">
                    <span className="text-sky-400 font-bold">{idx + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400">All quality criteria satisfied.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Source Code Inspector */}
      {activeTab === 'code' && (
        <div className="dev-card overflow-hidden border border-[#1f2b46]">
          <div className="bg-[#0e1422] px-3 py-2 border-b border-[#1f2b46] flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300 font-bold">{review.filename}</span>
            <span className="text-slate-500">{review.code.split('\n').length} lines</span>
          </div>
          <CodeEditor
            value={review.code}
            onChange={() => {}}
            language={review.language}
            height="500px"
            readOnly={true}
          />
        </div>
      )}
    </div>
  );
}

export default ReviewResult;
