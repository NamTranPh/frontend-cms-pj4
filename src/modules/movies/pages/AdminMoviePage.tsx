import React, { useState, useEffect, useCallback, useRef } from "react";
import { Plus } from "lucide-react";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { DataUpdatingStatus } from "../../../components/ui/DataUpdatingStatus";
import { useNavigate, useSearchParams } from "react-router-dom";
import { adminEpisodeService } from "../../episodes/services/adminEpisodeService";
import { adminMovieService } from "../services/adminMovieService";
import { adminGenreService } from "../../genres/services/adminGenreService";
import type {
  AdminMovieStatistics,
  MovieItem,
  MovieType,
  VideoStatus,
  AgeRating,
} from "../types/movie.types";
import type { GenreItem } from "../../genres/types/genre.types";
import { MovieFilterBar } from "../components/MovieFilterBar";
import { MovieStatisticsCards } from "../components/MovieStatisticsCards";
import { MovieTable } from "../components/MovieTable";
import { MovieDetailDrawer } from "../components/MovieDetailDrawer";
import { MovieCommentsDrawer } from "../../comments/components/MovieCommentsDrawer";
import { ChunkUploadModal } from "../../upload/components/ChunkUploadModal";
import { VideoPreviewModal } from "../../preview/components/VideoPreviewModal";
import type { VideoPreviewTarget } from "../../preview/types/preview.types";
import { Button } from "../../../components/ui/Button";
import { Pagination } from "../../../components/ui/Pagination";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import { useTableUrlParams } from "../../../hooks/useTableUrlParams";
import { ROUTES } from "../../../config/routes.config";
import type { CreatedAtSortValue } from "../../../components/ui/Sort";

