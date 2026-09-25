import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  FolderGit2,
  History,
  ShieldAlert,
  GitBranch,
  Boxes,
  Server,
  Activity,
  Award,
  Settings,
  User,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
}

export function Sidebar({}: SidebarProps) {
  const primaryNav = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Analysis Workspace', path: '/review/new', icon: Code2 },
    { label: 'Projects', path: '/projects', icon: FolderGit2 },
    { label: 'Review History', path: '/history', icon: History },
    { label: 'Quality Intelligence', path: '/quality', icon: Award },
    { label: 'Security Posture', path: '/security', icon: ShieldAlert },
    { label: 'CI/CD Pipelines', path: '/pipelines', icon: GitBranch },
    { label: 'Build Artifacts', path: '/artifacts', icon: Boxes },
    { label: 'Deployments', path: '/deployments', icon: Server },
    { label: 'Observability', path: '/observability', icon: Activity },
  ];

  const bottomNav = [
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Account', path: '/account', icon: User },
  ];

  return (
    <aside className="w-64 border-r border-[#1f2b46] bg-[#0b0f17] flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)] p-3 select-none">
      <div className="space-y-4">
        {/* Header / Brand */}
        <div className="px-3 pt-1 pb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-100 tracking-tight flex items-center gap-1.5">
                CodeReview AI
              </div>
              <p className="text-[10px] text-sky-400 font-mono tracking-wider uppercase font-semibold">
                DevSecOps Platform
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 block mb-1">
            Engineering Platform
          </span>
          <nav className="space-y-0.5">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-[#182238] text-sky-400 border border-sky-500/30 shadow-xs'
                        : 'text-slate-300 hover:text-white hover:bg-[#131b2e]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-slate-200" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Live DevSecOps Health Mini-Card */}
        <div className="mx-1 p-2.5 rounded-lg bg-[#131b2e] border border-[#1f2b46] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-slate-300 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-400" />
              Runtime Toolchain
            </span>
            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              HEALTHY
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-slate-400">
            <div className="bg-[#0e1422] p-1 rounded border border-[#1f2b46]/60">
              <div className="text-[9px] text-slate-400">Static AST</div>
              <div className="text-slate-200 font-bold">Ruff / ESLint</div>
            </div>
            <div className="bg-[#0e1422] p-1 rounded border border-[#1f2b46]/60">
              <div className="text-[9px] text-slate-400">Security</div>
              <div className="text-slate-200 font-bold">Semgrep / Trivy</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="space-y-1 pt-3 border-t border-[#1f2b46]">
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#182238] text-sky-400 border border-sky-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-[#131b2e]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0 text-slate-400" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}

export default Sidebar;
