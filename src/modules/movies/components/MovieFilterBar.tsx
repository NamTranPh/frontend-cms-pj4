import React, { useState } from "react";
import {
  SlidersHorizontal,
  RotateCcw,
  X,
  Tag,
  ShieldAlert,
} from "lucide-react";
import type { GenreItem } from "../../genres/types/genre.types";
import type {
  MovieType,
  VideoStatus,
  AgeRating,
  MovieFilterParams,
} from "../types/movie.types";
import { Button } from "../../../components/ui/Button";
import { SearchInput } from "../../../components/ui/SearchInput";
import { MovieFilterModal, type MovieFilterValues } from "./MovieFilterModal";
import {
  CreatedAtSort,
  type CreatedAtSortValue,
} from "../../../components/ui/Sort";

export interface MovieFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: MovieType | "ALL";
  onTypeFilterChange: (value: MovieType | "ALL") => void;
  statusFilter: VideoStatus | "ALL";
  onStatusFilterChange: (value: VideoStatus | "ALL") => void;
  genreFilter: string | "ALL";
  onGenreFilterChange: (value: string | "ALL") => void;
  ageRatingFilter: AgeRating | "ALL";
  onAgeRatingFilterChange: (value: AgeRating | "ALL") => void;
  yearFilter?: number;
  countryFilter?: string;
  qualityFilter?: MovieFilterParams["quality"];
  audioTrackFilter?: MovieFilterParams["audioTrack"];
  onAdvancedApply: (values: MovieFilterValues) => void;
  genres: GenreItem[];
  onReset: () => void;
  sort: CreatedAtSortValue;
  onSortChange: (value: CreatedAtSortValue) => void;
}

export const MovieFilterBar: React.FC<MovieFilterBarProps> = ({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  genreFilter,
  onGenreFilterChange,
  ageRatingFilter,
  onAgeRatingFilterChange,
  yearFilter,
  countryFilter,
  qualityFilter,
  audioTrackFilter,
  onAdvancedApply,
  genres,
  onReset,
  sort,
  onSortChange,
}) => {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Đếm số lượng tiêu chí lọc đang được kích hoạt (ngoại trừ search)
  const activeFilterCount =
    (statusFilter !== "ALL" ? 1 : 0) +
    (genreFilter !== "ALL" ? 1 : 0) +
    (ageRatingFilter !== "ALL" ? 1 : 0) +
    (yearFilter ? 1 : 0) +
    (countryFilter ? 1 : 0) +
    (qualityFilter && qualityFilter !== "ALL" ? 1 : 0) +
    (audioTrackFilter && audioTrackFilter !== "ALL" ? 1 : 0);

  const hasAnyFilter =
    Boolean(search.trim()) ||
    typeFilter !== "ALL" ||
    activeFilterCount > 0 ||
    Boolean(sort);

  // Tìm tên thể loại đang chọn
  const selectedGenre = genres.find((g) => g.id === genreFilter);

  const handleApplyModal = (values: MovieFilterValues) => {
    onAdvancedApply(values);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--cms-border)] bg-white p-4 shadow-sm dark:bg-[#111b30] sm:p-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="min-w-0 flex-1 sm:basis-56">
            <SearchInput
              placeholder="Tìm theo tên phim tiếng Việt, tên gốc tiếng Anh..."
              aria-label="Tìm phim"
              value={search}
              onChange={onSearchChange}
            />
          </div>
          <CreatedAtSort value={sort} onChange={onSortChange} />
          <div
            className="flex shrink-0 gap-2"
            role="group"
            aria-label="Loại phim"
          >
            {(
              [
                ["ALL", "Tất cả"],
                ["SINGLE", "Phim lẻ"],
                ["SERIES", "Phim bộ"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => onTypeFilterChange(value)}
                aria-pressed={typeFilter === value}
                className={`min-h-11 sm:min-h-10 rounded-xl border px-3 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${typeFilter === value ? "border-cyan-400 bg-cyan-400/15 text-sky-700 shadow-[inset_0_0_0_1px_rgba(34,211,238,.25)] dark:text-cyan-300" : "border-slate-300 text-slate-600 hover:border-violet-400 dark:border-[#314264] dark:text-slate-300"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
          <Button
            type="button"
            variant={activeFilterCount > 0 ? "primary" : "outline"}
            size="md"
            onClick={() => setIsFilterModalOpen(true)}
            className="gap-2"
          >
            <SlidersHorizontal size={14} />
            <span>Bộ lọc nâng cao</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white dark:bg-slate-950 text-[#002b80] dark:text-cyan-400 text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </Button>

          {hasAnyFilter && (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={onReset}
              className="gap-1 text-slate-600 hover:text-sky-700 dark:text-slate-300 dark:hover:text-cyan-300"
              title="Đặt lại tất cả bộ lọc"
            >
              <RotateCcw size={15} />
              <span>Đặt lại</span>
            </Button>
          )}
        </div>
      </div>

      {/* Hàng 2: Các tag chip thể hiện tiêu chí đang lọc (Nếu có) */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <span className="text-[11px] font-medium text-slate-400">
            Đang lọc theo:
          </span>

          {/* Tag Trạng thái */}
          {statusFilter !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
              <span>Trạng thái: {statusMovieLabel(statusFilter)}</span>
              <button
                type="button"
                onClick={() => onStatusFilterChange("ALL")}
                className="hover:text-rose-500 transition-colors ml-1"
              >
                <X size={12} />
              </button>
            </span>
          )}

          {/* Tag Thể loại */}
          {genreFilter !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Tag size={12} />
              <span>Thể loại: {selectedGenre?.name || genreFilter}</span>
              <button
                type="button"
                onClick={() => onGenreFilterChange("ALL")}
                className="hover:text-rose-500 transition-colors ml-1"
              >
                <X size={12} />
              </button>
            </span>
          )}

          {/* Tag Độ tuổi */}
          {ageRatingFilter !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
              <ShieldAlert size={12} />
              <span>Độ tuổi: {ageRatingFilter}</span>
              <button
                type="button"
                onClick={() => onAgeRatingFilterChange("ALL")}
                className="hover:text-rose-500 transition-colors ml-1"
              >
                <X size={12} />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Modal Lọc Nâng Cao */}
      <MovieFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        initialValues={{
          status: statusFilter,
          genreId: genreFilter,
          ageRating: ageRatingFilter,
          year: yearFilter,
          country: countryFilter,
          quality: qualityFilter,
          audioTrack: audioTrackFilter,
        }}
        genres={genres}
        onApply={handleApplyModal}
        onReset={onReset}
      />
    </div>
  );
};
import { statusMovieLabel } from "../../../utils/statusMovieLabels";
