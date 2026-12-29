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
  iconTone: string;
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
      note: "Tổng người dùng trong hệ thống",
      tone: "from-cyan-500/10",
      icon: Users,
      iconTone: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    },
    {
      label: "Hoạt động",
      value: users
        .filter((user) => user.accountStatus === "ACTIVE")
        .length.toLocaleString("vi-VN"),
      note: `Trong ${users.length} tài khoản đang hiển thị`,
      tone: "from-emerald-500/10",
      icon: ClockFading,
      iconTone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Hội viên VIP",
      value: users.filter((user) => user.isVip).length.toLocaleString("vi-VN"),
      note: `Trong ${users.length} tài khoản đang hiển thị`,
      tone: "from-violet-500/10",
      icon: SquareUser,
      iconTone: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    },
    {
      label: "Đã khóa",
      value: users
        .filter((user) => user.isBanned)
        .length.toLocaleString("vi-VN"),
      note: `Trong ${users.length} tài khoản đang hiển thị`,
      tone: "from-rose-500/10",
      icon: Lock,
      iconTone: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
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
          className={`${loading ? '' : 'cms-data-enter'} relative isolate flex min-h-36 min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--cms-border)] bg-gradient-to-br ${card.tone} to-transparent bg-[var(--cms-surface)] p-4 shadow-sm before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl sm:p-5`}
        >
          <div className="flex items-center gap-2"><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${card.iconTone}`}><card.icon size={20} aria-hidden="true" /></span><span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{card.label}</span></div>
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
