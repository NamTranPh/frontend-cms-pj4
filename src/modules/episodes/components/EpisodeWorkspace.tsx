import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useSearchParams } from "react-router-dom";
import {
  Film,
  Image as ImageIcon,
  Loader2,
  Plus,
  UploadCloud,
  X,
  Play,
} from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { Pagination } from "../../../components/ui/Pagination";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback";
import { adminEpisodeService } from "../services/adminEpisodeService";
import { EpisodeTable } from "./EpisodeTable";
import type { Episode, CreateEpisodeRequest } from "../types/episode.types";
import { useChunkedUpload } from "../../upload/hooks/useChunkedUpload";
import { VideoPreviewModal } from "../../preview/components/VideoPreviewModal";
import type { VideoPreviewTarget } from "../../preview/types/preview.types";
import { getErrorPresentation, getFriendlyErrorMessage } from "../../../api/errorMessages";
import { ImageCropModal } from "../../../components/ui/ImageCropModal";
import {
  getBrowserImageUrl,
  formatVideoDuration,
  readVideoMetadata,
} from "../../../utils/videoMetadata";
import { DatePicker } from "../../../components/ui/DatePicker";
import { LocalVideoPreviewModal } from "../../../components/ui/LocalVideoPreviewModal";
import { Tooltip } from "../../../components/ui/Tooltip";

type Props = {
  movieId: string;
  initialEpisodeId?: string | null;
  movieTitle: string;
  expectedEpisodes?: number;
  onPublishMovie?: () => void;
  publishingMovie?: boolean;
};