export const AdminMoviePage: React.FC = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [detailParams, setDetailParams] = useSearchParams();
  const movieDetailId = detailParams.get("movieId");
  const episodeDetailId = detailParams.get("episodeId");
  const [detailError, setDetailError] = useState("");

  // URL Params Hook
  const {
    page,
    limit,
    search,
    debouncedSearch,
    setSearch,
    setPage,
    setLimit,
    setParam,
    setParams,
    getParam,
    resetFilters,
  } = useTableUrlParams({ defaultPage: 1, defaultLimit: 10, debounceMs: 400 });

  const typeFilter = (getParam("type") as MovieType | "ALL") || "ALL";
  const sort = (getParam("sortDir") || "") as CreatedAtSortValue;
  const statusFilter = (getParam("status") as VideoStatus | "ALL") || "ALL";
  const genreFilter = getParam("genreId") || "ALL";
  const ageRatingFilter = (getParam("ageRating") as AgeRating | "ALL") || "ALL";
  const yearFilter = Number(getParam("year")) || undefined;
  const countryFilter = getParam("country");
  const qualityFilter = getParam("quality") as
    | "HD"
    | "FULL_HD"
    | "FOUR_K"
    | "ALL";
  const audioTrackFilter = getParam("audioTrack") as
    | "VIETSUB"
    | "DUBBED"
    | "VOICEOVER"
    | "MULTI_AUDIO"
    | "ALL";

  // Data states
  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [movieStatistics, setMovieStatistics] = useState<AdminMovieStatistics | null>(null);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [statisticsError, setStatisticsError] = useState("");
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const requestId = useRef(0);
  const statisticsRequestId = useRef(0);

  const fetchMovieStatistics = useCallback(async () => {
    const currentRequest = ++statisticsRequestId.current;
    setStatisticsLoading(true);
    setStatisticsError("");
    try {
      const result = await adminMovieService.getStatistics();
      if (currentRequest === statisticsRequestId.current) {
        setMovieStatistics(result);
      }
    } catch (error) {
      if (currentRequest === statisticsRequestId.current) {
        setMovieStatistics(null);
        setStatisticsError(
          getFriendlyErrorMessage(error, "Không thể tải thống kê phim."),
        );
      }
    } finally {
      if (currentRequest === statisticsRequestId.current) {
        setStatisticsLoading(false);
      }
    }
  }, []);

  // Danh sách thể loại động để đưa vào bộ lọc
  const [genres, setGenres] = useState<GenreItem[]>([]);

  // Drawer Detail state
  const [selectedMovieForDetail, setSelectedMovieForDetail] =
    useState<MovieItem | null>(null);
  useEffect(() => {
    if (!movieDetailId) return;
    let cancelled = false;
    setDetailError("");
    void adminMovieService.getMovieBySlug(movieDetailId).then(movie => {
      if (!cancelled) setSelectedMovieForDetail(movie);
    }).catch(cause => { if (!cancelled) setDetailError(getFriendlyErrorMessage(cause, "Không thể mở phim.")); });
    return () => { cancelled = true; };
  }, [movieDetailId, toast]);

  useEffect(() => {
    if (!episodeDetailId) return;
    let cancelled = false;
    setDetailError("");
    void adminEpisodeService.getEpisode(episodeDetailId).then(episode => {
      if (!cancelled) navigate(`/admin/movies/${encodeURIComponent(episode.movieId)}/edit?episodeId=${encodeURIComponent(episode.id)}#episodes`, { replace: true });
    }).catch(cause => { if (!cancelled) setDetailError(getFriendlyErrorMessage(cause, "Không thể mở tập phim.")); });
    return () => { cancelled = true; };
  }, [episodeDetailId, navigate, toast]);

  // Modal Upload Video cho phim lẻ
  const [movieForUpload, setMovieForUpload] = useState<MovieItem | null>(null);

  // Drawer Quản lý Bình luận của phim
  const [movieForComments, setMovieForComments] = useState<MovieItem | null>(
    null,
  );

  // Modal Xem trước Video (HLS Preview)
  const [previewTarget, setPreviewTarget] = useState<VideoPreviewTarget | null>(
    null,
  );

  // Confirm Dialogs state
  const [movieToDelete, setMovieToDelete] = useState<MovieItem | null>(null);
  const [movieToRestore, setMovieToRestore] = useState<MovieItem | null>(null);
  const [movieToPublish, setMovieToPublish] = useState<MovieItem | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Tải danh sách thể loại cho FilterBar
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const res = await adminGenreService.getGenres({
          limit: 100,
          status: "ACTIVE",
        });
        setGenres(res.items || []);
      } catch {
        // silent
      }
    };
    fetchGenres();
  }, []);

  // Tải danh sách phim
  const fetchMovies = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setIsLoading(true);
    setLoadError("");
    try {
      const res = await adminMovieService.getMovies({
        page,
        limit,
        search: debouncedSearch || undefined,
        sortBy: sort ? "createdAt" : undefined,
        sortDir: sort || undefined,
        type: typeFilter,
        status: statusFilter,
        genreId: genreFilter,
        ageRating: ageRatingFilter,
        year: yearFilter,
        country: countryFilter,
        quality: qualityFilter,
        audioTrack: audioTrackFilter,
      });

      if (currentRequest !== requestId.current) return;

      setMovies(res.items || []);
      setTotalItems(res.totalItems || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err: unknown) {
      if (currentRequest !== requestId.current) return;
      const message = getFriendlyErrorMessage(err, "Không thể tải danh sách phim.");
      setLoadError(message);
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    sort,
    typeFilter,
    statusFilter,
    genreFilter,
    ageRatingFilter,
    yearFilter,
    countryFilter,
    qualityFilter,
    audioTrackFilter,
  ]);

  useEffect(() => {
    void fetchMovies();
    return () => {
      requestId.current += 1;
    };
  }, [fetchMovies]);

  useEffect(() => {
    void fetchMovieStatistics();
    return () => {
      statisticsRequestId.current += 1;
    };
  }, [fetchMovieStatistics]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchMovies(), fetchMovieStatistics()]);
  }, [fetchMovies, fetchMovieStatistics]);

  // Theo dõi các video đang được backend xử lý mà không tải lại cả bảng.
  const processingIds = movies
    .filter((movie) => movie.status === "PROCESSING")
    .map((movie) => movie.id)
    .join(",");
  useEffect(() => {
    if (!processingIds) return;
    let active = true;
    const ids = processingIds.split(",");
    const timer = window.setInterval(async () => {
      const results = await Promise.allSettled(
        ids.map((movieId) => adminMovieService.getMovieBySlug(movieId)),
      );
      if (!active) return;
      const updates = new Map(
        results.flatMap((result) =>
          result.status === "fulfilled"
            ? [[result.value.id, result.value] as const]
            : [],
        ),
      );
      const hasStatusChanges = movies.some(
        (movie) =>
          updates.has(movie.id) &&
          updates.get(movie.id)?.status !== movie.status,
      );
      if (hasStatusChanges) void fetchMovieStatistics();
      setMovies((current) => {
        if (
          !current.some(
            (movie) =>
              updates.has(movie.id) &&
              updates.get(movie.id)?.status !== movie.status,
          )
        )
          return current;
        return current.map((movie) => updates.get(movie.id) ?? movie);
      });
    }, 7000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [fetchMovieStatistics, movies, processingIds]);

  // Xem trước video HLS
  const handlePreviewVideo = (movie: MovieItem) => {
    setPreviewTarget({
      contentId: movie.id,
      contentType: "movie",
      title: movie.title,
    });
  };

  // Mở modal tải video cho phim lẻ
  const handleUploadVideo = (movie: MovieItem) => {
    setMovieForUpload(movie);
  };

  // Xử lý Xóa mềm phim
  const handleDeleteConfirm = async () => {
    if (!movieToDelete) return;
    setIsActionLoading(true);
    try {
      await adminMovieService.deleteMovie(movieToDelete.id);
      toast.success(`Đã xóa mềm phim "${movieToDelete.title}".`);
      setMovieToDelete(null);
      void refreshAll();
    } catch (err: unknown) {
      const msg = getFriendlyErrorMessage(err, "Xóa phim thất bại.");
      toast.error(msg);
    } finally {
      setIsActionLoading(false);
    }
  };

  // Xử lý Khôi phục phim
  const handleRestoreConfirm = async () => {
    if (!movieToRestore) return;
    setIsActionLoading(true);
    try {
      await adminMovieService.restoreMovie(movieToRestore.id);
      toast.success(`Khôi phục phim "${movieToRestore.title}" thành công.`);
      setMovieToRestore(null);
      void refreshAll();
    } catch (err: unknown) {
      const msg = getFriendlyErrorMessage(err, "Khôi phục phim thất bại.");
      toast.error(msg);
    } finally {
      setIsActionLoading(false);
    }
  };

  // Xử lý Xuất bản phim (hoặc Retry Transcode)
  const handlePublishConfirm = async () => {
    if (!movieToPublish) return;
    setIsActionLoading(true);
    try {
      const published = await adminMovieService.publishMovie(movieToPublish.id);
      toast.success(
        published.status === "READY"
          ? `Phim "${movieToPublish.title}" đã sẵn sàng phát.`
          : `Đã gửi video phim "${movieToPublish.title}" xử lý.`,
      );
      setMovieToPublish(null);
      void refreshAll();
    } catch (err: unknown) {
      const msg = getFriendlyErrorMessage(err, "Xuất bản phim thất bại.");
      toast.error(msg);
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[28px]">
            Quản Lý Phim
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Theo dõi kho phim, trạng thái phát hành và video.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate(ROUTES.ADMIN.MOVIE_CREATE)}
            className="flex items-center gap-1.5"
          >
            <Plus size={16} />
            Thêm phim mới
          </Button>
          <RefreshButton onClick={refreshAll} loading={isLoading || statisticsLoading} />
        </div>
      </div>

      <MovieStatisticsCards
        statistics={movieStatistics}
        loading={statisticsLoading}
        error={statisticsError}
        onRetry={() => void fetchMovieStatistics()}
      />

      <MovieFilterBar
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={(value) => setParam("sortDir", value)}
        typeFilter={typeFilter}
        onTypeFilterChange={(val) => setParam("type", val)}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => setParam("status", val)}
        genreFilter={genreFilter}
        onGenreFilterChange={(val) => setParam("genreId", val)}
        ageRatingFilter={ageRatingFilter}
        onAgeRatingFilterChange={(val) => setParam("ageRating", val)}
        yearFilter={yearFilter}
        countryFilter={countryFilter}
        qualityFilter={qualityFilter}
        audioTrackFilter={audioTrackFilter}
        onAdvancedApply={(values) =>
          setParams({
            status: values.status,
            genreId: values.genreId,
            ageRating: values.ageRating,
            year: values.year?.toString(),
            country: values.country,
            quality: values.quality,
            audioTrack: values.audioTrack,
          })
        }
        genres={genres}
        onReset={resetFilters}
      />

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-pink-500/30 bg-pink-500/10 p-4 text-sm text-pink-300"
        >
          <span>{loadError}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchMovies}
          >
            Thử lại
          </Button>
        </div>
      )}
      <div aria-busy={isLoading} className="relative">
        {isLoading && movies.length > 0 && (
          <DataUpdatingStatus label="Đang cập nhật phim" />
        )}
        <MovieTable
          movies={movies}
          isLoading={isLoading && movies.length === 0}
          onViewDetail={(m) => { setSelectedMovieForDetail(m); setDetailParams(previous => { const next = new URLSearchParams(previous); next.set("movieId", m.id); return next; }); }}
          onEdit={(m) => navigate(`/admin/movies/${m.id}/edit`)}
          onDelete={(m) => setMovieToDelete(m)}
          onRestore={(m) => setMovieToRestore(m)}
          onPublish={(m) => setMovieToPublish(m)}
          onNavigateToEpisodes={(m) => {
            navigate(`/admin/movies/${m.id}/edit#episodes`);
          }}
          onPreviewVideo={handlePreviewVideo}
          onUploadVideo={handleUploadVideo}
          onOpenComments={(m) => setMovieForComments(m)}
        />
      </div>

      {totalItems > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          limit={limit}
          totalItems={totalItems}
          onPageChange={setPage}
          onLimitChange={setLimit}
          limitOptions={[10, 20, 50]}
        />
      )}

      {detailError && <div role="alert" className="my-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">{detailError} <button type="button" className="ml-2 underline" onClick={() => { setDetailError(""); setDetailParams(previous => { const next = new URLSearchParams(previous); next.delete("movieId"); next.delete("episodeId"); return next; }); }}>Về danh sách</button></div>}
      {/* Chi tiết phim */}
      <MovieDetailDrawer
        isOpen={Boolean(selectedMovieForDetail)}
        onClose={() => { setSelectedMovieForDetail(null); if (movieDetailId) setDetailParams(previous => { const next = new URLSearchParams(previous); next.delete("movieId"); return next; }); }}
        movie={selectedMovieForDetail}
        onEdit={(m) => {
          setSelectedMovieForDetail(null);
          navigate(`/admin/movies/${m.id}/edit`);
        }}
        onPublish={(m) => {
          setSelectedMovieForDetail(null);
          setMovieToPublish(m);
        }}
        onPreviewVideo={handlePreviewVideo}
        onUploadVideo={handleUploadVideo}
        onOpenComments={(m) => setMovieForComments(m)}
        onNavigateToEpisodes={(m) => {
          setSelectedMovieForDetail(null);
          navigate(`/admin/movies/${m.id}/edit#episodes`);
        }}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(movieToDelete)}
        title="Xác nhận xóa phim"
        description={
          movieToDelete
            ? `Bạn có chắc chắn muốn xóa phim "${movieToDelete.title}"? Phim sẽ bị ẩn khỏi trang người xem và chuyển vào danh sách lưu trữ.`
            : ""
        }
        confirmText="Xóa phim"
        cancelText="Hủy bỏ"
        variant="danger"
        isLoading={isActionLoading}
        onConfirm={handleDeleteConfirm}
        onClose={() => setMovieToDelete(null)}
      />

      {/* Dialog: Khôi phục phim */}
      <ConfirmDialog
        isOpen={Boolean(movieToRestore)}
        title="Khôi phục phim đã xóa"
        description={
          movieToRestore
            ? `Khôi phục phim "${movieToRestore.title}" về trạng thái hoạt động trong hệ thống?`
            : ""
        }
        confirmText="Khôi phục"
        cancelText="Hủy bỏ"
        variant="primary"
        isLoading={isActionLoading}
        onConfirm={handleRestoreConfirm}
        onClose={() => setMovieToRestore(null)}
      />

      {/* Dialog: Xuất bản phim */}
      <ConfirmDialog
        isOpen={Boolean(movieToPublish)}
        title={
          movieToPublish?.status === "FAILED"
            ? "Xử lý lại video transcode"
            : "Xác nhận xuất bản phim"
        }
        description={
          movieToPublish
            ? movieToPublish.status === "FAILED"
              ? `Kích hoạt tiến trình transcode lại video cho phim "${movieToPublish.title}"? Hệ thống sẽ quét lại dữ liệu và sinh luồng HLS mới.`
              : `Xuất bản phim "${movieToPublish.title}"? Khán giả trên Web Client sẽ có thể bắt đầu tìm kiếm và xem phim này.`
            : ""
        }
        confirmText={
          movieToPublish?.status === "FAILED" ? "Xử lý lại" : "Xuất bản ngay"
        }
        cancelText="Hủy bỏ"
        variant="primary"
        isLoading={isActionLoading}
        onConfirm={handlePublishConfirm}
        onClose={() => setMovieToPublish(null)}
      />

      {/* Modal Tải lên Video Chunked cho Phim lẻ */}
      {movieForUpload && (
        <ChunkUploadModal
          isOpen={Boolean(movieForUpload)}
          onClose={() => setMovieForUpload(null)}
          movieId={movieForUpload.id}
          movieTitle={movieForUpload.title}
          onSuccess={() => {
            void refreshAll();
          }}
          onPreview={(target) => {
            setMovieForUpload(null);
            setPreviewTarget({
              contentId: movieForUpload.id,
              contentType: "movie",
              title: target.title,
            });
          }}
        />
      )}

      {/* Modal Xem trước Video HLS Player */}
      <VideoPreviewModal
        isOpen={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        target={previewTarget}
        onPublished={refreshAll}
      />

      {/* Drawer Quản lý Bình luận của Phim */}
      <MovieCommentsDrawer
        isOpen={Boolean(movieForComments)}
        onClose={() => setMovieForComments(null)}
        movie={movieForComments}
        onCommentCountChange={fetchMovies}
      />
    </div>
  );
};
