import { CheckCircle2, CircleDashed, Clock3 } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import type { MovieItem } from "../types/movie.types";
import { statusLabel } from "../../../utils/statusLabels";

export function MoviePublicationPanel({
  movie,
  busy,
  onPublish,
  onPreview,
}: {
  movie: MovieItem;
  busy: boolean;
  onPublish?: () => void;
  onPreview?: () => void;
}) {
  const ready = movie.status === "READY";
  const processing = movie.status === "PROCESSING";
  return (
    <section
      aria-label="Tiến độ phát hành"
      className="rounded-2xl border border-cyan-500/25 bg-sky-50 p-4 text-slate-700 dark:bg-[#111b30] dark:text-slate-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Tiến độ phát hành
          </h2>
          <p className="mt-1 text-sm">
            Trạng thái:{" "}
            <strong className="text-sky-700 dark:text-cyan-300">
              {statusLabel(movie.status)}
            </strong>
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Đối tượng:{" "}
            {movie.visibility === "PRIVATE"
              ? "Riêng tư"
              : movie.isPremium
                ? "Chỉ hội viên"
                : "Công khai"}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {processing
              ? "Video đang được xử lý. Kiểm tra lại danh sách phim sau ít phút."
              : movie.movieType === "SERIES"
                ? "Phim bộ cần ít nhất một tập sẵn sàng phát trước khi phát hành."
                : "Phim lẻ cần tải video trước khi phát hành."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onPreview && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onPreview}
            >
              Xem trước video
            </Button>
          )}
          {onPublish && !ready && !processing && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={onPublish}
            >
              {busy ? "Đang gửi..." : "Phát hành phim"}
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-1 dark:bg-white/5">
          <CheckCircle2 size={13} /> Đã lưu thông tin
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-1 dark:bg-white/5">
          {ready ? (
            <CheckCircle2 size={13} />
          ) : processing ? (
            <Clock3 size={13} />
          ) : (
            <CircleDashed size={13} />
          )}{" "}
          {ready
            ? "Sẵn sàng phát"
            : processing
              ? "Đang xử lý video"
              : "Chờ video sẵn sàng"}
        </span>
      </div>
    </section>
  );
}
