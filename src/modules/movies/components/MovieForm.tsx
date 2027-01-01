import React, { useState, useEffect, useRef } from "react";
import { getErrorPresentation } from "../../../api/errorMessages";
import {
  UploadCloud,
  Film,
  Tv,
  RotateCcw,
  Play,
  Clock3,
  X,
} from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { CountryCombobox } from "../../../components/ui/CountryCombobox";
import { ImageCropModal } from "../../../components/ui/ImageCropModal";
import { adminGenreService } from "../../genres/services/adminGenreService";
import { useToast } from "../../../components/feedback";
import type { GenreItem } from "../../genres/types/genre.types";
import type {
  MovieItem,
  CreateMovieRequest,
  UpdateMovieRequest,
  MovieType,
  AgeRating,
  MovieActorAssignment,
  VideoVisibility,
  VideoQuality,
  AudioTrackType,
} from "../types/movie.types";
import { GenreMultiSelect } from "./GenreMultiSelect";
import { MovieActorManager } from "./MovieActorManager";
import { MovieMediaFields } from "./MovieMediaFields";
import { PlaybackMultiSelect } from "./PlaybackMultiSelect";
import {
  MovieWorkspaceActions,
  type MovieSaveIntent,
} from "./MovieWorkspaceActions";
import { UploadProgressBar } from "../../upload/components/UploadProgressBar";
import type { ChunkedUploadProgress } from "../../upload/hooks/useChunkedUpload";
import {
  formatVideoDuration,
  readVideoMetadata,
} from "../../../utils/videoMetadata";
import { LocalVideoPreviewModal } from "../../../components/ui/LocalVideoPreviewModal";

export interface MovieFormProps {
  initialData?: MovieItem | null;
  onSubmit: (
    data: CreateMovieRequest | UpdateMovieRequest,
    videoFile?: File | null,
    intent?: MovieSaveIntent,
    preferences?: { isPremium: boolean },
    media?: { poster?: File | null; backdrop?: File | null; trailer?: File | null; removeTrailer?: boolean },
  ) => Promise<void>;
  onCancel: () => void;
  onPreviewVideo?: () => void;
  isLoading?: boolean;
  videoUpload?: {
    state: ChunkedUploadProgress;
    onCancel: () => void;
    onRetry: () => void;
    canRetry: boolean;
  } | null;
}

const normalizeNumberInput = (value: string) => value.replace(/^0+(?=\d)/, "");

