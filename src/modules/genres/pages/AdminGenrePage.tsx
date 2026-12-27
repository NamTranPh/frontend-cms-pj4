import React, { useState, useEffect, useCallback, useRef } from "react";
import { getErrorPresentation } from "../../../api/errorMessages";
import { Plus, RotateCcw } from "lucide-react";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { DataUpdatingStatus } from "../../../components/ui/DataUpdatingStatus";
import { adminGenreService } from "../services/adminGenreService";
import type {
  GenreItem,
  CreateGenreRequest,
  UpdateGenreRequest,
  GenreStatus,
} from "../types/genre.types";
import { GenreTable } from "../components/GenreTable";
import { GenreFormModal } from "../components/GenreFormModal";
import { Button } from "../../../components/ui/Button";
import { SearchInput } from "../../../components/ui/SearchInput";
import { Select } from "../../../components/ui/Select";
import { Pagination } from "../../../components/ui/Pagination";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback";
import { useTableUrlParams } from "../../../hooks/useTableUrlParams";
import {
  CreatedAtSort,
  type CreatedAtSortValue,
} from "../../../components/ui/Sort";

export const AdminGenrePage: React.FC = () => {
  const toast = useToast();

  const {
    page,
    limit,
    search,
    debouncedSearch,
    setSearch,
    setPage,
    setLimit,
    setParam,
    getParam,
    resetFilters,
  } = useTableUrlParams({ defaultPage: 1, defaultLimit: 10, debounceMs: 400 });

  const statusFilter = (getParam("status") as GenreStatus | "ALL") || "ALL";
  const sort = (getParam("sortDir") || "") as CreatedAtSortValue;

  // State dữ liệu
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const requestId = useRef(0);

  // State Modal Form & Confirm Delete
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGenre, setEditingGenre] = useState<GenreItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [genreToDelete, setGenreToDelete] = useState<GenreItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Tải danh sách thể loại
  const fetchGenres = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setIsLoading(true);
    try {
      const res = await adminGenreService.getGenres({
        page,
        limit,
        search: debouncedSearch || undefined,
        status: statusFilter,
        sortBy: sort ? "createdAt" : undefined,
        sortDir: sort || undefined,
      });

      if (currentRequest !== requestId.current) return;

      setGenres(res.items || []);
      setTotalItems(res.totalItems || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err: unknown) {
      if (currentRequest !== requestId.current) return;
      const message =
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách thể loại.";
      toast.error(message);
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, sort, toast]);

  useEffect(() => {
    void fetchGenres();
    return () => {
      requestId.current += 1;
    };
  }, [fetchGenres]);

  // Xử lý tạo mới hoặc cập nhật
  const handleFormSubmit = async (
    data: CreateGenreRequest | UpdateGenreRequest,
  ) => {
    setIsSubmitting(true);
    try {
      if (editingGenre) {
        await adminGenreService.updateGenre(
          editingGenre.id,
          data as UpdateGenreRequest,
        );
        toast.success(`Đã cập nhật thể loại "${data.name}" thành công.`);
      } else {
        await adminGenreService.createGenre(data as CreateGenreRequest);
        toast.success(`Đã tạo thể loại "${data.name}" thành công.`);
      }
      setIsFormOpen(false);
      setEditingGenre(null);
      fetchGenres();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Thao tác không thành công.";
      if (getErrorPresentation(err).message) toast.error(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xử lý xóa mềm thể loại
  const handleDeleteConfirm = async () => {
    if (!genreToDelete) return;
    setIsDeleting(true);
    try {
      await adminGenreService.deleteGenre(genreToDelete.id);
      toast.success(`Đã xóa thể loại "${genreToDelete.name}" thành công.`);
      setGenreToDelete(null);
      fetchGenres();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Không thể xóa thể loại.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingGenre(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (genre: GenreItem) => {
    setEditingGenre(genre);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            Quản Lý Thể Loại Phim
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Quản lý danh mục các thể loại, gán icon trực quan để phim lựa chọn
            và hiển thị trên Web Client.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            size="md"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5"
          >
            <Plus size={16} />
            Thêm thể loại
          </Button>
          <RefreshButton onClick={fetchGenres} loading={isLoading} />
        </div>
      </div>

      {/* Thanh bộ lọc & Tìm kiếm */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="min-w-0 flex-1">
          <SearchInput
            placeholder="Tìm theo tên thể loại, slug..."
            aria-label="Tìm thể loại"
            value={search}
            onChange={setSearch}
          />
        </div>

        <CreatedAtSort
          value={sort}
          onChange={(value) => setParam("sortDir", value)}
        />
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="min-w-44 flex-1 sm:w-48 sm:flex-none">
            <Select
              value={statusFilter}
              onChange={(e) => setParam("status", e.target.value)}
              aria-label="Lọc trạng thái thể loại"
              options={[
                { value: "ALL", label: "Tất cả trạng thái" },
                { value: "ACTIVE", label: "Hoạt động" },
                { value: "INACTIVE", label: "Ngừng hoạt động" },
              ]}
            />
          </div>
        </div>
        {(search || statusFilter !== "ALL" || sort) && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={resetFilters}
          >
            <RotateCcw size={15} /> Đặt lại
          </Button>
        )}
      </div>

      {/* Bảng dữ liệu thể loại */}
      <div aria-busy={isLoading} className="relative">
        {isLoading && genres.length > 0 && (
          <DataUpdatingStatus label="Đang cập nhật thể loại" />
        )}
        <GenreTable
          genres={genres}
          isLoading={isLoading && genres.length === 0}
          onEdit={handleOpenEdit}
          onDelete={(genre) => setGenreToDelete(genre)}
        />
      </div>

      {/* Phân trang */}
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

      {/* Modal Thêm / Chỉnh sửa thể loại */}
      <GenreFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingGenre(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingGenre}
        isLoading={isSubmitting}
      />

      {/* Dialog xác nhận xóa mềm */}
      <ConfirmDialog
        isOpen={Boolean(genreToDelete)}
        title="Xác nhận xóa thể loại"
        description={
          genreToDelete
            ? `Bạn có chắc chắn muốn xóa thể loại "${genreToDelete.name}"? Hành động này sẽ chuyển trạng thái thể loại sang đã xóa.`
            : ""
        }
        confirmText="Xóa thể loại"
        cancelText="Hủy bỏ"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setGenreToDelete(null)}
      />
    </div>
  );
};
