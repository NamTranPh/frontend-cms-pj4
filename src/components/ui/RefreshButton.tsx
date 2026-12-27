import type { ButtonHTMLAttributes } from 'react';
import { RefreshCw } from 'lucide-react';

export interface RefreshButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export function RefreshButton({ loading = false, disabled, className = '', ...props }: RefreshButtonProps) {
  return (
    <button
      {...props}
      type="button"
      disabled={disabled || loading}
      aria-label={props['aria-label'] ?? 'Làm mới'}
      title={props.title ?? 'Làm mới'}
      className={`inline-flex size-11 sm:size-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:border-violet-500 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-violet-950/30 ${className}`}
    >
      <RefreshCw size={16} aria-hidden="true" className={loading ? 'animate-spin' : ''} />
    </button>
  );
}
