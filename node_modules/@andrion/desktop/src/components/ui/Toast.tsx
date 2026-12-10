import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useToast } from '../../hooks/useToast';

interface ToastProps {
  id: string;
  title?: string;
  description?: string;
  variant?: 'default' | 'success' | 'destructive' | 'warning';
  action?: React.ReactNode;
}

export function Toast({ id, title, description, variant = 'default', action }: ToastProps) {
  const { dismiss } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => dismiss(id), 5000);
    return () => clearTimeout(timer);
  }, [id, dismiss]);

  const icons = {
    default: Info,
    success: CheckCircle,
    destructive: AlertCircle,
    warning: AlertTriangle,
  };

  const Icon = icons[variant];

  const variants = {
    default: 'border-l-4 border-primary',
    success: 'border-l-4 border-green-500',
    destructive: 'border-l-4 border-destructive',
    warning: 'border-l-4 border-yellow-500',
  };

  return (
    <div
      className={cn(
        'relative flex w-full items-start gap-3 rounded-lg border bg-card p-4 shadow-lg animate-slide-up',
        variants[variant]
      )}
      role="alert"
    >
      <div className="flex-shrink-0 mt-0.5">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        {title && <h4 className="text-sm font-medium text-foreground">{title}</h4>}
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
        {action && <div className="mt-3">{action}</div>}
      </div>
      <button
        onClick={() => dismiss(id)}
        className="flex-shrink-0 rounded-md p-1 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}