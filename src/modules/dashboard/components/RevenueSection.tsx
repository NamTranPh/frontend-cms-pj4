import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../config/routes.config';
import type { AdminPaymentStatistics } from '../../payments/types/payment.types';
import { DashboardSection, PendingAnalytics, SectionState } from './DashboardShared';

const number = new Intl.NumberFormat('vi-VN');
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const compactMoney = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 });
const barTones = ['bg-blue-600 dark:bg-sky-400', 'bg-violet-600 dark:bg-violet-400', 'bg-pink-600 dark:bg-pink-400', 'bg-indigo-600 dark:bg-indigo-400'];

export function RevenueSection({ stats, loading, error, onRetry }: {
  stats: AdminPaymentStatistics | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  return <DashboardSection title="Doanh thu" detail="Giao dịch trong khoảng ngày đã chọn" className="xl:col-span-7" action={<Link to={ROUTES.ADMIN.PAYMENTS} className="inline-flex min-h-11 items-center text-xs font-semibold text-blue-700 hover:underline dark:text-sky-300">Lịch sử giao dịch <ArrowUpRight size={14} /></Link>}>
    <SectionState loading={loading} error={error} onRetry={onRetry}>{stats ? <>
      <div className="grid grid-cols-3 gap-3 border-b border-[var(--cms-border)] pb-4">
        <Metric label="Doanh thu gộp" value={stats.grossRevenue} />
        <Metric label="Đã hoàn" value={stats.totalRefunded} refunded />
        <Metric label="Thực thu" value={stats.netRevenue} emphasized />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-300"><span><strong className="text-slate-900 dark:text-white">{number.format(stats.completedOrders)}</strong> đơn thành công</span><span><strong className="text-slate-900 dark:text-white">{number.format(stats.pendingOrders)}</strong> đang chờ</span><span><strong className="text-slate-900 dark:text-white">{stats.successRate.toLocaleString('vi-VN')}%</strong> tỷ lệ thành công</span></div>
      <div className="mt-5 border-t border-[var(--cms-border)] pt-4"><div className="mb-3 flex items-center justify-between gap-3"><p className="text-xs font-medium text-slate-700 dark:text-slate-300">Doanh thu theo gói</p><span className="text-[11px] text-slate-500 dark:text-slate-400">So sánh trong kỳ</span></div>
        {stats.revenueByPlan.length ? <div className="space-y-3" role="img" aria-label={`Doanh thu theo gói: ${stats.revenueByPlan.map((plan) => `${plan.planName} ${money.format(plan.revenue)}`).join(', ')}`}>
          {stats.revenueByPlan.slice(0, 4).map((plan, index) => { const maximum = Math.max(1, ...stats.revenueByPlan.map((item) => item.revenue)); const width = plan.revenue > 0 ? Math.max(2, (plan.revenue / maximum) * 100) : 0; return <div key={plan.planId} className="grid grid-cols-[minmax(5rem,1fr)_2fr_auto] items-center gap-3 text-xs"><span className="truncate text-slate-700 dark:text-slate-300">{plan.planName}</span><div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-full rounded-full ${barTones[index % barTones.length]}`} style={{ width: `${width}%` }} /></div><strong className="max-w-28 truncate text-right tabular-nums text-slate-900 dark:text-slate-100" title={money.format(plan.revenue)}>{compactMoney.format(plan.revenue)} ₫</strong></div>; })}
        </div> : <p className="text-xs text-slate-500 dark:text-slate-400">Chưa có doanh thu theo gói trong kỳ.</p>}
      </div>
      <div className="mt-4"><PendingAnalytics>Chưa có dữ liệu doanh thu theo ngày/tuần/tháng. Biểu đồ xu hướng sẽ hiển thị sau khi backend bổ sung time-series.</PendingAnalytics></div>
    </> : <p className="text-sm text-slate-500">Không có dữ liệu thống kê doanh thu.</p>}</SectionState>
  </DashboardSection>;
}

function Metric({ label, value, refunded = false, emphasized = false }: { label: string; value: number; refunded?: boolean; emphasized?: boolean }) {
  return <div className="min-w-0"><span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">{refunded && <ArrowDownRight size={13} className="text-pink-600 dark:text-pink-400" />}{label}</span><strong className={`mt-1 block truncate text-base font-semibold tabular-nums ${emphasized ? 'text-violet-800 dark:text-violet-300' : 'text-slate-900 dark:text-white'}`} title={money.format(value)}>{compactMoney.format(value)} ₫</strong></div>;
}
