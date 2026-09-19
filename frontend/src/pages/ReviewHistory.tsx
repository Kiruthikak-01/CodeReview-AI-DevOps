import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../services/reviewService';
import { Review } from '../types/review';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import SeverityBadge from '../components/SeverityBadge';
import { formatDate } from '../utils/helpers';
import { Search, Filter, Eye, History, Plus, FileCode2 } from 'lucide-react';

export function ReviewHistory() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');

  const navigate = useNavigate();

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await reviewService.getReviewHistory();
        setReviews(data);
      } catch (err) {
        console.error('Failed to load review history:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Retrieving historical review reports..." />;
  }

  const languages = Array.from(new Set(reviews.map((r) => r.language.toLowerCase())));

  const filteredReviews = reviews.filter((r) => {
    const matchesLang = languageFilter === 'all' || r.language.toLowerCase() === languageFilter;
    const matchesSearch =
      searchQuery.trim() === '' ||
      r.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesLang && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-400" />
            Review History & Audits
          </h1>
          <p className="text-xs text-slate-400">
            Audit past static analysis scans, inspect score trends, and open detailed review logs.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/review/new')}
        >
          New Code Review
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by file name or review ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold">Language:</span>
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none capitalize"
          >
            <option value="all">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reviews Grid / Cards */}
      {filteredReviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 uppercase">
                    {rev.language}
                  </span>
                  <span
                    className={`text-xs font-extrabold px-2.5 py-0.5 rounded border ${
                      rev.score >= 80
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : rev.score >= 60
                        ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}
                  >
                    Score: {rev.score}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100 font-mono truncate" title={rev.filename}>
                  {rev.filename}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-2">
                  {rev.summary || rev.description || 'No description provided.'}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 block">{formatDate(rev.createdAt)}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-300">{rev.totalIssues} Issues</span>
                    {rev.criticalIssues > 0 && <SeverityBadge severity="critical" showIcon={false} />}
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Eye className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/review/${rev.id}`)}
                >
                  View Report
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No Review History Found"
          description="Try broadening your filter criteria or submit a new code review."
          actionLabel="Submit New Code"
          onAction={() => navigate('/review/new')}
        />
      )}
    </div>
  );
}

export default ReviewHistory;
