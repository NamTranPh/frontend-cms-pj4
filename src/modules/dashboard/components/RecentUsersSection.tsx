import { useState } from "react";
import { Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../config/routes.config";
import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import { UserDetailDrawer } from "../../users/components/UserDetailDrawer";
import type { AdminUser } from "../../users/types/user.types";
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
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  return (
    <>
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
            <div className="notification-scrollbar max-h-80 overflow-auto">
              <table className="w-full min-w-[630px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-[var(--cms-surface)] text-xs uppercase text-slate-500 dark:text-slate-400">
                  <tr className="border-b border-[var(--cms-border)]">
                    <th scope="col" className="py-2 pr-3 font-semibold">
                      Người dùng
                    </th>
                    <th scope="col" className="px-2 py-2 font-semibold">
                      Trạng thái
                    </th>
                    <th scope="col" className="px-2 py-2 font-semibold">
                      Tài khoản
                    </th>
                    <th scope="col" className="px-2 py-2 font-semibold">
                      Ngày tham gia
                    </th>
                    <th
                      scope="col"
                      className="py-2 pl-2 text-right font-semibold"
                    >
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cms-border)]">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar
                            src={user.profileUrl}
                            name={user.name || user.email}
                            size="md"
                            shape="circle"
                          />
                          <div className="min-w-0">
                            <p className="max-w-40 truncate font-semibold text-slate-900 dark:text-slate-100">
                              {user.name || "Chưa có tên"}
                            </p>
                            <p
                              className="max-w-40 truncate text-xs text-slate-500 dark:text-slate-400"
                              title={user.email}
                            >
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2.5">
                        <Badge
                          variant={
                            user.accountStatus === "ACTIVE"
                              ? "success"
                              : "default"
                          }
                          size="sm"
                          dot
                        >
                          {user.accountStatus === "ACTIVE"
                            ? "Hoạt động"
                            : "Ngừng hoạt động"}
                        </Badge>
                      </td>
                      <td className="px-2 py-2.5">
                        <Badge
                          variant={user.isBanned ? "danger" : "success"}
                          size="sm"
                          dot
                        >
                          {user.isBanned ? "Đã khóa" : "Bình thường"}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-2 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString("vi-VN")
                          : "—"}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          aria-label={`Xem chi tiết ${user.name || user.email}`}
                          title="Xem chi tiết"
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                        >
                          <Eye size={16} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-center text-slate-500 dark:text-slate-400">
              Chưa có tài khoản nào để hiển thị.
            </p>
          )}
        </SectionState>
      </DashboardSection>
      <UserDetailDrawer
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        user={selectedUser}
      />
    </>
  );
}
