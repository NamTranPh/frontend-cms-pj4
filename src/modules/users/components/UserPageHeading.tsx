import { RefreshButton } from "../../../components/ui/RefreshButton";

export function UserPageHeading({
  // totalItems,
  loading,
  onRefresh,
}: {
  totalItems: number;
  loading: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Danh sách người dùng
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Quản lý, theo dõi tài khoản, quyền truy cập và tình trạng hội viên.
        </p>
      </div>
      <div className="flex items-center gap-2 self-start sm:self-auto">
        {/* <span className="rounded-full border border-[var(--cms-border)] bg-[var(--cms-surface)] px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {totalItems.toLocaleString("vi-VN")} tài khoản
        </span> */}
        <RefreshButton onClick={onRefresh} loading={loading} />
      </div>
    </div>
  );
}
