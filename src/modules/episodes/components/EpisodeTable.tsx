import React from "react";
import {
  Play,
  UploadCloud,
  Pencil,
  Trash2,
  Video,
  Clock,
  Calendar,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { Table } from "../../../components/ui/Table";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Tooltip } from "../../../components/ui/Tooltip";
import type { Episode } from "../types/episode.types";
import type { ChunkedUploadProgress } from "../../upload/hooks/useChunkedUpload";
import {
  formatVideoDuration,
  getBrowserImageUrl,
} from "../../../utils/videoMetadata";
import { formatDateDdMmYyyy } from "../../../utils/dateFormat";

export interface EpisodeInlineUpload {
  episodeId: string;
  fileName: string;
  state: ChunkedUploadProgress;
  onCancel: () => void;
  onRetry: () => void;
  onDismiss: () => void;
  canRetry: boolean;
}

export interface EpisodeTableProps {
  episodes: Episode[];
  isLoading: boolean;
  onUploadVideo: (episode: Episode) => void;
  onPreview: (episode: Episode) => void;
  onEdit: (episode: Episode) => void;
  onDelete: (episode: Episode) => void;
  onPublish: (episode: Episode) => void;
  inlineUpload?: EpisodeInlineUpload | null;
  mutationsDisabled?: boolean;
}

