import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileCode2, History, GitPullRequest, ShieldCheck } from 'lucide-react';

export function Sidebar() {
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'New Code Review', path: '/review/new', icon: FileCode2 },
    { label: 'Review History', path: '/history', icon: History },
  ];

  return (
    <aside className="w-64 border-r border-purple-200/50 bg-purple-50/60 flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-700/70 px-3">
            Main Navigation
          </span>
          <nav className="mt-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                        : 'text-slate-700 hover:text-purple-900 hover:bg-purple-100/70'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* DevOps CI/CD Status Panel */}
        <div className="p-3.5 rounded-xl bg-white/90 border border-purple-200/70 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
              <GitPullRequest className="w-3.5 h-3.5 text-purple-600" />
              DevOps CI Pipeline
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div className="space-y-1 text-[10px] text-slate-600 font-mono">
            <div className="flex justify-between">
              <span>SonarQube Gate:</span>
              <span className="text-emerald-600 font-bold">PASSED</span>
            </div>
            <div className="flex justify-between">
              <span>Semgrep Security:</span>
              <span className="text-emerald-600 font-bold">PASSED</span>
            </div>
            <div className="flex justify-between">
              <span>Trivy Scan:</span>
              <span className="text-emerald-600 font-bold">CLEAN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Information Footer */}
      <div className="p-3 rounded-xl bg-white/90 border border-purple-200/70 text-[11px] text-slate-600 space-y-1 shadow-xs">
        <div className="flex items-center gap-1.5 font-bold text-purple-900">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
          CodeReview AI Engine
        </div>
        <p className="text-[10px] leading-tight text-slate-500">
          Connected to FastAPI endpoints via <code className="text-purple-700 font-semibold">/api/*</code>.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
