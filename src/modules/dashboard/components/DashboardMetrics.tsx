import { AlertTriangle, BarChart3, Eye, Film, Users, Wallet, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../config/routes.config';
import type { AdminDashboardResult } from '../types/dashboard.types';

const count = new Intl.NumberFormat('vi-VN');
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

export function DashboardMetrics({ data, loading }: { data: AdminDashboardResult | null; loading: boolean }) {
  const metrics: { label: string; value: string; icon: LucideIcon; tone: string; href?: string }[] = data ? [
    { label: 'Người dùng', value: count.format(data.users), icon: Users, tone: 'text-sky-600 dark:text-sky-300' },
    { label: 'Tổng số phim', value: count.format(data.movies), icon: Film, tone: 'text-blue-700 dark:text-blue-300' },
    { label: 'Tập phim', value: count.format(data.episodes), icon: BarChart3, tone: 'text-violet-700 dark:text-violet-300' },
    { label: 'Lượt xem hợp lệ', value: count.format(data.qualifiedViews), icon: Eye, tone: 'text-indigo-700 dark:text-indigo-300' },
    { label: 'Báo cáo chờ', value: count.format(data.pendingReports), icon: AlertTriangle, tone: 'text-pink-700 dark:text-pink-300', href: ROUTES.ADMIN.REPORTS },
    { label: 'Doanh thu thuần', value: money.format(data.netRevenue), icon: Wallet, tone: 'text-violet-700 dark:text-violet-300' },
  ] : [];

  return <section aria-label="Số liệu tổng quan">
    <h2 className="sr-only">Số liệu tổng quan</h2>
    {loading ? <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-[4.5rem] animate-pulse rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)]" />)}</div>
      : data ? <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">{metrics.map(({ label, value, icon: Icon, tone, href }) => {
        const content = <><div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300" title={label}>{label}</span><Icon size={16} className={`${tone} shrink-0`} aria-hidden="true" /></div><strong className="mt-1 block truncate text-xl font-bold tabular-nums text-slate-950 dark:text-white" title={value}>{value}</strong></>;
        const style = 'min-w-0 rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)] px-3.5 py-2.5 shadow-sm';
        return href ? <Link key={label} to={href} className={`${style} transition-colors hover:border-sky-300 hover:bg-sky-50/60 dark:hover:border-sky-800 dark:hover:bg-sky-950/20`}>{content}</Link> : <div key={label} className={style}>{content}</div>;
      })}</div> : <p className="rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-4 text-sm text-slate-500">Chưa có số liệu để hiển thị.</p>}
  </section>;
}
