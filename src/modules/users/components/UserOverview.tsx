import {
  ClockFading,
  Lock,
  SquareUser,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { AdminUserStatistics } from "../types/user.types";

type Metric = {
  label: string;
  value: string;
  note: string;
  tone: string;
  icon: LucideIcon;
  iconTone: string;
};

export function UserOverview({
  statistics,
  loading,
  error,
  onRetry,
}: {
  statistics: AdminUserStatistics | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  const cards: Metric[] = [
    {
      label: "Người dùng",
      value: statistics?.totalUsers.toLocaleString("vi-VN") ?? "—",
      note: "Tài khoản trên hệ thống",
      tone: "from-cyan-500/10",
      icon: Users,
      iconTone: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    },
    {
      label: "Hoạt động",
      value: statistics?.activeUsers.toLocaleString("vi-VN") ?? "—",
      note: "Tài khoản đang hoạt động",
      tone: "from-emerald-500/10",
      icon: ClockFading,
      iconTone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Hội viên VIP",
      value: statistics?.vipMembers.toLocaleString("vi-VN") ?? "—",
      note: "Hội viên đăng ký gói VIP",
      tone: "from-violet-500/10",
      icon: SquareUser,
      iconTone: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    },
    {
      label: "Đã khóa",
      value: statistics?.bannedUsers.toLocaleString("vi-VN") ?? "—",
      note: "Tài khoản đang bị khóa",
      tone: "from-rose-500/10",
      icon: Lock,
      iconTone: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    },
  ];
  return (
    <section aria-label="Tổng quan tài khoản" className="space-y-3">
      {error && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
          {error}{" "}
          <button
            type="button"
            onClick={onRetry}
            className="font-semibold underline underline-offset-2"
          >
            Thử tải lại
          </button>
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <article
            key={card.label}
            style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
            className={`${loading ? "" : "cms-data-enter"} relative isolate flex min-w-0 items-start justify-between gap-3 overflow-hidden rounded-2xl border border-[var(--cms-border)] bg-gradient-to-br ${card.tone} to-transparent bg-[var(--cms-surface)] p-4 shadow-sm before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{card.label}</p>
              <strong className="mt-1 block text-xl font-bold tabular-nums text-slate-950 dark:text-white">
                {loading ? "…" : card.value}
              </strong>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.note}</p>
            </div>
            <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${card.iconTone}`}>
              <card.icon size={20} aria-hidden="true" />
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