export const MovieForm: React.FC<MovieFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  onPreviewVideo,
  isLoading = false,
  videoUpload,
}) => {
  const isEdit = Boolean(initialData);
  const toast = useToast();

  // Danh sách thể loại lấy động từ API
  const [availableGenres, setAvailableGenres] = useState<GenreItem[]>([]);

  // Form states
  const [movieType, setMovieType] = useState<MovieType>("SINGLE");
  const [title, setTitle] = useState("");
  const [originalTitle, setOriginalTitle] = useState("");
  const [description, setDescription] = useState("");
  const [releaseYear, setReleaseYear] = useState<number | string>(
    new Date().getFullYear(),
  );
  const [duration, setDuration] = useState<number | string>(0);
  const [selectedVideoDurationSeconds, setSelectedVideoDurationSeconds] =
    useState<number | null>(null);
  const [durationReadError, setDurationReadError] = useState("");
  const [isReadingDuration, setIsReadingDuration] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const durationReadRequestRef = useRef(0);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [totalEpisodes, setTotalEpisodes] = useState<number | string>(16);
  const [director, setDirector] = useState("");
  const [country, setCountry] = useState("Việt Nam");
  const [language, setLanguage] = useState("Tiếng Việt");
  const [trailerUrl, setTrailerUrl] = useState("");
  const [trailerFile, setTrailerFile] = useState<File | null>(null);
  const [trailerPreview, setTrailerPreview] = useState<string | null>(null);
  const [removeTrailer, setRemoveTrailer] = useState(false);
  const trailerInputRef = useRef<HTMLInputElement>(null);
  const [ageRating, setAgeRating] = useState<AgeRating>("P");
  const [isPremium, setIsPremium] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [visibility, setVisibility] = useState<VideoVisibility>("PRIVATE");
  const [videoQualities, setVideoQualities] = useState<VideoQuality[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrackType[]>([]);

  // Media states
  const [posterUrl, setPosterUrl] = useState("");
  const [backdropUrl, setBackdropUrl] = useState("");
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [backdropFile, setBackdropFile] = useState<File | null>(null);
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [cropType, setCropType] = useState<"poster" | "backdrop" | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);

  // Thể loại & Diễn viên
  const [selectedGenreIds, setSelectedGenreIds] = useState<string[]>([]);
  const [movieActors, setMovieActors] = useState<MovieActorAssignment[]>([]);

  // Validation errors
  const [errors, setErrors] = useState<{
    title?: string;
    duration?: string;
    totalEpisodes?: string;
    genreIds?: string;
    video?: string;
  }>({});

  // 1. Fetch danh sách thể loại từ Backend API
  useEffect(() => {
    let isMounted = true;
    const fetchGenres = async () => {
      try {
        const res = await adminGenreService.getGenres({ limit: 100 });
        if (isMounted) {
          setAvailableGenres(res.items || []);
        }
      } catch {
        if (isMounted) setAvailableGenres([]);
      }
    };

    fetchGenres();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Điền form theo dữ liệu ban đầu
  useEffect(() => {
    if (initialData) {
      setMovieType(initialData.movieType || "SINGLE");
      setTitle(initialData.title || "");
      setOriginalTitle(initialData.originalTitle || "");
      setDescription(initialData.description || "");
      setReleaseYear(initialData.releaseYear || new Date().getFullYear());
      setDuration(initialData.duration ?? 0);
      setTotalEpisodes(initialData.totalEpisodes || 16);
      setDirector(initialData.director || "");
      setCountry(initialData.country || "Việt Nam");
      setLanguage(initialData.language || "Tiếng Việt");
      setTrailerUrl(initialData.trailerUrl || "");
      setAgeRating(initialData.ageRating || "P");
      setIsPremium(Boolean(initialData.isPremium));
      setIsFeatured(Boolean(initialData.isFeatured));
      setVisibility(initialData.visibility || "PRIVATE");
      setVideoQualities(initialData.videoQualities || []);
      setAudioTracks(initialData.audioTracks || []);
      setPosterUrl(initialData.posterUrl || "");
      setBackdropUrl(initialData.backdropUrl || "");
      setSelectedGenreIds(
        initialData.genres ? initialData.genres.map((g) => g.id) : [],
      );

      // Diễn viên
      if (initialData.movieActors && initialData.movieActors.length > 0) {
        setMovieActors(
          initialData.movieActors.map((ma) => ({
            actorId: ma.actorId,
            characterName: ma.characterName || "",
            orderIndex: ma.orderIndex || 1,
          })),
        );
      } else {
        setMovieActors([]);
      }
    } else {
      setMovieType("SINGLE");
      setTitle("");
      setOriginalTitle("");
      setDescription("");
      setReleaseYear(new Date().getFullYear());
      setDuration(0);
      setTotalEpisodes(16);
      setDirector("");
      setCountry("Việt Nam");
      setLanguage("Tiếng Việt");
      setTrailerUrl("");
      setAgeRating("P");
      setIsPremium(false);
      setIsFeatured(false);
      setVisibility("PRIVATE");
      setVideoQualities([]);
      setAudioTracks([]);
      setPosterUrl("");
      setBackdropUrl("");
      setSelectedGenreIds([]);
      setMovieActors([]);
    }
    durationReadRequestRef.current += 1;
    setSelectedVideoFile(null);
    setPosterFile(null);
    setBackdropFile(null);
    setTrailerFile(null);
    setTrailerPreview(null);
    setRemoveTrailer(false);
    setSelectedVideoDurationSeconds(null);
    setIsReadingDuration(false);
    setDurationReadError("");
    setErrors({});
  }, [initialData]);

  useEffect(() => {
    if (!localPreviewUrl) return;
    return () => URL.revokeObjectURL(localPreviewUrl);
  }, [localPreviewUrl]);

  useEffect(() => {
    if (!posterUrl.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(posterUrl);
  }, [posterUrl]);
  useEffect(() => {
    if (!backdropUrl.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(backdropUrl);
  }, [backdropUrl]);
  useEffect(() => {
    if (!trailerPreview) return;
    return () => URL.revokeObjectURL(trailerPreview);
  }, [trailerPreview]);

  const selectVideoFile = (file: File) => {
    const requestId = ++durationReadRequestRef.current;
    setSelectedVideoFile(file);
    setDurationReadError("");
    setIsReadingDuration(true);
    void readVideoMetadata(file)
      .then((metadata) => {
        if (durationReadRequestRef.current !== requestId) return;
        setDuration(metadata.durationSeconds);
        setSelectedVideoDurationSeconds(metadata.durationSeconds);
      })
      .catch((error: unknown) => {
        if (durationReadRequestRef.current !== requestId) return;
        setSelectedVideoDurationSeconds(null);
        if (!isEdit) setDuration(0);
        setDurationReadError(
          error instanceof Error
            ? error.message
            : "Không đọc được thời lượng video.",
        );
      })
      .finally(() => {
        if (durationReadRequestRef.current === requestId)
          setIsReadingDuration(false);
      });
  };

  const removeSelectedVideo = () => {
    durationReadRequestRef.current += 1;
    setSelectedVideoFile(null);
    setSelectedVideoDurationSeconds(null);
    setIsReadingDuration(false);
    setDurationReadError("");
    setDuration(initialData?.duration ?? 0);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  // Chọn ảnh Poster (Tỷ lệ 2:3) để mở Modal cắt ảnh
  const handlePosterSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warning("Vui lòng chọn tệp hình ảnh (.jpg, .png, .webp...)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.warning("Kích thước ảnh tối đa là 10MB");
      return;
    }

    setCropType("poster");
    setCropFile(file);
    setIsCropOpen(true);
    e.target.value = "";
  };

  // Chọn ảnh Backdrop (Tỷ lệ 16:9) để mở Modal cắt ảnh
  const handleBackdropSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warning("Vui lòng chọn tệp hình ảnh (.jpg, .png, .webp...)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.warning("Kích thước ảnh tối đa là 10MB");
      return;
    }

    setCropType("backdrop");
    setCropFile(file);
    setIsCropOpen(true);
    e.target.value = "";
  };

  // Xử lý sau khi cắt ảnh thành công
  const handleCropComplete = (croppedFile: File) => {
    if (cropType === "poster") {
      setPosterFile(croppedFile);
      setPosterUrl(URL.createObjectURL(croppedFile));
    } else if (cropType === "backdrop") {
      setBackdropFile(croppedFile);
      setBackdropUrl(URL.createObjectURL(croppedFile));
    }
  };

  const selectTrailer = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!(["video/mp4", "video/webm"].includes(file.type)) || !/\.(mp4|webm)$/i.test(file.name)) {
      toast.warning("Trailer phải là tệp MP4 hoặc WebM.");
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      toast.warning("Trailer tối đa 200 MB.");
      return;
    }
    setTrailerFile(file);
    setTrailerPreview(URL.createObjectURL(file));
    setRemoveTrailer(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLElement | null;
    const intent: MovieSaveIntent =
      submitter?.dataset.intent === "publish" ? "publish" : "draft";

    const newErrors: typeof errors = {};
    if (!title.trim())
      newErrors.title = "Tên phim tiếng Việt không được để trống.";

    if (movieType === "SINGLE") {
      const numDur = Number(duration);
      if (isNaN(numDur) || numDur < 0)
        newErrors.duration = "Thời lượng không hợp lệ.";
      if (intent === "publish" && !isEdit && !selectedVideoFile) {
        newErrors.video = "Chọn video để lưu và phát hành phim lẻ.";
      }
    } else {
      const numEp = Number(totalEpisodes);
      if (isNaN(numEp) || numEp <= 0) {
        newErrors.totalEpisodes = "Tổng số tập phim bộ phải lớn hơn 0.";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const commonPayload = {
      title: title.trim(),
      originalTitle: originalTitle.trim() || undefined,
      description: description.trim() || undefined,
      releaseYear: Number(releaseYear) || undefined,
      duration: movieType === "SINGLE" ? Number(duration) : undefined,
      totalEpisodes: movieType === "SERIES" ? Number(totalEpisodes) : undefined,
      director: director.trim() || undefined,
      country: country.trim() || undefined,
      language: language.trim() || undefined,
      posterUrl: posterFile ? undefined : posterUrl.trim() || undefined,
      backdropUrl: backdropFile ? undefined : backdropUrl.trim() || undefined,
      movieType,
      ageRating,
      videoQualities,
      audioTracks,
      genreIds: selectedGenreIds,
    };

    try {
      if (isEdit) {
        // Dirty check actors: Chỉ gửi movieActors khi danh sách thực sự thay đổi
        const initialActors = initialData?.movieActors || [];
        const isActorsChanged =
          movieActors.length !== initialActors.length ||
          movieActors.some(
            (ma, i) =>
              ma.actorId !== initialActors[i]?.actorId ||
              ma.characterName !== (initialActors[i]?.characterName || ""),
          );

        await onSubmit(
          {
            ...commonPayload,
            movieActors: isActorsChanged
              ? movieActors.length > 0
                ? movieActors
                : []
              : undefined,
            isFeatured,
            isPremium,
            visibility,
          } as UpdateMovieRequest,
          selectedVideoFile,
          intent,
          { isPremium },
          { poster: posterFile, backdrop: backdropFile, trailer: trailerFile, removeTrailer },
        );
      } else {
        await onSubmit(
          {
            ...commonPayload,
            movieActors: movieActors.length > 0 ? movieActors : undefined,
          } as CreateMovieRequest,
          selectedVideoFile,
          intent,
          { isPremium },
          { poster: posterFile, backdrop: backdropFile, trailer: trailerFile, removeTrailer },
        );
      }
    } catch (error) {
      const presentation = getErrorPresentation(error);
      setErrors(presentation.fields);
      const first = Object.keys(presentation.fields)[0];
      if (first)
        document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <h2 className="text-base font-bold text-cyan-600 dark:text-cyan-300">
          1. Thông tin chung
        </h2>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 select-none">
            Phân loại phim <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMovieType("SINGLE")}
              disabled={isLoading || Boolean(videoUpload)}
              className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left cursor-pointer ${
                movieType === "SINGLE"
                  ? "border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 ring-2 ring-cyan-500/20"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-300"
              }`}
            >
              <div
                className={`p-2.5 rounded-xl ${
                  movieType === "SINGLE"
                    ? "bg-cyan-500 text-slate-950 font-bold"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                }`}
              >
                <Film size={20} />
              </div>
              <div className="font-extrabold text-md">Phim Lẻ</div>
            </button>

            <button
              type="button"
              onClick={() => setMovieType("SERIES")}
              disabled={isLoading || Boolean(videoUpload)}
              className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left cursor-pointer ${
                movieType === "SERIES"
                  ? "border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300 ring-2 ring-purple-500/20"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-300"
              }`}
            >
              <div
                className={`p-2.5 rounded-xl ${
                  movieType === "SERIES"
                    ? "bg-purple-500 text-white font-bold"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                }`}
              >
                <Tv size={20} />
              </div>
              <div className="font-bold text-sm">Phim Bộ</div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Tên phim"
            name="title"
            required
            placeholder="Ví dụ: Đất Rừng Phương Nam, Kẻ Hủy Diệt..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            disabled={isLoading}
          />
          <Input
            label="Tên phim gốc (Nếu có)"
            placeholder="Ví dụ: Song of the South, The Terminator..."
            value={originalTitle}
            onChange={(e) => setOriginalTitle(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <Input
          as="textarea"
          label="Mô tả nội dung phim"
          rows={3}
          maxLength={1000}
          showCharCount
          placeholder="Tóm tắt ngắn gọn cốt truyện, bối cảnh phim..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isLoading}
        />

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          {movieType === "SINGLE" ? (
            <div className="sm:col-span-3">
              <Input
                type="text"
                label="Thời lượng phim"
                name="duration"
                placeholder="0:00"
                value={formatVideoDuration(Number(duration))}
                controlVariant="moviePlayback"
                disabled
                error={errors.duration}
              />
              <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <Clock3 size={12} />
                {isReadingDuration
                  ? "Đang đọc thời lượng video..."
                  : "Thời lượng được tự động lấy từ video."}
              </p>
            </div>
          ) : (
            <div className="sm:col-span-3">
              <Input
                type="number"
                label="Tổng số tập"
                name="totalEpisodes"
                required
                min={1}
                max={500}
                placeholder="Ví dụ: 16"
                value={totalEpisodes}
                controlVariant="moviePlayback"
                onChange={(e) =>
                  setTotalEpisodes(normalizeNumberInput(e.target.value))
                }
                error={errors.totalEpisodes}
                disabled={isLoading}
              />
            </div>
          )}

          <div className="sm:col-span-3">
            <Input
              type="number"
              label="Năm phát hành"
              required
              min={1900}
              max={2100}
              value={releaseYear}
              controlVariant="moviePlayback"
              onChange={(e) =>
                setReleaseYear(normalizeNumberInput(e.target.value))
              }
              disabled={isLoading}
            />
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1.5 block select-none text-xs font-semibold text-slate-700 dark:text-slate-300">
              Giới hạn độ tuổi
            </label>
            <select
              value={ageRating}
              onChange={(e) => setAgeRating(e.target.value as AgeRating)}
              disabled={isLoading}
              className="mt-2 block min-h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-800 outline-none transition-colors hover:border-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-slate-600 dark:focus:border-cyan-400 dark:focus:ring-cyan-400"
            >
              <option value="P">P - Mọi lứa tuổi (Phổ biến)</option>
              <option value="K">K - Dưới 13 tuổi có phụ huynh kèm</option>
              <option value="T13">T13 - Khán giả từ đủ 13 tuổi</option>
              <option value="T16">T16 - Khán giả từ đủ 16 tuổi</option>
              <option value="T18">T18 - Khán giả từ đủ 18 tuổi</option>
              <option value="C">C - Cấm phổ biến</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <CountryCombobox
              label="Quốc gia"
              placeholder="Chọn quốc gia"
              value={country}
              onChange={setCountry}
              disabled={isLoading}
              controlVariant="moviePlayback"
            />
          </div>
        </div>

        <div
          className={`grid gap-4 ${isEdit ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          <PlaybackMultiSelect
            label="Chất lượng video"
            placeholder="Chọn chất lượng"
            value={videoQualities}
            onChange={setVideoQualities}
            disabled={isLoading}
            options={[
              { value: "HD", label: "HD" },
              { value: "FULL_HD", label: "Full HD" },
              { value: "FOUR_K", label: "4K" },
            ]}
          />
          <PlaybackMultiSelect
            label="Âm thanh / phụ đề"
            placeholder="Chọn âm thanh / phụ đề"
            value={audioTracks}
            onChange={setAudioTracks}
            disabled={isLoading}
            options={[
              { value: "VIETSUB", label: "Vietsub" },
              { value: "DUBBED", label: "Lồng tiếng" },
              { value: "VOICEOVER", label: "Thuyết minh" },
              { value: "MULTI_AUDIO", label: "Đa âm thanh" },
            ]}
          />
          {isEdit && (
            <div>
              <label className="mb-1.5 block select-none text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hiển thị
              </label>
              <select
                aria-label="Hiển thị"
                value={visibility}
                onChange={(event) =>
                  setVisibility(event.target.value as VideoVisibility)
                }
                className="mt-2 block min-h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-800 outline-none transition-colors hover:border-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-slate-600 dark:focus:border-cyan-400 dark:focus:ring-cyan-400"
              >
                <option value="PRIVATE">Riêng tư</option>
                <option value="MEMBERS_ONLY">Chỉ hội viên</option>
                <option value="PUBLIC">Công khai</option>
              </select>
            </div>
          )}
        </div>

        <h2 className="text-base font-bold text-violet-600 dark:text-violet-300">
          2. Thể loại và danh sách diễn viên
        </h2>
        <GenreMultiSelect
          genres={availableGenres}
          selectedIds={selectedGenreIds}
          onChange={setSelectedGenreIds}
          error={errors.genreIds}
        />

        <MovieActorManager value={movieActors} onChange={setMovieActors} />

        <h2 className="text-base font-bold text-cyan-600 dark:text-cyan-300">
          3. Ảnh và trailer
        </h2>
        <MovieMediaFields
          poster={{
            label: "Poster phim (2:3)",
            hint: "JPG, PNG, WebP · tối đa 10 MB",
            url: posterUrl,
            onSelect: handlePosterSelect,
            onRemove: () => { setPosterUrl(""); setPosterFile(null); },
            uploading: false,
            disabled: isLoading,
            aspect: "poster",
          }}
          backdrop={{
            label: "Ảnh nền/Backdrop (16:9)",
            hint: "Ảnh hiển thị ở trang chủ",
            url: backdropUrl,
            onSelect: handleBackdropSelect,
            onRemove: () => { setBackdropUrl(""); setBackdropFile(null); },
            uploading: false,
            disabled: isLoading,
            aspect: "backdrop",
          }}
        />
        {/* 7. Đạo diễn */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-5">
            <Input
              label="Đạo diễn"
              placeholder="Ví dụ: Christopher Nolan, Trấn Thành..."
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              disabled={isLoading}
            />
          </div>

        </div>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40" aria-labelledby="movie-trailer-heading">
          <div>
            <h2 id="movie-trailer-heading" className="text-sm font-bold text-slate-900 dark:text-white">Trailer phim</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">MP4 hoặc WebM, tối đa 200 MB. Tệp được tải lên khi bấm Lưu phim.</p>
          </div>
          {(trailerPreview || (!removeTrailer && trailerUrl)) ? (
            <video key={trailerPreview || trailerUrl} src={trailerPreview || trailerUrl} controls preload="metadata" className="aspect-video w-full max-w-xl rounded-xl bg-black object-contain" aria-label="Xem trước trailer phim" />
          ) : (
            <button type="button" onClick={() => trailerInputRef.current?.click()} disabled={isLoading} className="flex aspect-video w-full max-w-xl flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 hover:border-cyan-500 dark:border-slate-700 dark:text-slate-300">
              <UploadCloud size={24} aria-hidden="true" /><span>Chọn trailer phim</span>
            </button>
          )}
          {trailerFile && <p className="text-xs text-cyan-700 dark:text-cyan-300">{trailerFile.name} · {(trailerFile.size / 1024 / 1024).toFixed(1)} MB · Chưa lưu</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => trailerInputRef.current?.click()} disabled={isLoading}>{trailerFile || (trailerUrl && !removeTrailer) ? "Đổi trailer" : "Chọn trailer"}</Button>
            {(trailerFile || (trailerUrl && !removeTrailer)) && <Button type="button" variant="danger" onClick={() => { setTrailerFile(null); setTrailerPreview(null); setRemoveTrailer(Boolean(trailerUrl)); }} disabled={isLoading}>Bỏ trailer</Button>}
          </div>
          <input ref={trailerInputRef} type="file" accept="video/mp4,video/webm,.mp4,.webm" className="sr-only" onChange={selectTrailer} disabled={isLoading} aria-label="Chọn tệp trailer" />
        </section>

        {/* 8. Nội dung Video */}
        <h2 className="text-base font-bold text-violet-600 dark:text-violet-300">
          4. Video
        </h2>
        {movieType === "SINGLE" ? (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-2">
            {errors.video && (
              <p role="alert" className="text-xs text-rose-500">
                {errors.video}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-[140px_minmax(0,1fr)_auto] sm:items-center">
              <button
                type="button"
                onClick={() =>
                  selectedVideoFile
                    ? setLocalPreviewUrl(URL.createObjectURL(selectedVideoFile))
                    : onPreviewVideo?.()
                }
                disabled={!selectedVideoFile && !onPreviewVideo}
                aria-label="Phát xem trước video"
                className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-200 text-left dark:border-slate-700 dark:bg-slate-800 disabled:cursor-default"
              >
                {(posterUrl || backdropUrl) && (
                  <img
                    src={posterUrl || backdropUrl}
                    alt="Ảnh xem trước video phim"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 grid place-items-center bg-slate-950/25">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-cyan-500/60 text-white/90 shadow-lg">
                    <Play size={17} fill="currentColor" />
                  </span>
                </div>
                <span className="absolute bottom-1.5 right-1.5 rounded bg-slate-950/75 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white">
                  {selectedVideoFile
                    ? formatVideoDuration(selectedVideoDurationSeconds)
                    : isEdit &&
                        (initialData?.status === "READY" ||
                          initialData?.status === "PUBLISHED" ||
                          initialData?.status === "PROCESSING")
                      ? formatVideoDuration(initialData?.duration)
                      : "0:00"}
                </span>
              </button>
              <div className="flex min-w-0 items-center">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {selectedVideoFile?.name ||
                      (isEdit ? "Video hiện tại" : "Chưa chọn video")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedVideoFile
                      ? `${(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB · ${isReadingDuration ? "Đang đọc thời lượng" : formatVideoDuration(selectedVideoDurationSeconds)}`
                      : isEdit
                        ? `${formatVideoDuration(initialData?.duration)} · ${initialData?.status === "READY" ? "Sẵn sàng phát" : initialData?.status === "PROCESSING" ? "Đang xử lý" : "Chưa có video sẵn sàng"}`
                        : "0:00 · Chưa tải video"}
                  </p>
                  {durationReadError && (
                    <p
                      role="status"
                      className="mt-1 text-xs text-amber-600 dark:text-amber-400"
                    >
                      {durationReadError} Giữ nguyên thời lượng đã lưu.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    selectedVideoFile
                      ? setLocalPreviewUrl(
                          URL.createObjectURL(selectedVideoFile),
                        )
                      : onPreviewVideo?.()
                  }
                  disabled={!selectedVideoFile && !onPreviewVideo}
                >
                  <Play size={14} /> Xem
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={
                    isLoading ||
                    Boolean(
                      videoUpload?.state.isUploading ||
                      videoUpload?.state.isTranscoding,
                    )
                  }
                >
                  <UploadCloud size={14} />{" "}
                  {selectedVideoFile || isEdit ? "Đổi tệp" : "Chọn video"}
                </Button>
                {selectedVideoFile && !videoUpload && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeSelectedVideo}
                    disabled={isLoading}
                  >
                    <X size={14} /> Bỏ chọn
                  </Button>
                )}
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/mkv,video/webm,video/quicktime,.mkv"
                  onChange={(event) => {
                    const nextFile = event.target.files?.[0];
                    event.target.value = "";
                    if (nextFile) selectVideoFile(nextFile);
                  }}
                  disabled={isLoading}
                  className="hidden"
                />
              </div>
            </div>
            {videoUpload && (
              <div
                className="space-y-2 pt-2"
                aria-label="Tiến trình tải video phim lẻ"
              >
                <UploadProgressBar
                  uploadState={videoUpload.state}
                  onCancel={videoUpload.onCancel}
                />
                {videoUpload.canRetry && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 p-3">
                    <p className="text-xs text-rose-700 dark:text-rose-300">
                      Thông tin phim đã lưu. Có thể thử tải lại video mà không
                      tạo phim mới.
                    </p>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={videoUpload.onRetry}
                    >
                      <RotateCcw size={14} /> Thử tải lại
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-500/5 text-xs flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <Tv size={16} />
            </div>
            <div>
              <p className="font-semibold text-purple-600 dark:text-purple-300">
                Phim bộ: Video được quản lý theo từng tập phim
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Lưu thông tin phim để mở phần quản lý tập ngay bên dưới form
                này. Tại đó bạn có thể thêm tập, tải video, xem trước và xuất
                bản.
              </p>
            </div>
          </div>
        )}

        {/* 9. Tùy chọn Phim VIP & Phim Nổi Bật */}
        <div className="flex flex-wrap items-center gap-6 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 text-xs">
          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={isPremium}
              onChange={(e) => setIsPremium(e.target.checked)}
              disabled={isLoading}
              className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500/20"
            />
            <span>Yêu cầu VIP</span>
          </label>
        </div>

        <MovieWorkspaceActions
          isEdit={isEdit}
          movieType={movieType}
          busy={Boolean(isLoading || isReadingDuration)}
          onCancel={onCancel}
        />
      </form>

      <ImageCropModal
        isOpen={isCropOpen}
        onClose={() => {
          setIsCropOpen(false);
          setCropFile(null);
          setCropType(null);
        }}
        imageFile={cropFile}
        shape="rect"
        aspectRatio={cropType === "poster" ? 2 / 3 : 16 / 9}
        aspectRatioLabel={
          cropType === "poster" ? "2:3 (Poster Dọc)" : "16:9 (Backdrop Banner)"
        }
        title={
          cropType === "poster"
            ? "Căn Chỉnh & Cắt Ảnh Poster Phim"
            : "Căn Chỉnh & Cắt Ảnh Backdrop Banner"
        }
        description={
          cropType === "poster"
            ? "Cắt theo tỷ lệ chuẩn 2:3 để poster hiển thị sắc nét, không bị méo trên danh sách phim."
            : "Cắt theo tỷ lệ chuẩn 16:9 để banner hiển thị chuẩn trên trang chủ và trình phát."
        }
        outputWidth={cropType === "poster" ? 800 : 1920}
        outputHeight={cropType === "poster" ? 1200 : 1080}
        onCropComplete={handleCropComplete}
        isSubmitting={false}
      />
      <LocalVideoPreviewModal
        src={localPreviewUrl}
        isOpen={Boolean(localPreviewUrl)}
        onClose={() => setLocalPreviewUrl(null)}
        title={title || "Xem trước video đã chọn"}
      />
    </>
  );
};
