import { Severity } from '../types/review';
import { getSeverityBadgeColor } from '../utils/helpers';
import { ShieldAlert, AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface SeverityBadgeProps {
  severity: Severity;
  showIcon?: boolean;
  className?: string;
}

export function SeverityBadge({ severity, showIcon = true, className = '' }: SeverityBadgeProps) {
  const colors = getSeverityBadgeColor(severity);

  const getIcon = () => {
    switch (severity) {
      case 'critical':
        return <ShieldAlert className="w-3.5 h-3.5 text-red-400" />;
      case 'high':
        return <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />;
      case 'medium':
        return <AlertCircle className="w-3.5 h-3.5 text-yellow-400" />;
      case 'low':
      case 'info':
      default:
        return <Info className="w-3.5 h-3.5 text-blue-400" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${colors.bg} ${colors.text} ${colors.border} ${className}`}
    >
      {showIcon && getIcon()}
      <span>{severity}</span>
    </span>
  );
}

export default SeverityBadge;
