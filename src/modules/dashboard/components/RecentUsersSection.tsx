import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../config/routes.config";
import type { AdminUser } from "../../users/types/user.types";
import { statusMovieLabel } from "../../../utils/statusMovieLabels";
import { DashboardSection, SectionState } from "./DashboardShared";

export function RecentUsersSection({
  users,
  loading,
  error,
  onRetry,
}: {
  users: AdminUser[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  return (
    <DashboardSection
      title="Người dùng mới"
      detail="Danh sách 30 người dùng mới nhất"
      action={
        <Link
          to={ROUTES.ADMIN.USERS}
          className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
        >
          Xem thêm
        </Link>
      }
    >
      <SectionState loading={loading} error={error} onRetry={onRetry}>
        {users.length ? (
          <div className="max-h-80 divide-y divide-[var(--cms-border)] overflow-auto">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex min-w-0 items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-sky-200">
                  {user.profileUrl ? (
                    <img
                      src={user.profileUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (user.name || user.email).slice(0, 1).toUpperCase()
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {user.name || "Chưa có tên"}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user.email}
                  </p>
                </div>
                <span className="shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">
                  {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                  <span className="mt-0.5 block">
                    {user.isBanned
                      ? "Bị khóa"
                      : statusMovieLabel(user.accountStatus, "Hoạt động")}
                  </span>
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Chưa có tài khoản nào để hiển thị.
          </p>
        )}
      </SectionState>
    </DashboardSection>
  );
}
