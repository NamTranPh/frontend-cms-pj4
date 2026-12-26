import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { adminMovieService } from "../services/adminMovieService";
import type {
  CreateMovieRequest,
  MovieItem,
  UpdateMovieRequest,
} from "../types/movie.types";
import { MovieForm } from "../components/MovieForm";
import { useChunkedUpload } from "../../upload/hooks/useChunkedUpload";
import { UploadProgressBar } from "../../upload/components/UploadProgressBar";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/feedback";
import { ROUTES } from "../../../config/routes.config";
import { EpisodeWorkspace } from "../../episodes/components/EpisodeWorkspace";
import { VideoPreviewModal } from "../../preview/components/VideoPreviewModal";
import { getErrorPresentation } from "../../../api/errorMessages";

export const MovieFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [initialData, setInitialData] = useState<MovieItem | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const upload = useChunkedUpload();

  // Giữ lại file + movieId khi upload lỗi để cho phép "Thử tải lại" mà không tạo phim trùng.
  const pendingFileRef = useRef<File | null>(null);
  const pendingMovieIdRef = useRef<string | null>(null);
  const createdMovieRef = useRef<MovieItem | null>(null);

  useEffect(() => {
    createdMovieRef.current = null;
    pendingFileRef.current = null;
    pendingMovieIdRef.current = null;
    upload.resetUpload();

    if (!id) {
      setInitialData(null);
      setIsLoadingDetail(false);
      return;
    }

    let isMounted = true;
    setIsLoadingDetail(true);
    (async () => {
      try {
        const movie = await adminMovieService.getMovieBySlug(id);
        if (isMounted) setInitialData(movie);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Không thể tải thông tin phim.";
        toast.error(message);
        navigate(ROUTES.ADMIN.MOVIES, { replace: true });
      } finally {
        if (isMounted) setIsLoadingDetail(false);
      }
    })();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (initialData?.movieType !== "SERIES" || location.hash !== "#episodes")
      return;
    requestAnimationFrame(() =>
      document
        .getElementById("episodes")
        ?.scrollIntoView({ behavior: "smooth" }),
    );
  }, [initialData?.id, initialData?.movieType, location.hash]);

  const publishMovie = async () => {
    if (!initialData) return;
    setIsPublishing(true);
    try {
      const result = await adminMovieService.publishMovie(initialData.id);
      setInitialData(result);
      toast.success("Đã gửi yêu cầu xuất bản phim.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Xuất bản phim thất bại.",
      );
    } finally {
      setIsPublishing(false);
    }
  };

  // Chặn rời trang khi video đang được tải lên.
  useEffect(() => {
    if (!upload.isUploading && !upload.isTranscoding) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [upload.isUploading, upload.isTranscoding]);

  const handleSubmit = async (
    data: CreateMovieRequest | UpdateMovieRequest,
    videoFile?: File | null,
  ) => {
    setIsSaving(true);
    try {
      let saved: MovieItem;
      if (createdMovieRef.current) {
        saved = await adminMovieService.updateMovie(
          createdMovieRef.current.id,
          data as UpdateMovieRequest,
        );
        toast.success(`Cập nhật phim "${data.title}" thành công.`);
      } else if (isEdit && id) {
        saved = await adminMovieService.updateMovie(
          id,
          data as UpdateMovieRequest,
        );
        toast.success(`Cập nhật phim "${data.title}" thành công.`);
      } else {
        saved = await adminMovieService.createMovie(data as CreateMovieRequest);
        createdMovieRef.current = saved;
        toast.success(`Tạo mới phim "${data.title}" thành công.`);
      }

      if (videoFile) {
        pendingFileRef.current = videoFile;
        pendingMovieIdRef.current = saved.id;
        const result = await upload.startMovieUpload(videoFile, saved.id);
        if (!result) {
          toast.error(
            'Thông tin phim đã được lưu nhưng tải video thất bại. Bấm "Thử tải lại" để tiếp tục.',
          );
          return;
        }
        toast.success("Tải video lên thành công.");
      }

      pendingFileRef.current = null;
      pendingMovieIdRef.current = null;
      setInitialData(saved);
      if (!isEdit)
        navigate(
          `/admin/movies/${saved.id}/edit${saved.movieType === "SERIES" ? "#episodes" : ""}`,
          { replace: true },
        );
      else if (saved.movieType === "SERIES")
        document
          .getElementById("episodes")
          ?.scrollIntoView({ behavior: "smooth" });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Thao tác lưu phim thất bại.";
      if (getErrorPresentation(err).message) toast.error(message);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetryUpload = async () => {
    const file = pendingFileRef.current;
    const movieId = pendingMovieIdRef.current;
    if (!file || !movieId) return;
    const result = await upload.startMovieUpload(file, movieId);
    if (result) {
      toast.success("Tải video lên thành công.");
      pendingFileRef.current = null;
      pendingMovieIdRef.current = null;
      const refreshed = await adminMovieService.getMovieBySlug(movieId);
      setInitialData(refreshed);
      if (!isEdit) navigate(`/admin/movies/${movieId}/edit`, { replace: true });
    }
  };

  const isUploadBusy = upload.isUploading || upload.isTranscoding;
  const showUploadPanel = isUploadBusy || Boolean(upload.error);

  return (
    <div className="mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
        <div className="flex items-start gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate(ROUTES.ADMIN.MOVIES)}
            title="Quay lại Quản lý Phim"
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {isEdit ? "Chỉnh Sửa Phim" : "Thêm Mới Phim"}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Điền thông tin chi tiết, tải lên poster/backdrop, gán diễn viên và
              thể loại cho phim. Sau khi lưu, bạn có thể tiếp tục quản lý video
              và xuất bản ngay tại trang này.
            </p>
          </div>
        </div>
      </div>
      {initialData && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/25 bg-sky-50 p-4 text-sm text-slate-700 dark:bg-[#111b30] dark:text-slate-200">
          <span>
            Trạng thái video:{" "}
            <strong className="text-sky-700 dark:text-cyan-300">
              {statusLabel(initialData.status)}
            </strong>
            <small className="mt-1 block text-slate-500 dark:text-slate-400">
              {initialData.movieType === "SERIES"
                ? "Cần ít nhất một tập sẵn sàng phát trước khi xuất bản phim bộ."
                : "Cần tải video trước khi xuất bản phim lẻ."}
            </small>
          </span>
          <div className="flex gap-2">
            {initialData.movieType === "SINGLE" && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPreviewOpen(true)}
              >
                Xem trước video
              </Button>
            )}
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => void publishMovie()}
              disabled={isPublishing}
            >
              {isPublishing ? "Đang gửi..." : "Xuất bản phim"}
            </Button>
          </div>
        </div>
      )}

      {/* Upload progress */}
      {showUploadPanel && (
        <div className="space-y-3">
          <UploadProgressBar
            uploadState={upload}
            onCancel={upload.cancelUpload}
            showLogs
          />
          {upload.error && pendingFileRef.current && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <p className="text-xs text-rose-400">
                Video chưa tải lên được. Bạn có thể thử lại mà không cần tạo lại
                phim.
              </p>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={handleRetryUpload}
                className="flex items-center gap-1.5 shrink-0"
              >
                <RotateCcw size={14} /> Thử tải lại
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Form */}
      <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        {isLoadingDetail ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 size={22} className="animate-spin text-cyan-500 mr-2" />
            Đang tải thông tin phim...
          </div>
        ) : (
          <MovieForm
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={() => navigate(ROUTES.ADMIN.MOVIES)}
            isLoading={isSaving || isUploadBusy}
          />
        )}
      </div>
      {initialData?.movieType === "SERIES" && (
        <EpisodeWorkspace
          movieId={initialData.id}
          movieTitle={initialData.title}
          expectedEpisodes={initialData.totalEpisodes}
        />
      )}
      {initialData?.movieType === "SINGLE" && (
        <VideoPreviewModal
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          target={{
            contentId: initialData.id,
            contentType: "movie",
            title: initialData.title,
          }}
          onPublished={() =>
            void adminMovieService
              .getMovieBySlug(initialData.id)
              .then(setInitialData)
          }
        />
      )}
    </div>
  );
};
import { statusLabel } from '../../../utils/statusLabels';
