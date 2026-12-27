import React from "react";
import {
  DollarSign,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import type { AdminPaymentStatistics } from "../types/payment.types";
import { formatCurrency } from "../../../utils/formatters";

interface PaymentStatisticsCardsProps {
  stats: AdminPaymentStatistics | null;
  loading?: boolean;
}

export const PaymentStatisticsCards: React.FC<PaymentStatisticsCardsProps> = ({
  stats,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800/40 animate-pulse border border-slate-200 dark:border-slate-800"
          />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    {
      title: "Tổng doanh thu",
      value: formatCurrency(stats.grossRevenue),
      subText: `${stats.completedOrders} đơn thanh toán thành công`,
      icon: TrendingUp,
      colorClass: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20",
      iconColor: "text-cyan-500",
      overlay: "from-cyan-500/12",
    },
    {
      title: "Tổng tiền hoàn trả",
      value: formatCurrency(stats.totalRefunded),
      subText: `${stats.refundedOrders} đơn đã hoàn tiền`,
      icon: DollarSign,
      colorClass: "text-rose-500 bg-rose-500/10 border-rose-500/20",
      iconColor: "text-rose-500",
      overlay: "from-rose-500/12",
    },
    {
      title: "Doanh thu thực thu",
      value: formatCurrency(stats.netRevenue),
      subText: "Sau khi trừ toàn bộ tiền hoàn",
      icon: DollarSign,
      colorClass: "text-orange-500 bg-orange-500/10 border-orange-500/20",
      iconColor: "text-orange-500",
      overlay: "from-orange-500/12",
    },
    {
      title: "Tỷ lệ thành công",
      value: `${stats.successRate.toFixed(1)}%`,
      subText: `Tổng ${stats.totalOrders} đơn phát sinh`,
      icon: CheckCircle2,
      colorClass: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
      iconColor: "text-emerald-500",
      overlay: "from-emerald-500/12",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <div
            key={idx}
            className={`relative isolate flex items-start justify-between overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br ${c.overlay} via-transparent to-transparent bg-white p-4 shadow-xs before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl dark:border-[#1e293b] dark:bg-[#131c2e]`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {c.title}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {c.value}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                {c.subText}
              </p>
            </div>
            <div className={`p-2.5 rounded-lg border ${c.colorClass}`}>
              <Icon className={`w-5 h-5 ${c.iconColor}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
