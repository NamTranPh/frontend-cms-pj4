import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Eye,
  Film,
  MoreHorizontal,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "../../../config/routes.config";
import type { StatisticsResult } from "../types/dashboard.types";

const count = new Intl.NumberFormat("vi-VN");
const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

type Metric = {
  label: string;
  value: string;
  note: string;
  href?: string;
  tone: string;
  icon: LucideIcon;
  iconTone: string;
};

export function DashboardMetrics({
  data,
  loading,
}: {
  data: StatisticsResult | null;
  loading: boolean;
}) {
  const metrics: Metric[] = [
    {
      label: "Tổng phim",
      value: data ? count.format(data.movies) : "—",
      note: "Toàn bộ kho phim",
      href: ROUTES.ADMIN.MOVIES,
      tone: "from-cyan-500/12 via-blue-500/5 to-transparent dark:from-cyan-400/12",
      icon: Film,
      iconTone: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    },
    {
      label: "Người dùng",
      value: data ? count.format(data.users) : "—",
      note: "Tổng tài khoản trong hệ thống",
      href: ROUTES.ADMIN.USERS,
      tone: "from-blue-500/12 via-indigo-500/5 to-transparent dark:from-blue-400/12",
      icon: Users,
      iconTone: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    },
    {
      label: "Lượt xem",
      value: data ? count.format(data.qualifiedViews) : "—",
      note: "Lượt xem hợp lệ trong kỳ đã chọn",
      href: '#views',
      tone: "from-violet-500/12 via-purple-500/5 to-transparent dark:from-violet-400/12",
      icon: Eye,
      iconTone: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    },
    {
      label: "Doanh thu",
      value: data ? money.format(data.netRevenue) : "—",
      note: "Thực thu trong kỳ đã chọn",
      href: ROUTES.ADMIN.PAYMENTS,
      tone: "from-emerald-500/12 via-teal-500/5 to-transparent dark:from-emerald-400/12",
      icon: Wallet,
      iconTone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Báo cáo chờ",
      value: data ? count.format(data.pendingReports) : "—",
      note: "Cần quản trị viên xử lý",
      href: ROUTES.ADMIN.REPORTS,
      tone: "from-amber-500/12 via-orange-500/5 to-transparent dark:from-amber-400/12",
      icon: AlertTriangle,
      iconTone: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    },
  ];

  return (
    <section
      aria-label="Chỉ số tổng quan"
      className="pt-1 grid gap-3 sm:grid-cols-2 lg:pt-2 xl:grid-cols-5"
    >
      {metrics.map(
        ({ label, value, note, href, tone, icon: Icon, iconTone }, index) => {
          return <article key={label} style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }} className={`${loading ? '' : 'cms-data-enter'} flex min-h-36 min-w-0 flex-col rounded-2xl border border-[var(--cms-border)] bg-gradient-to-br ${tone} bg-[var(--cms-surface)] p-5 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-cyan-400/50 hover:shadow-lg`}>
              <div className="flex items-center gap-2">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-lg ${iconTone}`}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {label}
                </span>
                {href && <Link to={href} title={`Mở ${label.toLowerCase()}`} aria-label={`Mở trang ${label.toLowerCase()}`} className="ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/60 hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-cyan-300"><MoreHorizontal size={19} aria-hidden="true" /></Link>}
              </div>
              <strong
                className="mt-auto block truncate pt-5 text-3xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white"
                title={value}
              >
                {loading ? "…" : value}
              </strong>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                {note}
              </span>
          </article>;
        },
      )}
    </section>
  );
}
