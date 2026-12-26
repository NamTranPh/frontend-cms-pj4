import React from "react";
import { RotateCcw } from "lucide-react";
import { Select } from "../../../components/ui/Select";
import { SearchInput } from "../../../components/ui/SearchInput";

export interface UserFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const roleOptions = [
  { value: "ALL", label: "Tất cả vai trò" },
  { value: "ADMIN", label: "Quản trị viên" },
  { value: "USER", label: "Người dùng" },
];

const statusOptions = [
  { value: "ALL", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Đang hoạt động" },
  { value: "BANNED", label: "Đã bị khóa" },
];

export const UserFilterBar: React.FC<UserFilterBarProps> = ({
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  onReset,
  hasActiveFilters,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-4 shadow-sm transition-colors lg:flex-row lg:items-center lg:justify-between">
      <div className="flex-1">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Tìm tên hoặc email người dùng..."
          aria-label="Tìm tên hoặc email người dùng"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="min-w-36 flex-1 sm:flex-none sm:w-44">
          <Select
            options={roleOptions}
            value={roleFilter}
            onChange={(e) => onRoleFilterChange(e.target.value)}
          />
        </div>

        <div className="min-w-36 flex-1 sm:flex-none sm:w-40">
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="p-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors flex items-center gap-1 cursor-pointer"
            title="Đặt lại bộ lọc"
          >
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Đặt lại</span>
          </button>
        )}
      </div>
    </div>
  );
};
