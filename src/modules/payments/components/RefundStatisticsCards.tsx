import {
  CheckCircle2,
  Clock3,
  DollarSign,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { AdminRefundStatistics } from "../types/payment.types";
import { formatCurrency } from "../../../utils/formatters";

export function RefundStatisticsCards({
  statistics,
  loading = false,
}: {
  statistics: AdminRefundStatistics | null;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40"
          />
        ))}
      </div>
    );
  }

  if (!statistics) return null;

  const cards = [
    {
      label: "Tổng yêu cầu",
      value: statistics.totalRequests.toLocaleString("vi-VN"),
      hint: "Toàn bộ yêu cầu hoàn tiền",
      icon: RotateCcw,
      iconClass: "text-cyan-500",
      overlay: "from-cyan-500/12",
      iconWrap: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      label: "Tổng tiền đã hoàn",
      value: formatCurrency(statistics.totalRefundedAmount),
      hint: "Đã hoàn cho người dùng",
      icon: DollarSign,
      iconClass: "text-rose-500",
      overlay: "from-rose-500/12",
      iconWrap: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    },
    {
      label: "Đã hoàn tiền",
      value: statistics.completedRequests.toLocaleString("vi-VN"),
      hint: "Đã xác nhận hoàn tiền",
      icon: CheckCircle2,
      iconClass: "text-emerald-500",
      overlay: "from-emerald-500/12",
      iconWrap: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Chờ xử lý",
      value: statistics.pendingRequests.toLocaleString("vi-VN"),
      hint: "Đang chờ xử lý",
      icon: Clock3,
      iconClass: "text-amber-500",
      overlay: "from-amber-500/12",
      iconWrap: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      label: "Đã từ chối hoàn",
      value: statistics.rejectedRequests.toLocaleString("vi-VN"),
      hint: "Yêu cầu của người dùng",
      icon: XCircle,
      iconClass: "text-rose-500",
      overlay: "from-rose-500/12",
      iconWrap: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(
        ({ label, value, hint, icon: Icon, iconClass, overlay, iconWrap }) => (
          <article
            key={label}
            className={`relative isolate flex items-start justify-between overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br ${overlay} via-transparent to-transparent bg-white p-4 shadow-xs before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl dark:border-[#1e293b] dark:bg-[#131c2e]`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <h3 className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {value}
              </h3>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {hint}
              </p>
            </div>
            <div className={`shrink-0 rounded-lg border p-2.5 ${iconWrap}`}>
              <Icon aria-hidden="true" className={`size-5 ${iconClass}`} />
            </div>
          </article>
        ),
      )}
    </div>
  );
}
