import React, { useState, useEffect, useCallback, useRef } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { adminPlanService } from "../services/adminPlanService";
import type {
  MembershipPlan,
  CreatePlanRequest,
  UpdatePlanRequest,
} from "../types/plan.types";
import { PlanTable } from "../components/PlanTable";
import { PlanFormModal } from "../components/PlanFormModal";
import { PlanPreviewModal } from "../components/PlanPreviewModal";
import { Button } from "../../../components/ui/Button";
import { SearchInput } from "../../../components/ui/SearchInput";
import { Select } from "../../../components/ui/Select";
import { Pagination } from "../../../components/ui/Pagination";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import { useTableUrlParams } from "../../../hooks/useTableUrlParams";
import {
  CreatedAtSort,
  type CreatedAtSortValue,
} from "../../../components/ui/Sort";
import { getErrorPresentation } from "../../../api/errorMessages";

export const AdminPlanPage: React.FC = () => {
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

  const activeFilter = getParam("isActive") || "ALL";
  const sort = (getParam("sortDir") || "") as CreatedAtSortValue;

  // Data states
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const requestId = useRef(0);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preview Modal
  const [previewPlan, setPreviewPlan] = useState<MembershipPlan | null>(null);

  // Delete Confirm
  const [planToDelete, setPlanToDelete] = useState<MembershipPlan | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Tải danh sách gói VIP
  const fetchPlans = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setIsLoading(true);
    try {
      const isActiveParam =
        activeFilter === "TRUE"
          ? true
          : activeFilter === "FALSE"
            ? false
            : undefined;

      const res = await adminPlanService.getPlans({
        page,
        limit,
        search: debouncedSearch || undefined,
        isActive: isActiveParam,
        sortBy: sort ? "createdAt" : undefined,
        sortDir: sort || undefined,
      });

      if (currentRequest !== requestId.current) return;

      setPlans(res.items || []);
      setTotalItems(res.totalItems || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err: unknown) {
      if (currentRequest !== requestId.current) return;
      const message = getFriendlyErrorMessage(err, "Không thể tải danh sách gói VIP.");
      toast.error(message);
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  }, [page, limit, debouncedSearch, activeFilter, sort, toast]);

  useEffect(() => {
    void fetchPlans();
    return () => {
      requestId.current += 1;
    };
  }, [fetchPlans]);

  // Xử lý tạo mới hoặc sửa gói
  const handleFormSubmit = async (
    data: CreatePlanRequest | UpdatePlanRequest,
  ) => {
    setIsSubmitting(true);
    try {
      if (editingPlan) {
        await adminPlanService.updatePlan(
          editingPlan.id,
          data as UpdatePlanRequest,
        );
        toast.success(`Đã cập nhật gói VIP "${data.name}" thành công.`);
      } else {
        await adminPlanService.createPlan(data as CreatePlanRequest);
        toast.success(`Đã tạo mới gói VIP "${data.name}" thành công.`);
      }
      setIsFormOpen(false);
      setEditingPlan(null);
      fetchPlans();
    } catch (err: unknown) {
      const message = getFriendlyErrorMessage(err, "Thao tác không thành công.");
      const presentation = getErrorPresentation(err);
      if (presentation.message) toast.error(presentation.message || message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xử lý xóa gói
  const handleDeleteConfirm = async () => {
    if (!planToDelete) return;
    setIsDeleting(true);
    try {
      await adminPlanService.deletePlan(planToDelete.id);
      toast.success(`Đã vô hiệu hóa gói "${planToDelete.name}" thành công.`);
      setPlanToDelete(null);
      fetchPlans();
    } catch (err: unknown) {
      const message = getFriendlyErrorMessage(err, "Không thể xóa gói VIP.");
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            Quản Lý Gói VIP
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Thiết lập bảng giá, thời hạn và quyền lợi các gói hội viên xem phim
            1080p/4K không quảng cáo.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5"
          >
            <Plus size={16} />
            Tạo gói VIP
          </Button>
          <RefreshButton onClick={fetchPlans} loading={isLoading} />
        </div>
      </div>

      {/* Thanh tìm kiếm & Bộ lọc */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="min-w-0 flex-1">
          <SearchInput
            placeholder="Tìm kiếm gói VIP theo tên..."
            aria-label="Tìm gói VIP"
            value={search}
            onChange={setSearch}
          />
        </div>

        <CreatedAtSort
          value={sort}
          onChange={(value) => setParam("sortDir", value)}
        />
        <div className="w-full sm:w-52 sm:shrink-0">
          <Select
            value={activeFilter}
            onChange={(e) => setParam("isActive", e.target.value)}
            aria-label="Lọc trạng thái gói VIP"
            options={[
              { value: "ALL", label: "Tất cả gói" },
              { value: "TRUE", label: "Đang hiển thị" },
              { value: "FALSE", label: "Đang tạm ẩn" },
            ]}
          />
        </div>
        {(search || activeFilter !== "ALL" || sort) && (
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

      {/* Bảng danh sách gói */}
      <PlanTable
        plans={plans}
        isLoading={isLoading}
        onPreview={(plan) => setPreviewPlan(plan)}
        onEdit={handleOpenEdit}
        onDelete={(plan) => setPlanToDelete(plan)}
      />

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

      {/* Modal Tạo / Sửa gói VIP (Có Live Client Preview 2 cột) */}
      <PlanFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPlan(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingPlan}
        isLoading={isSubmitting}
      />

      {/* Modal Xem trước Client Card */}
      <PlanPreviewModal
        isOpen={Boolean(previewPlan)}
        onClose={() => setPreviewPlan(null)}
        plan={previewPlan}
        onEdit={handleOpenEdit}
      />

      {/* Dialog xác nhận xóa / vô hiệu hóa gói */}
      <ConfirmDialog
        isOpen={Boolean(planToDelete)}
        title="Xác nhận vô hiệu hóa gói VIP"
        description={
          planToDelete
            ? `Bạn có chắc chắn muốn vô hiệu hóa gói "${planToDelete.name}"? Gói này sẽ bị ẩn khỏi trang người xem và hệ thống sẽ xử lý thông báo hoàn tiền cho các thành viên đăng ký (nếu có).`
            : ""
        }
        confirmText="Vô hiệu hóa gói"
        cancelText="Hủy bỏ"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setPlanToDelete(null)}
      />
    </div>
  );
};
