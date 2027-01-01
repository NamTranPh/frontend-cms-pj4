import { AlertCircle, CheckCircle2, Eye, Film } from "lucide-react";
import type { AdminMovieStatistics } from "../types/movie.types";

interface MovieStatisticsCardsProps {
  statistics: AdminMovieStatistics | null;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value);

export function MovieStatisticsCards({
  statistics,
  loading = false,
  error = "",
  onRetry,
}: MovieStatisticsCardsProps) {
  const cards = [
    {
      label: "Tổng phim",
      value: statistics ? formatNumber(statistics.totalMovies) : "—",
      note: "Phim trên hệ thống",
      icon: Film,
      tone: "cyan",
    },
    {
      label: "Phim công khai",
      value: statistics ? formatNumber(statistics.publishedMovies) : "—",
      note: "Sẵn sàng và đang hiển thị công khai",
      icon: CheckCircle2,
      tone: "emerald",
    },
    {
      label: "Đang xử lý / lỗi",
      value: statistics
        ? formatNumber(statistics.processingOrFailedMovies)
        : "—",
      note: "Tổng trong toàn bộ kho phim",
      icon: AlertCircle,
      tone: "amber",
    },
    {
      label: "Lượt xem",
      value: statistics ? formatNumber(statistics.totalViews) : "—",
      note: "Tổng lượt xem",
      icon: Eye,
      tone: "blue",
    },
  ] as const;

  const tones = {
    cyan: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20 dark:text-cyan-300",
    emerald:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300",
    amber:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300",
    blue: "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-300",
  };
  const overlays = {
    cyan: "from-cyan-500/12",
    emerald: "from-emerald-500/12",
    amber: "from-amber-500/12",
    blue: "from-blue-500/12",
  };

  return (
    <section aria-label="Thống kê phim" className="space-y-3">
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
      {loading ? (
        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Đang tải thống kê phim"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-[#1e293b] dark:bg-[#131c2e]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, note, icon: Icon, tone }, index) => (
            <article
              key={label}
              style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
              className={`cms-data-enter relative isolate flex min-w-0 items-start justify-between gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br ${overlays[tone]} via-transparent to-transparent bg-white p-4 shadow-sm before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl dark:border-[#1e293b] dark:bg-[#131c2e]`}
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{note}</p>
              </div>
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${tones[tone]}`}>
                <Icon size={18} aria-hidden="true" />
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
