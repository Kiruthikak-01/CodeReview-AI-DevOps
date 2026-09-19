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
} from 'lucide-react';

export function ReviewResult() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'issues' | 'code'>('issues');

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
    return <LoadingSpinner label="Running static analysis and generating AI report..." />;
  }

  if (!review) {
    return (
      <EmptyState
        title="Review Not Found"
        description="The requested review report could not be found or has been removed."
        actionLabel="Back to Dashboard"
        onAction={() => navigate('/dashboard')}
      />
    );
  }

  // Filter issues based on severity and search query
  const filteredIssues = review.issues.filter((iss) => {
    const matchesSeverity = severityFilter === 'all' || iss.severity === severityFilter;
    const matchesSearch =
      searchQuery.trim() === '' ||
      iss.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (iss.category && iss.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSeverity && matchesSearch;
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-100 font-mono tracking-tight">
                {review.filename}
              </h1>
              <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono text-xs border border-indigo-500/20 uppercase">
                {review.language}
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {formatDate(review.createdAt)}
              </span>
              <span>•</span>
              <span className="font-mono text-slate-500">ID: {review.id}</span>
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={<FileCode2 className="w-4 h-4" />}
          onClick={() => navigate('/review/new')}
        >
          Analyze Another File
        </Button>
      </div>

      {/* Quality Score Gauge Component */}
      <QualityScore score={review.score} categoryScores={review.categoryScores} />

      {/* Severity Breakdown Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Total Issues</span>
          <span className="text-base font-extrabold text-slate-100">{review.totalIssues}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/20 flex items-center justify-between">
          <SeverityBadge severity="critical" showIcon={false} />
          <span className="text-base font-extrabold text-red-400">{review.criticalIssues}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-orange-500/5 border border-orange-500/20 flex items-center justify-between">
          <SeverityBadge severity="high" showIcon={false} />
          <span className="text-base font-extrabold text-orange-400">{review.highIssues}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-yellow-500/5 border border-yellow-500/20 flex items-center justify-between">
          <SeverityBadge severity="medium" showIcon={false} />
          <span className="text-base font-extrabold text-yellow-400">{review.mediumIssues}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/20 flex items-center justify-between">
          <SeverityBadge severity="low" showIcon={false} />
          <span className="text-base font-extrabold text-blue-400">{review.lowIssues}</span>
        </div>
      </div>

      {/* View Switcher Tabs (Detected Issues vs Submitted Code) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('issues')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'issues'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Detected Issues ({review.totalIssues})
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'code'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              View Source Code
            </button>
          </div>
        </div>

        {/* Tab 1: Issues View */}
        {activeTab === 'issues' && (
          <div className="space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Severity Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {['all', 'critical', 'high', 'medium', 'low'].map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${
                      severityFilter === sev
                        ? 'bg-slate-700 text-slate-100 border-slate-600'
                        : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Issue List */}
            {filteredIssues.length > 0 ? (
              <div className="space-y-3">
                {filteredIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Matching Issues Found"
                description="No code vulnerabilities or smells match your current filter criteria."
                icon={<CheckCircle2 className="w-8 h-8 text-emerald-400" />}
              />
            )}
          </div>
        )}

        {/* Tab 2: Code View */}
        {activeTab === 'code' && (
          <div className="space-y-2">
            <CodeEditor
              code={review.code}
              onChange={() => {}}
              language={review.language}
              readOnly={true}
              height="500px"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default ReviewResult;
