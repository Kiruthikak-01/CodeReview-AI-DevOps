import { useAuth } from '../hooks/useAuth';
import { Shield, LogOut, User as UserIcon, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-purple-200/50 bg-white/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 transition-colors shadow-sm">
      {/* Brand & Tagline */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-purple-100 border border-purple-200 text-purple-600 shadow-sm">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <span className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            CodeReview AI
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <Activity className="w-3 h-3 animate-pulse text-emerald-600" />
              v1.0 Ready
            </span>
          </span>
          <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
            AI-powered code review for better, safer software.
          </p>
        </div>
      </div>

      {/* User Actions & Profile */}
      <div className="flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200/60 shadow-xs">
              <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold uppercase shadow-xs">
                {user.name.charAt(0)}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</p>
                <p className="text-[10px] text-purple-700 font-mono leading-tight">{user.role || 'Software Engineer'}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 transition-all cursor-pointer"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 bg-purple-100 px-3 py-1.5 rounded-lg border border-purple-200"
          >
            <UserIcon className="w-3.5 h-3.5" />
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;
