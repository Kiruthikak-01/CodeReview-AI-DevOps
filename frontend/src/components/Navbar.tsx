import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  GitBranch,
  Layers,
  CheckCircle2,
  Bell,
  LogOut,
  FolderGit2,
  Server,
  Activity,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [selectedProject, setSelectedProject] = useState('Default Workspace');
  const [selectedBranch, setSelectedBranch] = useState('main');
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    {
      id: 1,
      title: 'Pipeline #142 Succeeded',
      description: 'Zero-downtime deployment to AWS EC2 verified. Healthcheck HTTP 200.',
      time: '18m ago',
      type: 'success',
    },
    {
      id: 2,
      title: 'Trivy Scan Completed',
      description: 'Backend & Frontend images scanned. 0 Critical CVEs detected.',
      time: '24m ago',
      type: 'info',
    },
    {
      id: 3,
      title: 'SonarQube Quality Gate',
      description: 'Branch main quality gate PASSED. Test coverage: 88.5%.',
      time: '45m ago',
      type: 'success',
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-14 border-b border-[#1f2b46] bg-[#0e1422] px-4 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Left: Project, Branch, and Environment Controls */}
      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
        {/* Project Selector */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#131b2e] border border-[#1f2b46] text-xs font-medium text-slate-200">
          <FolderGit2 className="w-3.5 h-3.5 text-sky-400" />
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="bg-transparent border-none text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer p-0 pr-1"
          >
            <option value="Default Workspace" className="bg-[#131b2e] text-slate-200">
              Default Workspace
            </option>
            <option value="Core Platform API" className="bg-[#131b2e] text-slate-200">
              Core Platform API
            </option>
            <option value="Auth & Gatekeeper" className="bg-[#131b2e] text-slate-200">
              Auth & Gatekeeper
            </option>
          </select>
        </div>

        {/* Branch Selector */}
        <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#131b2e] border border-[#1f2b46] text-xs font-mono text-slate-300">
          <GitBranch className="w-3 h-3 text-indigo-400" />
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-transparent border-none text-xs font-mono text-slate-200 focus:outline-none cursor-pointer p-0"
          >
            <option value="main" className="bg-[#131b2e] text-slate-200">
              main
            </option>
            <option value="develop" className="bg-[#131b2e] text-slate-200">
              develop
            </option>
            <option value="feature/sec-analysis" className="bg-[#131b2e] text-slate-200">
              feature/sec-analysis
            </option>
          </select>
        </div>

        {/* Target Environment Badge */}
        <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#131b2e] border border-[#1f2b46] text-xs font-mono text-slate-300">
          <Server className="w-3 h-3 text-emerald-400" />
          <span className="text-[11px] text-slate-300 font-medium">Production</span>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/20">
            AWS EC2
          </span>
        </div>

        {/* Live Pipeline Status Pill */}
        <button
          onClick={() => navigate('/pipelines')}
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-all text-xs font-mono cursor-pointer"
          title="View CI/CD Pipeline Executions"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-[11px]">Pipeline #142</span>
          <span className="text-[10px] text-emerald-300 uppercase font-bold">PASSED</span>
        </button>
      </div>

      {/* Right: Actions, Notifications, and Profile */}
      <div className="flex items-center gap-2.5">
        {/* Observability Quick Jump */}
        <button
          onClick={() => navigate('/observability')}
          className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#131b2e] border border-[#1f2b46] text-slate-300 hover:text-white hover:border-slate-500 text-xs transition-colors cursor-pointer"
          title="Runtime Observability & Prometheus Metrics"
        >
          <Activity className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-[11px]">Runtime Health</span>
        </button>

        {/* Notifications Icon & Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-md bg-[#131b2e] border border-[#1f2b46] text-slate-300 hover:text-white transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-sky-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-lg bg-[#131b2e] border border-[#1f2b46] shadow-xl p-3 z-50 space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-[#1f2b46]">
                <span className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  DevSecOps Telemetry Alerts
                </span>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2 rounded bg-[#0e1422] border border-[#1f2b46]/60 text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">{n.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{n.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Logout */}
        {user ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#131b2e] border border-[#1f2b46]">
              <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-sky-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold uppercase">
                {user.name.charAt(0)}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-200 leading-tight">{user.name}</p>
                <p className="text-[9px] text-slate-400 font-mono leading-tight">
                  {user.role || 'DevOps Engineer'}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-md border border-transparent hover:border-rose-900/50 transition-all cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="text-xs font-semibold text-sky-400 hover:text-white px-3 py-1.5 rounded-md bg-sky-500/10 border border-sky-500/30"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;