export function EpisodeWorkspace({
  movieId,
  initialEpisodeId,
  movieTitle,
  expectedEpisodes,
  onPublishMovie,
  publishingMovie = false,
}: Props) {
  const toast = useToast();
  const [, setDetailParams] = useSearchParams();
  const upload = useChunkedUpload();
  const savedEpisode = useRef<Episode | null>(null);
  const pendingFile = useRef<File | null>(null);
  const publishAfterUpload = useRef(false);
  const rowFileInput = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const durationReadRequestRef = useRef(0);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 15;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Episode | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [episodeNumber, setEpisodeNumber] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(0);
  const [selectedVideoDurationSeconds, setSelectedVideoDurationSeconds] =
    useState<number | null>(null);
  const [durationReadError, setDurationReadError] = useState("");
  const [isReadingDuration, setIsReadingDuration] = useState(false);
  const [airDate, setAirDate] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(
    null,
  );
  useEffect(() => {
    if (!thumbnailPreviewUrl?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(thumbnailPreviewUrl);
  }, [thumbnailPreviewUrl]);
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isPreparingRowUpload, setIsPreparingRowUpload] = useState(false);
  const [retryAvailable, setRetryAvailable] = useState(false);
  const [uploadTarget, setUploadTarget] = useState<Episode | null>(null);
  const [activeUploadEpisode, setActiveUploadEpisode] =
    useState<Episode | null>(null);
  const [activeUploadFileName, setActiveUploadFileName] = useState("");
  const [previewTarget, setPreviewTarget] = useState<VideoPreviewTarget | null>(
    null,
  );
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Episode | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError("");
      try {
        const result = await adminEpisodeService.getEpisodesByMovie(
          movieId,
          page,
          limit,
        );
        setEpisodes(result.items);
        setTotalItems(result.totalItems);
        setTotalPages(result.totalPages);
        if (page > 1 && result.items.length === 0 && result.totalItems > 0)
          setPage(page - 1);
      } catch (cause) {
        setError(getFriendlyErrorMessage(cause, "Không tải được danh sách tập."));
        setEpisodes([]);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [movieId, page],
  );

  useEffect(() => {
    void load();
  }, [load]);
  const hasProcessingEpisode = episodes.some(
    (episode) => episode.status === "PROCESSING",
  );
  useEffect(() => {
    if (!hasProcessingEpisode) return;
    let active = true;
    const timer = window.setInterval(async () => {
      try {
        const result = await adminEpisodeService.getEpisodesByMovie(
          movieId,
          page,
          limit,
        );
        if (!active) return;
        setEpisodes((current) =>
          current.some(
            (episode) =>
              result.items.find((item) => item.id === episode.id)?.status !==
              episode.status,
          )
            ? result.items
            : current,
        );
      } catch {
        /* Giữ dữ liệu hiện tại; lần làm mới kế tiếp sẽ thử lại. */
      }
    }, 7000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [hasProcessingEpisode, movieId, page]);
  useEffect(() => {
    setPage(1);
  }, [movieId]);
  useEffect(() => {
    if (!upload.isUploading && !upload.isTranscoding) return;
    const block = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", block);
    return () => window.removeEventListener("beforeunload", block);
  }, [upload.isUploading, upload.isTranscoding]);
  useEffect(() => {
    if (!localPreviewUrl) return;
    return () => URL.revokeObjectURL(localPreviewUrl);
  }, [localPreviewUrl]);

  const open = (episode?: Episode) => {
    if (
      upload.isUploading ||
      upload.isTranscoding ||
      retryAvailable ||
      saving ||
      isPreparingRowUpload
    ) {
      toast.warning(
        "Hãy hoàn tất hoặc đóng tiến trình tải video hiện tại trước khi sửa tập.",
      );
      return;
    }
    savedEpisode.current = null;
    pendingFile.current = null;
    setRetryAvailable(false);
    publishAfterUpload.current = false;
    upload.resetUpload();
    durationReadRequestRef.current += 1;
    setActiveUploadEpisode(null);
    setEditing(episode || null);
    setFormErrors({});
    setEpisodeNumber(episode?.episodeNumber ?? totalItems + 1);
    setTitle(
      episode?.title || `Tập ${episode?.episodeNumber ?? totalItems + 1}`,
    );
    setDescription(episode?.description || "");
    setDuration(episode?.duration ?? 0);
    setAirDate(episode?.airDate?.slice(0, 10) || "");
    setThumbnailUrl(episode?.thumbnailUrl || "");
    setThumbnailFile(null);
    setThumbnailPreviewUrl(
      episode?.thumbnailUrl
        ? getBrowserImageUrl({ url: episode.thumbnailUrl })
        : null,
    );
    setFile(null);
    setSelectedVideoDurationSeconds(null);
    setIsReadingDuration(false);
    setDurationReadError("");
    setFormOpen(true);
  };

  useEffect(() => {
    if (!initialEpisodeId) return;
    let cancelled = false;
    void adminEpisodeService.getEpisode(initialEpisodeId).then(episode => {
      if (!cancelled && episode.movieId === movieId) open(episode);
    }).catch(cause => {
      if (!cancelled) toast.error(getFriendlyErrorMessage(cause, "Không thể mở tập phim."));
    });
    return () => { cancelled = true; };
  }, [initialEpisodeId, movieId]);

  const clearEpisodeLink = () => {
    if (initialEpisodeId) setDetailParams(previous => {
      const next = new URLSearchParams(previous);
      next.delete("episodeId");
      return next;
    });
  };

  const selectFormVideo = (nextFile: File | null) => {
    if (!nextFile) {
      durationReadRequestRef.current += 1;
      setFile(null);
      setSelectedVideoDurationSeconds(null);
      setIsReadingDuration(false);
      setDuration(editing?.duration ?? 0);
      setDurationReadError("");
      return;
    }
    const requestId = ++durationReadRequestRef.current;
    setFile(nextFile);
    setDurationReadError("");
    setIsReadingDuration(true);
    void readVideoMetadata(nextFile)
      .then((metadata) => {
        if (durationReadRequestRef.current !== requestId) return;
        setDuration(metadata.durationSeconds);
        setSelectedVideoDurationSeconds(metadata.durationSeconds);
      })
      .catch((cause: unknown) => {
        if (durationReadRequestRef.current !== requestId) return;
        setSelectedVideoDurationSeconds(null);
        if (!editing) setDuration(0);
        setDurationReadError(
          cause instanceof Error
            ? cause.message
            : "Không đọc được thời lượng video.",
        );
      })
      .finally(() => {
        if (durationReadRequestRef.current === requestId)
          setIsReadingDuration(false);
      });
  };

  const performUpload = async (
    episode: Episode,
    video: File,
    publishAfter: boolean,
  ) => {
    savedEpisode.current = episode;
    pendingFile.current = video;
    publishAfterUpload.current = publishAfter;
    setActiveUploadEpisode(episode);
    setActiveUploadFileName(video.name);
    setRetryAvailable(false);
    const uploaded = await upload.startEpisodeUpload(
      video,
      movieId,
      episode.id,
    );
    if (!uploaded) {
      setRetryAvailable(true);
      return false;
    }
    pendingFile.current = null;
    setRetryAvailable(false);
    if (publishAfter) {
      try {
        const published = await adminEpisodeService.publishEpisode(
          movieId,
          episode.id,
        );
        setActiveUploadEpisode(published);
        toast.success(
          `Đã tải video tập ${episode.episodeNumber} và gửi xử lý.`,
        );
      } catch (cause) {
        toast.error(getFriendlyErrorMessage(cause, "Đã tải video nhưng chưa gửi xử lý. Có thể phát hành từ dòng tập."));
        await load(true);
        return null;
      }
    } else toast.success(`Đã tải video tập ${episode.episodeNumber}.`);
    savedEpisode.current = null;
    await load(true);
    return true;
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || episodeNumber < 1) return;
    setSaving(true);
    setFormErrors({});
    const payload: CreateEpisodeRequest = {
      episodeNumber,
      title: title.trim(),
      description: description.trim() || undefined,
      duration: duration > 0 ? duration : undefined,
      airDate: airDate || undefined,
      thumbnailUrl: thumbnailUrl || undefined,
    };
    try {
      if (thumbnailFile) {
        setThumbnailUploading(true);
        try {
          const result = await adminEpisodeService.uploadThumbnail(movieId, thumbnailFile);
          payload.thumbnailUrl = result.objectKey || result.url || result.previewUrl;
        } finally {
          setThumbnailUploading(false);
        }
      }
      const target = editing || savedEpisode.current;
      const result = target
        ? await adminEpisodeService.updateEpisode(movieId, target.id, payload)
        : await adminEpisodeService.createEpisode(movieId, payload);
      savedEpisode.current = result;
      const video = file || pendingFile.current;
      const shouldPublish = publishAfterUpload.current;
      setFormOpen(false);
      clearEpisodeLink();
      await load(true);
      if (video) {
        const uploaded = await performUpload(result, video, shouldPublish);
        if (uploaded === false) {
          toast.error(
            `Tải video tập ${result.episodeNumber} thất bại. Bản nháp đã được giữ để thử lại tại dòng tập.`,
          );
          return;
        }
        if (uploaded === null) return;
      } else if (shouldPublish) {
        try {
          const published = await adminEpisodeService.publishEpisode(
            movieId,
            result.id,
          );
          if (activeUploadEpisode?.id === published.id)
            setActiveUploadEpisode(published);
          toast.success(`Đã lưu tập ${episodeNumber} và gửi video xử lý.`);
        } catch (cause) {
          toast.error(getFriendlyErrorMessage(cause, "Đã lưu tập nhưng chưa gửi xử lý video. Có thể phát hành lại từ danh sách tập."));
          return;
        }
      } else toast.success(`Đã lưu tập ${episodeNumber}`);
      savedEpisode.current = null;
      pendingFile.current = null;
      setRetryAvailable(false);
      setFile(null);
      if (!video && shouldPublish) await load(true);
    } catch (cause) {
      const presentation = getErrorPresentation(cause);
      setFormErrors(presentation.fields);
      if (presentation.message) toast.error(presentation.message);
      else
        document
          .querySelector<HTMLElement>(
            `#episodes [name="${Object.keys(presentation.fields)[0]}"]`,
          )
          ?.focus();
    } finally {
      setSaving(false);
    }
  };

  const retry = async () => {
    if (!savedEpisode.current || !pendingFile.current) return;
    setSaving(true);
    try {
      await performUpload(
        savedEpisode.current,
        pendingFile.current,
        publishAfterUpload.current,
      );
    } finally {
      setSaving(false);
    }
  };

  const chooseRowVideo = (episode: Episode) => {
    if (
      upload.isUploading ||
      upload.isTranscoding ||
      retryAvailable ||
      saving ||
      isPreparingRowUpload
    ) {
      toast.warning(
        "Hãy hoàn tất hoặc đóng tiến trình tải video hiện tại trước khi tải tập khác.",
      );
      return;
    }
    setUploadTarget(episode);
    rowFileInput.current?.click();
  };

  const uploadSelectedRowVideo = async (video: File | null) => {
    const target = uploadTarget;
    if (!video || !target) return;
    setIsPreparingRowUpload(true);
    const extension = video.name.split(".").pop()?.toLowerCase();
    if (!extension || !["mp4", "mkv", "webm", "mov"].includes(extension)) {
      toast.error("Vui lòng chọn video MP4, MKV, WebM hoặc MOV.");
      setUploadTarget(null);
      setIsPreparingRowUpload(false);
      return;
    }
    try {
      let updated: Episode;
      try {
        const metadata = await readVideoMetadata(video);
        updated = await adminEpisodeService.updateEpisode(movieId, target.id, {
          duration: metadata.durationSeconds,
        });
      } catch (cause) {
        const reason =
          cause instanceof Error
            ? cause.message
            : "Không đọc được hoặc không lưu được thời lượng video.";
        toast.error(
          `Không thể cập nhật thời lượng nên chưa bắt đầu tải: ${reason}`,
        );
        return;
      }
      setEpisodes((current) =>
        current.map((episode) =>
          episode.id === updated.id ? updated : episode,
        ),
      );
      upload.resetUpload();
      publishAfterUpload.current = false;
      await performUpload(updated, video, false);
    } catch (cause) {
      toast.error(getFriendlyErrorMessage(cause, "Không tải được video tập."));
    } finally {
      setUploadTarget(null);
      setIsPreparingRowUpload(false);
    }
  };

  const dismissUpload = () => {
    if (upload.isUploading || upload.isTranscoding) return;
    savedEpisode.current = null;
    pendingFile.current = null;
    publishAfterUpload.current = false;
    setRetryAvailable(false);
    setActiveUploadEpisode(null);
    setActiveUploadFileName("");
    upload.resetUpload();
  };

  const uploadThumbnail = (image: File) => {
    if (!image.type.startsWith("image/")) {
      toast.error("Vui lòng chọn tệp ảnh.");
      return;
    }
    setThumbnailFile(image);
    setThumbnailPreviewUrl(URL.createObjectURL(image));
  };

  const handleThumbnailSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    if (!image.type.startsWith("image/")) {
      toast.warning("Vui lòng chọn tệp hình ảnh.");
      return;
    }
    if (image.size > 10 * 1024 * 1024) {
      toast.warning("Kích thước ảnh tối đa là 10 MB.");
      return;
    }
    setCropFile(image);
    setIsCropOpen(true);
  };

  const publish = async (episode: Episode) => {
    try {
      const published = await adminEpisodeService.publishEpisode(
        movieId,
        episode.id,
      );
      if (activeUploadEpisode?.id === published.id)
        setActiveUploadEpisode(published);
      toast.success(`Đã gửi yêu cầu xuất bản tập ${episode.episodeNumber}`);
      await load();
    } catch (cause) {
      toast.error(getFriendlyErrorMessage(cause, "Xuất bản tập thất bại."));
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await adminEpisodeService.deleteEpisode(movieId, deleteTarget.id);
      if (activeUploadEpisode?.id === deleteTarget.id) dismissUpload();
      setDeleteTarget(null);
      toast.success("Đã xóa tập phim.");
      await load();
    } catch (cause) {
      toast.error(getFriendlyErrorMessage(cause, "Xóa tập thất bại."));
    }
  };

  const visibleEpisodes =
    activeUploadEpisode &&
    !episodes.some((episode) => episode.id === activeUploadEpisode.id)
      ? [activeUploadEpisode, ...episodes]
      : episodes;
  const mutationsDisabled =
    upload.isUploading ||
    upload.isTranscoding ||
    retryAvailable ||
    saving ||
    isPreparingRowUpload;

  return (
    <section
      id="episodes"
      className="space-y-4 rounded-2xl border border-violet-500/25 bg-white dark:bg-[#111b30] p-5 text-slate-900 dark:text-slate-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Tập phim và video ({totalItems}
            {expectedEpisodes ? ` / ${expectedEpisodes}` : ""})
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => open()}
            disabled={mutationsDisabled}
          >
            <Plus size={14} /> Thêm tập
          </Button>
          {onPublishMovie && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={
                loading || saving || publishingMovie || totalItems === 0
              }
              onClick={onPublishMovie}
              title="Cần ít nhất một tập sẵn sàng phát"
            >
              {publishingMovie ? "Đang phát hành..." : "Phát hành phim bộ"}
            </Button>
          )}
          <RefreshButton
            onClick={() => void load()}
            disabled={mutationsDisabled}
          />
        </div>
      </div>
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-pink-500/30 bg-pink-500/10 p-3 text-sm text-pink-700 dark:text-pink-300"
        >
          {error}{" "}
          <button
            type="button"
            onClick={() => void load()}
            className="underline"
          >
            Thử lại
          </button>
        </div>
      )}
      {formOpen && (
        <form
          onSubmit={save}
          className="mx-auto max-w-5xl space-y-5 rounded-2xl border border-violet-500/30 bg-slate-50 p-4 dark:bg-[#0a1223] sm:p-6"
        >
          <div className="flex justify-between">
            <h3 className="font-semibold text-violet-700 dark:text-violet-300">
              {editing
                ? `Sửa tập ${editing.episodeNumber}`
                : "Thêm tập phim mới"}
            </h3>
            <button
              type="button"
              aria-label="Đóng form tập"
              disabled={upload.isUploading || upload.isTranscoding}
              onClick={() => { setFormOpen(false); clearEpisodeLink(); }}
            >
              <X size={17} />
            </button>
          </div>
          <div className="border-b border-slate-200 pb-2 text-sm font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200">Thông tin tập</div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs">
              Tập số
              <input
                name="episodeNumber"
                type="number"
                min="1"
                required
                value={episodeNumber}
                onChange={(e) => setEpisodeNumber(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]"
              />
              {formErrors.episodeNumber && (
                <span className="mt-1 block text-rose-500">
                  {formErrors.episodeNumber}
                </span>
              )}
            </label>
            <label className="text-xs sm:col-span-2">
              Tên tập
              <input
                name="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]"
              />
              {formErrors.title && (
                <span className="mt-1 block text-rose-500">
                  {formErrors.title}
                </span>
              )}
            </label>
            <label className="text-xs">
              Thời lượng video
              <input
                name="duration"
                type="text"
                min="0"
                disabled
                value={formatVideoDuration(duration)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 p-2 text-sm disabled:cursor-not-allowed dark:border-[#314264] dark:bg-slate-900/60"
              />
              <span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">
                {isReadingDuration
                  ? "Đang đọc thời lượng video..."
                  : "Lưu theo giây; tự lấy từ video đã chọn."}
              </span>
              {durationReadError && (
                <span
                  role="status"
                  className="mt-1 block text-[11px] text-amber-600 dark:text-amber-400"
                >
                  {durationReadError}
                </span>
              )}
              {formErrors.duration && (
                <span className="mt-1 block text-rose-500">
                  {formErrors.duration}
                </span>
              )}
            </label>
            <label className="text-xs">
              Ngày phát hành
              <DatePicker
                name="airDate"
                value={airDate}
                onChange={setAirDate}
                ariaLabel="Ngày phát hành"
              />
              {formErrors.airDate && (
                <span className="mt-1 block text-rose-500">
                  {formErrors.airDate}
                </span>
              )}
            </label>
          </div>
          <div className="border-b border-slate-200 pb-2 text-sm font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200">Hình ảnh &amp; video</div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Thumbnail tập phim (16:9)
            </label>
            <div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-[#314264] dark:bg-slate-800">
              <button
                type="button"
                onClick={() => thumbnailInputRef.current?.click()}
                disabled={thumbnailUploading || saving}
                aria-label={
                  thumbnailPreviewUrl
                    ? "Đổi thumbnail tập phim"
                    : "Chọn thumbnail tập phim"
                }
                className="absolute inset-0 grid h-full w-full place-items-center text-slate-500 transition-colors hover:bg-cyan-500/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-500 disabled:cursor-not-allowed"
              >
                {thumbnailPreviewUrl ? (
                  <img
                    src={thumbnailPreviewUrl}
                    alt={`Thumbnail tập ${episodeNumber}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex flex-col items-center gap-1 text-[11px]">
                    {thumbnailUploading ? (
                      <Loader2
                        size={20}
                        className="animate-spin text-cyan-500"
                      />
                    ) : (
                      <ImageIcon size={20} className="text-cyan-500" />
                    )}
                    Chọn / cắt ảnh
                  </span>
                )}
              </button>
              {thumbnailPreviewUrl && (
                <div className="absolute right-1.5 top-1.5 z-10 flex gap-1">
                  <Tooltip content="Đổi thumbnail">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon-sm"
                      onClick={() => thumbnailInputRef.current?.click()}
                      disabled={thumbnailUploading || saving}
                      aria-label="Đổi thumbnail"
                    >
                      <ImageIcon size={14} />
                    </Button>
                  </Tooltip>
                  <Tooltip content="Xóa thumbnail">
                    <Button
                      type="button"
                      variant="danger"
                      size="icon-sm"
                      onClick={() => {
                        setThumbnailUrl("");
                        setThumbnailFile(null);
                        setThumbnailPreviewUrl(null);
                      }}
                      disabled={saving || thumbnailUploading}
                      aria-label="Xóa thumbnail"
                    >
                      <X size={14} />
                    </Button>
                  </Tooltip>
                </div>
              )}
              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={thumbnailUploading || saving}
                onChange={handleThumbnailSelect}
                className="hidden"
              />
            </div>
            {thumbnailFile && <p className="text-xs text-cyan-700 dark:text-cyan-300">{thumbnailFile.name} · Chưa lưu, ảnh sẽ được tải lên khi bấm Lưu.</p>}
            {formErrors.thumbnailUrl && (
              <span className="block text-xs text-rose-500">
                {formErrors.thumbnailUrl}
              </span>
            )}
          </div>
          <label className="block text-xs">
            Mô tả
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-[#314264] dark:bg-[#111b30]"
            />
            {formErrors.description && (
              <span className="mt-1 block text-rose-500">
                {formErrors.description}
              </span>
            )}
          </label>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Video tập{" "}
              <span className="font-normal text-slate-400">
                (có thể chọn sau)
              </span>
            </label>
            {file ? (
              <div className="grid gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-2.5 sm:grid-cols-[88px_minmax(0,1fr)] sm:items-center">
                <button
                  type="button"
                  onClick={() => setLocalPreviewUrl(URL.createObjectURL(file))}
                  className="relative aspect-video overflow-hidden rounded-md bg-slate-200 dark:bg-slate-800"
                  aria-label="Xem trước video tập đã chọn"
                >
                  {thumbnailPreviewUrl && (
                    <img
                      src={thumbnailPreviewUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute inset-0 grid place-items-center bg-slate-950/25 text-white">
                    <Play size={19} fill="currentColor" />
                  </span>
                </button>
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Film size={16} className="shrink-0 text-cyan-500" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {(file.size / (1024 * 1024)).toFixed(1)} MB ·{" "}
                        {isReadingDuration
                          ? "Đang đọc thời lượng"
                          : formatVideoDuration(selectedVideoDurationSeconds)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <label className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300">
                      Đổi tệp
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,.mkv"
                        onChange={(event) => {
                          selectFormVideo(event.target.files?.[0] || null);
                          event.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => selectFormVideo(null)}
                      className="rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white/50 p-3 text-center transition-colors hover:border-cyan-500/60 dark:border-slate-700 dark:bg-slate-900/20">
                <UploadCloud size={18} className="text-slate-400" />
                <span className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Chọn tệp video tập
                </span>
                <span className="text-[10px] text-slate-400">
                  MP4, MKV, WebM · Thời lượng:{" "}
                  {editing ? formatVideoDuration(editing.duration) : "0:00"}
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mkv"
                  onChange={(e) => {
                    selectFormVideo(e.target.files?.[0] || null);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="submit"
              variant="secondary"
              disabled={
                saving ||
                thumbnailUploading ||
                isReadingDuration ||
                upload.isUploading ||
                upload.isTranscoding
              }
              onClick={() => {
                publishAfterUpload.current = false;
              }}
            >
              {saving ? "Đang lưu..." : "Lưu nháp"}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={
                saving ||
                thumbnailUploading ||
                isReadingDuration ||
                upload.isUploading ||
                upload.isTranscoding ||
                (!file &&
                  !editing?.rawFileKey &&
                  !editing?.masterPlaylistKey) ||
                (editing?.status === "PROCESSING" && !file)
              }
              onClick={() => {
                publishAfterUpload.current = true;
              }}
            >
              {saving ? "Đang lưu..." : "Lưu, tải video và phát hành tập"}
            </Button>
          </div>
        </form>
      )}
      <input
        ref={rowFileInput}
        type="file"
        accept="video/mp4,video/x-matroska,video/webm,video/quicktime,.mkv"
        className="hidden"
        aria-label="Chọn video tập"
        onChange={(event) => {
          const selected = event.target.files?.[0] || null;
          event.target.value = "";
          void uploadSelectedRowVideo(selected);
        }}
      />
      <EpisodeTable
        episodes={visibleEpisodes}
        isLoading={loading}
        onEdit={open}
        onDelete={setDeleteTarget}
        onPublish={(episode) => void publish(episode)}
        mutationsDisabled={mutationsDisabled}
        onUploadVideo={chooseRowVideo}
        onPreview={(episode) =>
          setPreviewTarget({
            contentId: episode.id,
            contentType: "episode",
            title: movieTitle,
            episodeNumber: episode.episodeNumber,
            movieId,
          })
        }
        inlineUpload={
          activeUploadEpisode
            ? {
                episodeId: activeUploadEpisode.id,
                fileName: activeUploadFileName,
                state: upload,
                canRetry: retryAvailable && !saving,
                onRetry: () => void retry(),
                onCancel: () => {
                  setRetryAvailable(true);
                  void upload.cancelUpload();
                },
                onDismiss: dismissUpload,
              }
            : null
        }
      />
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          limit={limit}
          onPageChange={setPage}
        />
      )}
      <VideoPreviewModal
        isOpen={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        target={previewTarget}
        onPublished={() => void load()}
      />
      <LocalVideoPreviewModal
        src={localPreviewUrl}
        isOpen={Boolean(localPreviewUrl)}
        onClose={() => setLocalPreviewUrl(null)}
        title={title || "Xem trước video tập"}
      />
      <ImageCropModal
        isOpen={isCropOpen}
        onClose={() => {
          setIsCropOpen(false);
          setCropFile(null);
        }}
        imageFile={cropFile}
        shape="rect"
        aspectRatio={16 / 9}
        aspectRatioLabel="16:9"
        outputWidth={1280}
        outputHeight={720}
        title="Căn chỉnh ảnh tập phim"
        description="Cắt ảnh theo tỷ lệ 16:9 trước khi lưu cho tập phim."
        onCropComplete={uploadThumbnail}
        isSubmitting={thumbnailUploading}
      />
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void remove()}
        title="Xóa tập phim"
        description={`Xóa tập ${deleteTarget?.episodeNumber || ""}? Video của tập cũng sẽ bị gỡ.`}
        confirmText="Xóa tập"
        cancelText="Hủy"
        variant="danger"
      />
    </section>
  );
}
