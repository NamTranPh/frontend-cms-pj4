import { AlertCircle, CheckCircle2, Eye, Film } from "lucide-react";
import type { MovieItem } from "../types/movie.types";

interface MovieStatisticsCardsProps {
  movies: MovieItem[];
  totalItems: number;
  loading?: boolean;
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value);

export function MovieStatisticsCards({
  movies,
  totalItems,
  loading = false,
}: MovieStatisticsCardsProps) {
  if (loading) {
    return (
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
    );
  }

  const readyCount = movies.filter((movie) => movie.status === "READY").length;
  const processingCount = movies.filter(
    (movie) => movie.status === "PROCESSING" || movie.status === "FAILED",
  ).length;
  const failedCount = movies.filter(
    (movie) => movie.status === "FAILED",
  ).length;
  const totalViews = movies.reduce(
    (sum, movie) => sum + (movie.viewCount ?? 0),
    0,
  );

  const cards = [
    {
      label: "Phim phù hợp bộ lọc",
      value: formatNumber(totalItems),
      note: "Tổng kết quả từ API",
      icon: Film,
      tone: "cyan",
    },
    {
      label: "Phim đã xuất bản",
      value: formatNumber(readyCount),
      note: `Trong ${formatNumber(movies.length)} phim đang hiển thị`,
      icon: CheckCircle2,
      tone: "emerald",
    },
    {
      label: "Phim đang xử lý / lỗi",
      value: formatNumber(processingCount),
      note: failedCount
        ? `${formatNumber(failedCount)} phim cần xử lý lại`
        : "Không có phim lỗi trên trang",
      icon: AlertCircle,
      tone: failedCount ? "rose" : "amber",
    },
    {
      label: "Lượt xem",
      value: formatNumber(totalViews),
      note: `Tổng từ ${formatNumber(movies.length)} phim đang hiển thị`,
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
    rose: "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300",
    blue: "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-300",
  };
  const overlays = {
    cyan: "from-cyan-500/12",
    emerald: "from-emerald-500/12",
    amber: "from-amber-500/12",
    rose: "from-rose-500/12",
    blue: "from-blue-500/12",
  };

  return (
    <section
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Thống kê phim"
    >
      {cards.map(({ label, value, note, icon: Icon, tone }, index) => (
        <article
          key={label}
          style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
          className={`cms-data-enter relative isolate min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br ${overlays[tone]} via-transparent to-transparent bg-white p-4 shadow-sm before:pointer-events-none before:absolute before:-right-8 before:-top-12 before:-z-10 before:size-36 before:rounded-full before:bg-white/5 before:blur-2xl dark:border-[#1e293b] dark:bg-[#131c2e] sm:p-5`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${tones[tone]}`}
            >
              <Icon size={17} aria-hidden="true" />
            </span>
            <p className="truncate text-sm font-medium text-slate-600 dark:text-slate-300">
              {label}
            </p>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {note}
          </p>
        </article>
      ))}
    </section>
  );
}
