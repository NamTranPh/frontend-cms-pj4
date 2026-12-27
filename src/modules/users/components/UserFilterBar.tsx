import React from "react";
import { RotateCcw } from "lucide-react";
import { Select } from '../../../components/ui/Select';
import { SearchInput } from "../../../components/ui/SearchInput";
import { CreatedAtSort, type CreatedAtSortValue } from "../../../components/ui/Sort";

export interface UserFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  sort: CreatedAtSortValue;
  onSortChange: (value: CreatedAtSortValue) => void;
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
  sort,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-4 shadow-sm transition-colors lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Tìm tên hoặc email người dùng..."
          aria-label="Tìm tên hoặc email người dùng"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <CreatedAtSort value={sort} onChange={onSortChange} />
        <div className="min-w-36 flex-1 sm:w-44 sm:flex-none"><Select options={roleOptions} value={roleFilter} onChange={(event) => onRoleFilterChange(event.target.value)} /></div>
        <div className="min-w-36 flex-1 sm:w-40 sm:flex-none"><Select options={statusOptions} value={statusFilter} onChange={(event) => onStatusFilterChange(event.target.value)} /></div>

          {hasActiveFilters && <button
            type="button"
            onClick={onReset}
            className="min-h-11 sm:min-h-10 px-3 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-cyan-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
            title="Đặt lại bộ lọc"
          >
            <RotateCcw size={15} />
            <span>Đặt lại</span>
          </button>}
      </div>
    </div>
  );
};
