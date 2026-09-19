import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../services/reviewService';
import { DashboardStats, Review } from '../types/review';
import StatCard from '../components/StatCard';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import SeverityBadge from '../components/SeverityBadge';
import { formatDate } from '../utils/helpers';
import {
  FileCode2,
  ShieldAlert,
  AlertTriangle,
  Award,
  Plus,
  History,
  ArrowRight,
  Eye,
  Sparkles,
} from 'lucide-react';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await reviewService.getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Developer Workspace
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Welcome to CodeReview AI
            </h1>
            <p className="text-sm text-slate-400 max-w-xl leading-relaxed">
              Analyze your code, detect security vulnerabilities, fix code smells, and track project quality across versions with AI-powered static analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="primary"
              size="md"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => navigate('/review/new')}
            >
              New Code Review
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon={<History className="w-4 h-4" />}
              onClick={() => navigate('/history')}
            >
              Review History
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Reviews"
          value={stats?.totalReviews || 0}
          subtitle="Analyzed submissions"
          icon={<FileCode2 className="w-5 h-5 text-indigo-400" />}
          color="indigo"
        />
        <StatCard
          title="Critical Issues"
          value={stats?.criticalIssues || 0}
          subtitle="High priority vulnerabilities"
          icon={<ShieldAlert className="w-5 h-5 text-red-400" />}
          color="red"
        />
        <StatCard
          title="High Severity Issues"
          value={stats?.highIssues || 0}
          subtitle="Requires attention"
          icon={<AlertTriangle className="w-5 h-5 text-orange-400" />}
          color="orange"
        />
        <StatCard
          title="Average Quality Score"
          value={`${stats?.avgQualityScore || 0}/100`}
          subtitle="Project quality metric"
          icon={<Award className="w-5 h-5 text-emerald-400" />}
          color="emerald"
        />
      </div>

      {/* Recent Reviews Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-100 tracking-tight">Recent Code Reviews</h3>
            <p className="text-xs text-slate-400">Latest automated analysis reports and vulnerability scores</p>
          </div>
          <button
            onClick={() => navigate('/history')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            View All History <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                  <th className="py-3.5 px-4">Review ID</th>
                  <th className="py-3.5 px-4">File Name</th>
                  <th className="py-3.5 px-4">Language</th>
                  <th className="py-3.5 px-4">Quality Score</th>
                  <th className="py-3.5 px-4">Issues Found</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {stats?.recentReviews && stats.recentReviews.length > 0 ? (
                  stats.recentReviews.map((rev: Review) => (
                    <tr key={rev.id} className="hover:bg-slate-800/30 transition-all">
                      <td className="py-3.5 px-4 font-mono text-slate-400">{rev.id}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-100">{rev.filename}</td>
                      <td className="py-3.5 px-4 capitalize">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px]">
                          {rev.language}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-extrabold px-2.5 py-1 rounded-md text-xs border ${
                            rev.score >= 80
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : rev.score >= 60
                              ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                              : 'bg-red-500/10 text-red-400 border-red-500/20'
                          }`}
                        >
                          {rev.score} / 100
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-200">{rev.totalIssues}</span>
                          {rev.criticalIssues > 0 && <SeverityBadge severity="critical" showIcon={false} />}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{formatDate(rev.createdAt)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Eye className="w-3.5 h-3.5" />}
                          onClick={() => navigate(`/review/${rev.id}`)}
                        >
                          View Report
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No code reviews submitted yet. Click "New Code Review" above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
