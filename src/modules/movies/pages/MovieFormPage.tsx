import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { adminMovieService } from "../services/adminMovieService";
import type {
  CreateMovieRequest,
  MovieItem,
  UpdateMovieRequest,
} from "../types/movie.types";
import { MovieForm } from "../components/MovieForm";
import { useChunkedUpload } from "../../upload/hooks/useChunkedUpload";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/feedback";
import { ROUTES } from "../../../config/routes.config";
import { EpisodeWorkspace } from "../../episodes/components/EpisodeWorkspace";
import { VideoPreviewModal } from "../../preview/components/VideoPreviewModal";
import { getErrorPresentation, getFriendlyErrorMessage } from "../../../api/errorMessages";
import { MoviePublicationPanel } from "../components/MoviePublicationPanel";
import type { MovieSaveIntent } from "../components/MovieWorkspaceActions";
import { adminEpisodeService } from "../../episodes/services/adminEpisodeService";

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
  const pendingIntentRef = useRef<MovieSaveIntent>("draft");
  const uploadedFileRef = useRef<{ movieId: string; file: File } | null>(null);
  const uploadedImageRef = useRef<{ poster?: { file: File; key: string }; backdrop?: { file: File; key: string } }>({});
  const uploadedTrailerRef = useRef<{ movieId: string; file: File } | null>(null);

  useEffect(() => {
    createdMovieRef.current = null;
    pendingFileRef.current = null;
    pendingMovieIdRef.current = null;
    pendingIntentRef.current = "draft";
    uploadedFileRef.current = null;
    uploadedImageRef.current = {};
    uploadedTrailerRef.current = null;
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
        const message = getFriendlyErrorMessage(err, "Không thể tải thông tin phim.");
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
      if (initialData.movieType === "SERIES") {
        let page = 1;
        let hasReadyEpisode = false;
        let totalPages = 1;
        while (page <= totalPages && !hasReadyEpisode) {
          const result = await adminEpisodeService.getEpisodesByMovie(
            initialData.id,
            page,
            50,
          );
          totalPages = result.totalPages;
          hasReadyEpisode = result.items.some(
            (episode) => episode.status === "READY",
          );
          page += 1;
        }
        if (!hasReadyEpisode) {
          toast.error(
            "Cần ít nhất một tập ở trạng thái Sẵn sàng trước khi phát hành phim bộ.",
          );
          document
            .getElementById("episodes")
            ?.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      const result = await adminMovieService.publishMovie(initialData.id);
      setInitialData(result);
      toast.success(
        result.status === "READY"
          ? "Phim đã sẵn sàng phát."
          : "Đã gửi yêu cầu xử lý video. Theo dõi trạng thái trong danh sách phim.",
      );
      navigate(ROUTES.ADMIN.MOVIES);
    } catch (cause) {
      toast.error(
        getFriendlyErrorMessage(cause, "Xuất bản phim thất bại."),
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
    intent: MovieSaveIntent = "draft",
    preferences?: { isPremium: boolean },
    media?: { poster?: File | null; backdrop?: File | null; trailer?: File | null; removeTrailer?: boolean },
  ) => {
    setIsSaving(true);
    pendingIntentRef.current = intent;
    let metadataSaved = false;
    let savingTrailer = false;
    try {
      const payload = { ...data };
      if (media?.poster) {
        let uploaded = uploadedImageRef.current.poster;
        if (uploaded?.file !== media.poster) {
          const result = await adminMovieService.uploadPoster(media.poster);
          uploaded = { file: media.poster, key: result.objectKey };
          uploadedImageRef.current.poster = uploaded;
        }
        payload.posterUrl = uploaded.key;
      }
      if (media?.backdrop) {
        let uploaded = uploadedImageRef.current.backdrop;
        if (uploaded?.file !== media.backdrop) {
          const result = await adminMovieService.uploadBackdrop(media.backdrop);
          uploaded = { file: media.backdrop, key: result.objectKey };
          uploadedImageRef.current.backdrop = uploaded;
        }
        payload.backdropUrl = uploaded.key;
      }
      let saved: MovieItem;
      if (createdMovieRef.current) {
        saved = await adminMovieService.updateMovie(
          createdMovieRef.current.id,
          { ...payload, isPremium: preferences?.isPremium } as UpdateMovieRequest,
        );
      } else if (isEdit && id) {
        saved = await adminMovieService.updateMovie(
          id,
          payload as UpdateMovieRequest,
        );
      } else {
        saved = await adminMovieService.createMovie(payload as CreateMovieRequest);
        createdMovieRef.current = saved;
        if (preferences?.isPremium) {
          saved = await adminMovieService.updateMovie(saved.id, {
            isPremium: true,
          });
          createdMovieRef.current = saved;
        }
      }

      metadataSaved = true;
      if (media?.trailer) {
        savingTrailer = true;
        if (uploadedTrailerRef.current?.movieId !== saved.id || uploadedTrailerRef.current.file !== media.trailer) {
          saved = await adminMovieService.uploadTrailer(saved.id, media.trailer);
          uploadedTrailerRef.current = { movieId: saved.id, file: media.trailer };
        }
      } else if (media?.removeTrailer && saved.trailerUrl) {
        savingTrailer = true;
        saved = await adminMovieService.removeTrailer(saved.id);
      }
      savingTrailer = false;

      if (
        videoFile &&
        !(
          uploadedFileRef.current?.movieId === saved.id &&
          uploadedFileRef.current.file === videoFile
        )
      ) {
        pendingFileRef.current = videoFile;
        pendingMovieIdRef.current = saved.id;
        const result = await upload.startMovieUpload(videoFile, saved.id);
        if (!result) {
          toast.error(
            'Tải video thất bại. Bản nháp đã được giữ; bấm "Thử tải lại" để tiếp tục.',
          );
          return;
        }
        uploadedFileRef.current = { movieId: saved.id, file: videoFile };
      }

      pendingFileRef.current = null;
      pendingMovieIdRef.current = null;
      setInitialData(saved);
      if (intent === "publish" && saved.movieType === "SINGLE") {
        const published = await adminMovieService.publishMovie(saved.id);
        toast.success(
          published.status === "READY"
            ? "Phim đã sẵn sàng phát."
            : "Đã lưu phim và gửi video xử lý. Theo dõi trạng thái trong danh sách phim.",
        );
        navigate(ROUTES.ADMIN.MOVIES);
        return;
      }

      toast.success(
        isEdit
          ? `Đã lưu thay đổi cho "${saved.title}".`
          : `Đã tạo phim "${saved.title}".`,
      );
      if (saved.movieType === "SERIES" && intent === "publish") {
        if (!isEdit)
          navigate(`/admin/movies/${saved.id}/edit#episodes`, {
            replace: true,
          });
        else
          document
            .getElementById("episodes")
            ?.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate(ROUTES.ADMIN.MOVIES);
      }
    } catch (err: unknown) {
      const message = getFriendlyErrorMessage(err, "Thao tác lưu phim thất bại.");
      if (getErrorPresentation(err).message) {
        toast.error(metadataSaved && savingTrailer
          ? `Tải trailer thất bại. Bản nháp đã được giữ để thử lại: ${message}`
          : message);
      }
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
      uploadedFileRef.current = { movieId, file };
      if (pendingIntentRef.current === "draft")
        toast.success("Tải video lên thành công.");
      pendingFileRef.current = null;
      pendingMovieIdRef.current = null;
      const refreshed = await adminMovieService.getMovieBySlug(movieId);
      setInitialData(refreshed);
      if (
        pendingIntentRef.current === "publish" &&
        refreshed.movieType === "SINGLE"
      ) {
        try {
          const published = await adminMovieService.publishMovie(movieId);
          toast.success(
            published.status === "READY"
              ? "Phim đã sẵn sàng phát."
              : "Đã gửi video xử lý. Theo dõi trạng thái trong danh sách phim.",
          );
          navigate(ROUTES.ADMIN.MOVIES);
        } catch (cause) {
          toast.error(
            getFriendlyErrorMessage(cause, "Chưa thể phát hành phim. Có thể thử lại trong workspace."),
          );
          navigate(`/admin/movies/${movieId}/edit`, { replace: true });
        }
      } else navigate(`/admin/movies/${movieId}/edit`, { replace: true });
    }
  };

  const isUploadBusy = upload.isUploading || upload.isTranscoding;
  const showUploadPanel = isUploadBusy || Boolean(upload.error);

  return (
    <div className="mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {isEdit ? "Chỉnh Sửa Phim" : "Tạo Phim Mới"}
          </h1>
        </div>
      </div>
      {initialData && (
        <MoviePublicationPanel movie={initialData} />
      )}
      {/* Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c2e] sm:p-6">
        {isLoadingDetail ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 size={22} className="mr-2 animate-spin text-cyan-500" />
            Đang tải thông tin phim...
          </div>
        ) : (
          <MovieForm
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={() => navigate(ROUTES.ADMIN.MOVIES)}
            onPreviewVideo={
              initialData?.movieType === "SINGLE"
                ? () => setPreviewOpen(true)
                : undefined
            }
            isLoading={isSaving || isUploadBusy}
            videoUpload={
              showUploadPanel
                ? {
                    state: upload,
                    onCancel: () => void upload.cancelUpload(),
                    onRetry: () => void handleRetryUpload(),
                    canRetry: Boolean(upload.error && pendingFileRef.current),
                  }
                : null
            }
          />
        )}
      </div>
      {initialData?.movieType === "SERIES" && (
        <EpisodeWorkspace
          movieId={initialData.id}
          initialEpisodeId={new URLSearchParams(location.search).get("episodeId")}
          movieTitle={initialData.title}
          expectedEpisodes={initialData.totalEpisodes}
          onPublishMovie={
            initialData.status === "READY"
              ? undefined
              : () => void publishMovie()
          }
          publishingMovie={isPublishing}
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
