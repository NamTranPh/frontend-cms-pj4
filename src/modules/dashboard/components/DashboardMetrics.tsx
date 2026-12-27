import {
  AlertTriangle,
  Eye,
  Film,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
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
      tone: "from-cyan-500/12 via-blue-500/5 to-transparent dark:from-cyan-400/12",
      icon: Film,
      iconTone: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    },
    {
      label: "Người dùng",
      value: data ? count.format(data.users) : "—",
      note: "Tổng tài khoản trong hệ thống",
      tone: "from-blue-500/12 via-indigo-500/5 to-transparent dark:from-blue-400/12",
      icon: Users,
      iconTone: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    },
    {
      label: "Lượt xem",
      value: data ? count.format(data.qualifiedViews) : "—",
      note: "Lượt xem hợp lệ trong kỳ đã chọn",
      tone: "from-violet-500/12 via-purple-500/5 to-transparent dark:from-violet-400/12",
      icon: Eye,
      iconTone: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    },
    {
      label: "Doanh thu",
      value: data ? money.format(data.netRevenue) : "—",
      note: "Thực thu trong kỳ đã chọn",
      tone: "from-emerald-500/12 via-teal-500/5 to-transparent dark:from-emerald-400/12",
      icon: Wallet,
      iconTone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Báo cáo chờ",
      value: data ? count.format(data.pendingReports) : "—",
      note: "Cần quản trị viên xử lý",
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
        ({ label, value, note, tone, icon: Icon, iconTone }, index) => {
          return <article key={label} style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }} className={`${loading ? '' : 'cms-data-enter'} relative isolate flex min-h-36 min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--cms-border)] bg-gradient-to-br ${tone} bg-[var(--cms-surface)] p-5 shadow-sm transition-[border-color,box-shadow] duration-200 before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl hover:border-cyan-400/50 hover:shadow-[0_12px_28px_rgba(15,23,42,0.16)] dark:hover:border-cyan-300/70 dark:hover:shadow-[0_12px_36px_rgba(0,240,255,0.18)]`}>
              <div className="flex items-center gap-2">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-lg ${iconTone}`}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {label}
                </span>              </div>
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