export const EpisodeTable: React.FC<EpisodeTableProps> = ({
  episodes,
  isLoading,
  onUploadVideo,
  onPreview,
  onEdit,
  onDelete,
  onPublish,
  inlineUpload,
  mutationsDisabled = false,
}) => {
  if (isLoading) {
    return (
      <Table>
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase w-28">
              Thumbnail
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase w-16">
              Tập
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">
              Thông tin tập
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">
              Thời lượng
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">
              Trạng thái video
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">
              Tiến độ
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase text-right">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {Array.from({ length: 4 }).map((_, i) => (
            <tr key={i} className="animate-pulse">
              <td className="py-3 px-4">
                <Skeleton className="w-24 h-14 rounded-lg" />
              </td>
              <td className="py-3 px-4">
                <Skeleton className="w-8 h-5 rounded-full" />
              </td>
              <td className="py-3 px-4 space-y-1.5">
                <Skeleton className="w-40 h-4" />
                <Skeleton className="w-28 h-3" />
              </td>
              <td className="py-3 px-4">
                <Skeleton className="w-16 h-4" />
              </td>
              <td className="py-3 px-4">
                <Skeleton className="w-20 h-5 rounded-full" />
              </td>
              <td className="py-3 px-4">
                <Skeleton className="w-40 h-10 rounded-full" />
              </td>
              <td className="py-3 px-4 text-right">
                <Skeleton className="w-24 h-8 ml-auto rounded-lg" />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  }

  if (episodes.length === 0) {
    return (
      <div className="p-12 text-center bg-white dark:bg-[#131c2e] rounded-2xl border border-slate-200 dark:border-slate-800">
        <Video
          size={36}
          className="text-slate-300 dark:text-slate-600 mx-auto mb-2"
        />
        <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
          Chưa có tập phim nào
        </h4>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          Bộ phim này chưa có tập nào được tạo. Hãy bấm nút "Thêm tập mới" để
          bắt đầu đăng các tập phim.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <thead>
        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
          <th className="py-3 px-4 text-left w-28">Thumbnail</th>
          <th className="py-3 px-4 text-center w-16">Tập</th>
          <th className="py-3 px-4 text-left">Thông tin tập</th>
          <th className="py-3 px-4 text-left">Thời lượng</th>
          <th className="py-3 px-4 text-left">Trạng thái video</th>
          <th className="py-3 px-4 text-left min-w-52">Tiến độ</th>
          <th className="py-3 px-4 text-right">Thao tác</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
        {episodes.map((ep) => {
          const isReady = ep.status === "READY";
          const isProcessing = ep.status === "PROCESSING";
          const isFailed = ep.status === "FAILED";
          const thumbnailUrl = ep.thumbnailUrl
            ? getBrowserImageUrl({ url: ep.thumbnailUrl })
            : null;
          const rowUploadBusy =
            inlineUpload?.episodeId === ep.id &&
            (inlineUpload.state.isUploading ||
              inlineUpload.state.isTranscoding);

          return (
            <React.Fragment key={ep.id}>
              <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                {/* Thumbnail 16:9 */}
                <td className="py-3 px-4">
                  <div className="w-24 h-14 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={ep.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Video size={18} className="text-slate-400" />
                    )}
                  </div>
                </td>

                {/* Số thứ tự tập */}
                <td className="py-3 px-4 text-center">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs bg-purple-500/15 text-purple-400 border border-purple-500/30">
                    {ep.episodeNumber}
                  </span>
                </td>

                {/* Thông tin tập */}
                <td className="py-3 px-4">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm block">
                      {ep.title}
                    </span>
                    {ep.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        {ep.description}
                      </p>
                    )}
                    {ep.airDate && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-0.5">
                        <Calendar size={11} /> Chiếu ngày:{" "}
                        {formatDateDdMmYyyy(ep.airDate)}
                      </div>
                    )}
                  </div>
                </td>

                {/* Thời lượng */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                    <Clock size={12} className="text-slate-400" />
                    <span>
                      {ep.duration != null
                        ? formatVideoDuration(ep.duration)
                        : "Chưa cập nhật"}
                    </span>
                  </div>
                </td>

                {/* Trạng thái Video */}
                <td className="py-3 px-4">
                  {isReady && (
                    <Badge variant="success" dot size="sm">
                      Sẵn sàng phát
                    </Badge>
                  )}
                  {isProcessing && (
                    <Badge
                      variant="warning"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <Loader2 size={11} className="animate-spin" /> Đang
                      transcode
                    </Badge>
                  )}
                  {isFailed && (
                    <Badge
                      variant="danger"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <AlertCircle size={11} /> Lỗi xử lý
                    </Badge>
                  )}
                  {!isReady && !isProcessing && !isFailed && (
                    <Badge variant="default" size="sm">
                      {statusMovieLabel(ep.status, "Chưa có video")}
                    </Badge>
                  )}
                </td>

                <td className="py-3 px-4">
                  {inlineUpload?.episodeId === ep.id ? (
                    <div
                      className="flex min-w-48 items-center gap-2.5"
                      aria-live="polite"
                    >
                      <div
                        className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full ${inlineUpload.state.error ? "text-rose-500" : "text-emerald-500"}`}
                        role="img"
                        aria-label={
                          inlineUpload.state.isTranscoding
                            ? "Đang xử lý video"
                            : inlineUpload.state.error
                              ? "Tải video thất bại"
                              : `Đã tải ${inlineUpload.state.progress}%`
                        }
                      >
                        <svg
                          viewBox="0 0 40 40"
                          className="absolute inset-0 h-full w-full -rotate-90"
                          aria-hidden="true"
                        >
                          <circle
                            cx="20"
                            cy="20"
                            r="16"
                            fill="none"
                            stroke="currentColor"
                            strokeOpacity="0.16"
                            strokeWidth="3"
                          />
                          {!inlineUpload.state.isTranscoding &&
                            !inlineUpload.state.error && (
                              <circle
                                cx="20"
                                cy="20"
                                r="16"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={`${Math.max(0, Math.min(100, inlineUpload.state.progress))} 100`}
                                pathLength="100"
                              />
                            )}
                          {inlineUpload.state.isTranscoding && (
                            <circle
                              cx="20"
                              cy="20"
                              r="16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeDasharray="24 76"
                              className="origin-center animate-spin motion-reduce:animate-none"
                            />
                          )}
                        </svg>
                        <span className="relative text-[10px] font-bold">
                          {inlineUpload.state.isTranscoding ? (
                            <Loader2
                              size={14}
                              className="animate-spin motion-reduce:animate-none"
                            />
                          ) : inlineUpload.state.error ? (
                            <AlertCircle size={14} />
                          ) : (
                            `${inlineUpload.state.progress}%`
                          )}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className="max-w-40 truncate text-[11px] font-medium text-slate-700 dark:text-slate-200"
                          title={inlineUpload.fileName}
                        >
                          {inlineUpload.fileName}
                        </p>
                        <p
                          className={`text-[10px] ${inlineUpload.state.error ? "text-rose-600 dark:text-rose-400" : "text-slate-500 dark:text-slate-400"}`}
                        >
                          {inlineUpload.state.error
                            ? "Tải lên thất bại"
                            : inlineUpload.state.isTranscoding
                              ? "Đang xử lý video"
                              : inlineUpload.state.isUploading
                                ? "Đang tải video"
                                : "Đã tải lên"}
                        </p>
                        <div className="mt-0.5 flex gap-2 text-[10px] font-semibold">
                          {inlineUpload.canRetry && (
                            <button
                              type="button"
                              onClick={inlineUpload.onRetry}
                              className="text-cyan-700 hover:underline dark:text-cyan-300"
                            >
                              Thử lại
                            </button>
                          )}
                          {!inlineUpload.state.isUploading &&
                            !inlineUpload.state.isTranscoding && (
                              <button
                                type="button"
                                onClick={inlineUpload.onDismiss}
                                aria-label="Đóng tiến trình tải"
                                className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                              >
                                <X size={12} />
                              </button>
                            )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400">—</span>
                  )}
                </td>

                {/* Cụm Thao tác */}
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {rowUploadBusy ? (
                      inlineUpload?.state.isUploading ? (
                        <Tooltip
                          content={`Hủy tải video tập ${ep.episodeNumber}`}
                        >
                          <Button
                            type="button"
                            variant="danger"
                            size="icon-sm"
                            onClick={inlineUpload.onCancel}
                            aria-label={`Hủy tải video tập ${ep.episodeNumber}`}
                          >
                            <X size={15} />
                          </Button>
                        </Tooltip>
                      ) : (
                        <Loader2
                          size={15}
                          className="mr-2 animate-spin text-emerald-500 motion-reduce:animate-none"
                          aria-label="Video đang xử lý"
                        />
                      )
                    ) : (
                      <>
                        {/* Xem trước HLS Player nếu đã READY */}
                        {(isReady || ep.rawFileKey) && (
                          <Tooltip content="Xem trước video tập này">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => onPreview(ep)}
                              className="text-cyan-500 hover:text-cyan-600"
                            >
                              <Play size={15} />
                            </Button>
                          </Tooltip>
                        )}

                        {/* Upload Video cho tập */}
                        <Tooltip content="Tải lên hoặc thay thế video cho tập này">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => onUploadVideo(ep)}
                            disabled={mutationsDisabled}
                            className="text-purple-500 hover:text-purple-600"
                          >
                            <UploadCloud size={15} />
                          </Button>
                        </Tooltip>

                        {/* Xuất bản */}
                        {(ep.status === "DRAFT" || ep.status === "FAILED") && (
                          <Tooltip
                            content={
                              ep.status === "FAILED"
                                ? "Xử lý lại video tập"
                                : "Xuất bản tập phim"
                            }
                          >
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => onPublish(ep)}
                              disabled={mutationsDisabled}
                              className="text-emerald-500 hover:text-emerald-600"
                            >
                              <CheckCircle2 size={15} />
                            </Button>
                          </Tooltip>
                        )}

                        {/* Sửa tập */}
                        <Tooltip content="Sửa thông tin tập">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => onEdit(ep)}
                            disabled={mutationsDisabled}
                          >
                            <Pencil size={15} />
                          </Button>
                        </Tooltip>

                        {/* Xóa tập */}
                        <Tooltip content="Xóa tập phim">
                          <Button
                            type="button"
                            variant="danger"
                            size="icon-sm"
                            onClick={() => onDelete(ep)}
                            disabled={mutationsDisabled}
                          >
                            <Trash2 size={15} />
                          </Button>
                        </Tooltip>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            </React.Fragment>
          );
        })}
      </tbody>
    </Table>
  );
};
import { statusMovieLabel } from "../../../utils/statusMovieLabels";
