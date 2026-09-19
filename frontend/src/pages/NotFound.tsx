import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { ShieldAlert, Home } from 'lucide-react';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="p-4 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-400">
        <ShieldAlert className="w-12 h-12" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-100 tracking-tight">404 - Page Not Found</h1>
      <p className="text-sm text-slate-400 max-w-md">
        The route you are trying to access does not exist or has been relocated.
      </p>
      <Button
        variant="primary"
        icon={<Home className="w-4 h-4" />}
        onClick={() => navigate('/dashboard')}
      >
        Back to Dashboard
      </Button>
    </div>
  );
}

export default NotFound;
