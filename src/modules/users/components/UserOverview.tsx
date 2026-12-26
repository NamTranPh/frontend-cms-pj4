import {
  ClockFading,
  Lock,
  SquareUser,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { AdminUser } from "../types/user.types";

type Metric = {
  label: string;
  value: string;
  note: string;
  tone: string;
  icon: LucideIcon;
};

export function UserOverview({
  users,
  totalItems,
  loading,
}: {
  users: AdminUser[];
  totalItems: number;
  loading: boolean;
}) {
  const cards: Metric[] = [
    {
      label: "Người dùng",
      value: totalItems.toLocaleString("vi-VN"),
      note: "Tổng tài khoản trong hệ thống",
      tone: "from-cyan-500/10",
      icon: Users,
    },
    {
      label: "Hoạt động",
      value: users
        .filter((user) => !user.isBanned)
        .length.toLocaleString("vi-VN"),
      note: `Trong ${users.length} tài khoản đang hiển thị`,
      tone: "from-emerald-500/10",
      icon: ClockFading,
    },
    {
      label: "Hội viên VIP",
      value: users.filter((user) => user.isVip).length.toLocaleString("vi-VN"),
      note: "Trong trang dữ liệu hiện tại",
      tone: "from-violet-500/10",
      icon: SquareUser,
    },
    {
      label: "Đã khóa",
      value: users
        .filter((user) => user.isBanned)
        .length.toLocaleString("vi-VN"),
      note: "Trong trang dữ liệu hiện tại",
      tone: "from-rose-500/10",
      icon: Lock,
    },
  ];
  return (
    <section
      aria-label="Tổng quan tài khoản"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card, index) => (
        <article
          key={card.label}
          style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
          className={`${loading ? '' : 'cms-data-enter'} flex min-h-30 flex-col rounded-2xl border border-[var(--cms-border)] bg-gradient-to-br ${card.tone} to-transparent bg-[var(--cms-surface)] p-4 shadow-sm transition-colors hover:border-cyan-400/40 sm:p-5`}
        >
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {card.label}
          </span>
          <strong className="mt-auto block pt-3 text-3xl font-bold tabular-nums text-slate-950 dark:text-white">
            {loading ? "…" : card.value}
          </strong>
          <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {card.note}
          </span>
        </article>
      ))}
    </section>
  );
}
