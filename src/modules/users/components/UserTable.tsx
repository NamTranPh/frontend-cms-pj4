import { Crown, Eye, Lock, Unlock } from "lucide-react";
import React from "react";
import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "../../../components/ui/Table";
import type { AdminUser } from "../types/user.types";

export interface UserTableProps {
  users: AdminUser[];
  isLoading: boolean;
  currentAdminId?: string;
  onViewDetail: (user: AdminUser) => void;
  onToggleBan: (user: AdminUser) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  isLoading,
  currentAdminId,
  onViewDetail,
  onToggleBan,
}) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Người dùng</TableHead>
          <TableHead>Gói VIP</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead>Tình trạng tài khoản</TableHead>
          <TableHead>Ngày tham gia</TableHead>
          <TableHead className="text-right">Thao tác</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : users.length === 0 ? (
          <TableEmpty
            colSpan={6}
            title="Không tìm thấy người dùng"
            description="Không có tài khoản nào khớp với từ khóa tìm kiếm hoặc bộ lọc hiện tại."
          />
        ) : (
          users.map((user, index) => {
            const isSelf = user.id === currentAdminId;
            const formattedDate = user.createdAt
              ? new Date(user.createdAt).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : "—";

            return (
              <TableRow
                key={user.id}
                className="cms-data-enter"
                style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={user.profileUrl}
                      name={user.name}
                      size="md"
                      shape="circle"
                    />

                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block text-sm">
                          {user.name}
                        </span>
                        {isSelf && (
                          <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 px-1.5 py-0.2 rounded border border-cyan-200 dark:border-cyan-500/30">
                            Bạn
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400 dark:text-slate-400 block truncate">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  {user.isVip ? (
                    <Badge variant="purple" size="sm">
                      <Crown size={11} />
                      <span>{user.currentPlanName || "VIP"}</span>
                    </Badge>
                  ) : (
                    <Badge variant="default" size="sm">
                      <span>Miễn phí</span>
                    </Badge>
                  )}
                </TableCell>

                <TableCell>
                  <Badge
                    variant={
                      user.accountStatus === "ACTIVE" ? "success" : "default"
                    }
                    size="sm"
                    dot
                  >
                    {user.accountStatus === "ACTIVE"
                      ? "Hoạt động"
                      : "Ngừng hoạt động"}
                  </Badge>
                </TableCell>

                <TableCell>
                  <Badge
                    variant={user.isBanned ? "danger" : "success"}
                    size="sm"
                    dot
                  >
                    {user.isBanned ? "Đã khóa" : "Bình thường"}
                  </Badge>
                </TableCell>

                <TableCell>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formattedDate}
                  </span>
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onViewDetail(user)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Xem chi tiết"
                      aria-label={`Xem chi tiết ${user.name || user.email}`}
                    >
                      <Eye size={16} />
                    </button>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => onToggleBan(user)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          user.isBanned
                            ? "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                            : "text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        }`}
                        title={
                          user.isBanned ? "Mở khóa tài khoản" : "Khóa tài khoản"
                        }
                        aria-label={`${user.isBanned ? "Mở khóa" : "Khóa"} tài khoản ${user.name || user.email}`}
                      >
                        {user.isBanned ? (
                          <Unlock size={16} />
                        ) : (
                          <Lock size={16} />
                        )}
                      </button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
};
