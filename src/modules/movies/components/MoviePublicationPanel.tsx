import {
  AlertCircle,
  CheckCircle2,
  CircleDashed,
  Clock3,
  ShieldAlert,
} from "lucide-react";
import type { ReactNode } from "react";
import type { MovieItem, VideoStatus } from "../types/movie.types";
import { statusMovieLabel } from "../../../utils/statusMovieLabels";

const statusPresentation: Record<
  VideoStatus,
  { icon: ReactNode; className: string; description: string }
> = {
  DRAFT: {
    icon: <CircleDashed size={15} />,
    className:
      "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
    description: "Phim đang ở trạng thái bản nháp.",
  },
  PROCESSING: {
    icon: <Clock3 size={15} />,
    className:
      "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
    description: "Video của phim đang được xử lý.",
  },
  READY: {
    icon: <CheckCircle2 size={15} />,
    className:
      "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
    description: "Video của phim đã sẵn sàng phát.",
  },
  PUBLISHED: {
    icon: <CheckCircle2 size={15} />,
    className:
      "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
    description: "Phim đã được xuất bản.",
  },
  FAILED: {
    icon: <AlertCircle size={15} />,
    className:
      "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
    description: "Quá trình xử lý video thất bại.",
  },
  REJECTED: {
    icon: <AlertCircle size={15} />,
    className:
      "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
    description: "Phim bị từ chối phát hành.",
  },
  BANNED: {
    icon: <ShieldAlert size={15} />,
    className:
      "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
    description: "Phim đang bị chặn phát hành.",
  },
};

export function MoviePublicationPanel({ movie }: { movie: MovieItem }) {
  const presentation = statusPresentation[movie.status];

  return (
    <section
      aria-label="Trạng thái phim"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/25 bg-sky-50 p-4 text-slate-700 dark:bg-[#111b30] dark:text-slate-200"
    >
      <div>
        <h2 className="font-semibold text-slate-900 dark:text-white">
          Trạng thái phim
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {presentation.description}
          {movie.movieType === "SERIES" &&
            " Trạng thái từng tập hiển thị trong mục quản lý tập."}
        </p>
      </div>
      <span
        className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${presentation.className}`}
      >
        {presentation.icon}
        {statusMovieLabel(movie.status)}
      </span>
    </section>
  );
}
