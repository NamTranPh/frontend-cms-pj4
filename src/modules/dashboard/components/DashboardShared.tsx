import type { ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

export function DashboardSection({ title, detail, action, children, className = '' }: {
  title: string;
  detail?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return <section className={`min-w-0 rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-4 sm:p-5 ${className}`}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>{detail && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p>}</div>{action}</div>
    {children}
  </section>;
}

export function SectionState({ loading, error, onRetry, children }: {
  loading: boolean;
  error: string;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (loading) return <div className="space-y-3" role="status" aria-label="Đang tải"><div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" /><div className="h-4 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" /></div>;
  if (error) return <div role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}<button type="button" onClick={onRetry} className="ml-2 inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-2"><RefreshCw size={13} /> Thử lại</button></div>;
  return <div className="cms-data-enter">{children}</div>;
}
