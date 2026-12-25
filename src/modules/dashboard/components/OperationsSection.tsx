import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../config/routes.config';
import type { AdminDashboardResult } from '../types/dashboard.types';
import { DashboardSection, PendingAnalytics } from './DashboardShared';

const number = new Intl.NumberFormat('vi-VN');

export function OperationsSection({ data, loading }: { data: AdminDashboardResult | null; loading: boolean }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
    <DashboardSection title="Báo cáo chờ xử lý" detail="Cần quản trị viên xem xét"><div className="flex items-end justify-between gap-3"><div className="flex items-center gap-2"><AlertTriangle size={17} className="text-pink-700 dark:text-pink-300" /><strong className="text-2xl tabular-nums text-slate-900 dark:text-white">{loading ? '—' : number.format(data?.pendingReports || 0)}</strong></div><Link to={ROUTES.ADMIN.REPORTS} className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-pink-800 hover:underline dark:text-pink-300">Mở kiểm duyệt <ArrowUpRight size={14} /></Link></div></DashboardSection>
    <DashboardSection title="Phim nổi bật theo lượt xem"><PendingAnalytics>Chưa có API admin trả top phim theo khoảng thời gian.</PendingAnalytics></DashboardSection>
  </div>;
}
