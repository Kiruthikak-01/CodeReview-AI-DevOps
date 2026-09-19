import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export function LoadingSpinner({ label = 'Analyzing source code...', className = '' }: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 gap-3 ${className}`}>
      <div className="relative">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
      </div>
      <p className="text-sm font-medium text-slate-300 animate-pulse">{label}</p>
    </div>
  );
}

export default LoadingSpinner;
