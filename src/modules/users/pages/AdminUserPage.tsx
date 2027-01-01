import React, { useState, useEffect, useCallback, useRef } from "react";
import { UserPageHeading } from "../components/UserPageHeading";
import { DataUpdatingStatus } from "../../../components/ui/DataUpdatingStatus";
import { UserOverview } from "../components/UserOverview";
import { adminUserService } from "../services/adminUserService";
import type { AdminUser, AdminUserStatistics } from "../types/user.types";
import { UserTable } from "../components/UserTable";
import { UserFilterBar } from "../components/UserFilterBar";
import { UserDetailDrawer } from "../components/UserDetailDrawer";
import { Pagination } from "../../../components/ui/Pagination";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback";
import { useProfile } from "../../profile/hooks/useProfile";
import { useTableUrlParams } from "../../../hooks/useTableUrlParams";
import type { CreatedAtSortValue } from "../../../components/ui/Sort";

export const AdminUserPage: React.FC = () => {
  const toast = useToast();
  const { profile: currentAdmin } = useProfile();

  // Quản lý URL params (page, limit, search debounce, status)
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

  const statusFilter = getParam("status") || "ALL";
  const sort = (getParam("sortDir") || "") as CreatedAtSortValue;

  // State dữ liệu
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [statistics, setStatistics] = useState<AdminUserStatistics | null>(
    null,
  );
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [statisticsError, setStatisticsError] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const requestId = useRef(0);
  const statisticsRequestId = useRef(0);

  const fetchStatistics = useCallback(async () => {
    const currentRequest = ++statisticsRequestId.current;
    setStatisticsLoading(true);
    setStatisticsError("");
    try {
      const result = await adminUserService.getStatistics();
      if (currentRequest === statisticsRequestId.current) setStatistics(result);
    } catch (error) {
      if (currentRequest === statisticsRequestId.current) {
        setStatistics(null);
        setStatisticsError(
          error instanceof Error
            ? error.message
            : "Không thể tải thống kê người dùng.",
        );
      }
    } finally {
      if (currentRequest === statisticsRequestId.current) {
        setStatisticsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchStatistics();
    return () => {
      statisticsRequestId.current += 1;
    };
  }, [fetchStatistics]);

  // State Drawer & ConfirmDialog
  const [selectedUserForDrawer, setSelectedUserForDrawer] =
    useState<AdminUser | null>(null);
  const [userToToggleBan, setUserToToggleBan] = useState<AdminUser | null>(
    null,
  );
  const [isBanningLoading, setIsBanningLoading] = useState(false);

  // Gọi API lấy danh sách người dùng khi người dùng bấm nút Làm mới thủ công
  const fetchUsers = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setIsLoading(true);
    try {
      const res = await adminUserService.getUsers({
        page,
        limit,
        search: debouncedSearch || undefined,
        sortBy: sort ? "createdAt" : undefined,
        sortDir: sort || undefined,
      });
      if (currentRequest !== requestId.current) return;

      let items = res.items || [];
      if (statusFilter !== "ALL") {
        items = items.filter((u) =>
          statusFilter === "BANNED" ? u.isBanned : !u.isBanned,
        );
      }

      setUsers(items);
      setTotalItems(res.totalItems || items.length);
      setTotalPages(
        res.totalPages ||
          Math.ceil((res.totalItems || items.length) / limit) ||
          1,
      );
    } catch (err: unknown) {
      if (currentRequest !== requestId.current) return;
      const msg =
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách người dùng";
      toast.error(msg, "Lỗi kết nối");
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, sort, toast]);

  useEffect(() => {
    void fetchUsers();
    return () => {
      requestId.current += 1;
    };
  }, [fetchUsers]);

  const handleViewDetail = (user: AdminUser) => {
    setSelectedUserForDrawer(user);
  };

  // Mở hộp thoại xác nhận Khóa / Mở khóa
  const handlePromptToggleBan = (user: AdminUser) => {
    setUserToToggleBan(user);
  };

  // Thực hiện Khóa / Mở khóa tài khoản
  const handleConfirmToggleBan = async () => {
    if (!userToToggleBan) return;

    setIsBanningLoading(true);
    const targetBanned = !userToToggleBan.isBanned;

    try {
      await adminUserService.toggleBan(userToToggleBan.id, {
        banned: targetBanned,
      });

      // Cập nhật state cục bộ ngay lập tức để UI mượt mà
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userToToggleBan.id ? { ...u, isBanned: targetBanned } : u,
        ),
      );

      if (
        selectedUserForDrawer &&
        selectedUserForDrawer.id === userToToggleBan.id
      ) {
        setSelectedUserForDrawer((prev) =>
          prev ? { ...prev, isBanned: targetBanned } : null,
        );
      }

      const actionName = targetBanned ? "Khóa" : "Mở khóa";
      toast.success(
        `Đã ${actionName.toLowerCase()} tài khoản "${userToToggleBan.name}" thành công!`,
        "Thành công",
      );
      setUserToToggleBan(null);
      void fetchStatistics();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Thao tác khóa/mở khóa thất bại";
      toast.error(msg, "Lỗi");
    } finally {
      setIsBanningLoading(false);
    }
  };

  const hasActiveFilters = Boolean(
    search || (statusFilter && statusFilter !== "ALL") || sort,
  );
  const handleRefresh = async () => {
    await Promise.all([fetchUsers(), fetchStatistics()]);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <UserPageHeading
        totalItems={totalItems}
        loading={isLoading || statisticsLoading}
        onRefresh={() => void handleRefresh()}
      />
      <UserOverview
        statistics={statistics}
        loading={statisticsLoading}
        error={statisticsError}
        onRetry={() => void fetchStatistics()}
      />

      <UserFilterBar
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={(value) => {
          setParam("sortDir", value);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => setParam("status", val)}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <section
        aria-label="Danh sách tài khoản"
        aria-busy={isLoading}
        className="relative space-y-4"
      >
        {isLoading && users.length > 0 && (
          <DataUpdatingStatus label="Đang cập nhật người dùng" />
        )}
        <UserTable
          users={users}
          isLoading={isLoading && users.length === 0}
          currentAdminId={currentAdmin?.id}
          onViewDetail={handleViewDetail}
          onToggleBan={handlePromptToggleBan}
        />

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </section>

      <UserDetailDrawer
        isOpen={Boolean(selectedUserForDrawer)}
        onClose={() => setSelectedUserForDrawer(null)}
        user={selectedUserForDrawer}
        onToggleBan={handlePromptToggleBan}
        isCurrentAdmin={selectedUserForDrawer?.id === currentAdmin?.id}
      />

      <ConfirmDialog
        isOpen={Boolean(userToToggleBan)}
        onClose={() => setUserToToggleBan(null)}
        onConfirm={handleConfirmToggleBan}
        isLoading={isBanningLoading}
        variant={userToToggleBan?.isBanned ? "warning" : "danger"}
        title={
          userToToggleBan?.isBanned
            ? `Mở khóa tài khoản "${userToToggleBan?.name}"?`
            : `Khóa tài khoản "${userToToggleBan?.name}"?`
        }
        description={
          userToToggleBan?.isBanned ? (
            <span>
              Người dùng này sẽ được phép đăng nhập lại và tiếp tục sử dụng các
              dịch vụ xem phim trên hệ thống.
            </span>
          ) : (
            <span>
              Tài khoản này sẽ bị thu hồi toàn bộ phiên đăng nhập lập tức và
              không thể truy cập vào hệ thống cho đến khi được mở khóa.
            </span>
          )
        }
        confirmText={userToToggleBan?.isBanned ? "Mở Khóa" : "Khóa Tài Khoản"}
        cancelText="Hủy bỏ"
      />
    </div>
  );
};
