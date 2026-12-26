import type { StatisticsResult } from '../types/dashboard.types';
import { DashboardSection } from './DashboardShared';

const number = new Intl.NumberFormat('vi-VN');

export function ViewsSection({ data, loading }: { data: StatisticsResult | null; loading: boolean }) {
  return <DashboardSection title="Xu hướng lượt xem" detail="Lượt xem hợp lệ và phiên stream theo thời gian">
    {loading ? <div className="mb-4 h-9 w-32 animate-pulse rounded bg-slate-100 dark:bg-slate-800" /> : <div className="mb-4 flex items-end justify-between gap-3"><strong className="text-3xl font-bold tabular-nums tracking-tight text-blue-800 dark:text-sky-300">{number.format(data?.qualifiedViews || 0)}</strong><span className="text-right text-xs text-slate-500 dark:text-slate-400">Tổng trong kỳ lọc</span></div>}
    <div className="relative flex min-h-36 flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50/80 px-4 py-5 text-center dark:border-slate-700 dark:bg-slate-900/40"><svg viewBox="0 0 560 112" className="absolute inset-x-0 top-1 h-28 w-full opacity-20" aria-hidden="true" preserveAspectRatio="none"><path d="M0 91H560M0 58H560M0 25H560" stroke="currentColor" strokeDasharray="4 5" className="text-slate-400" /></svg><p className="relative mt-10 text-xs font-semibold text-slate-700 dark:text-slate-200">Biểu đồ lượt xem theo thời gian</p><p className="relative mt-1 text-[11px] text-slate-500 dark:text-slate-400">Đang chờ API phân bổ theo ngày / tuần / tháng</p></div>
    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400"><span className="rounded-lg border border-cyan-500/30 px-2 py-1">Lượt xem hợp lệ</span><span className="rounded-lg border border-[var(--cms-border)] px-2 py-1">Phiên stream: chờ API</span><span className="rounded-lg border border-[var(--cms-border)] px-2 py-1">Ngày / Tuần / Tháng: chờ API</span></div>
  </DashboardSection>;
}
