import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { DashboardDateRangePicker } from "../../../components/ui/DateRangePicker";
import { useProfile } from "../../profile/hooks/useProfile";
import { adminUserService } from "../../users/services/adminUserService";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import type { AdminUser } from "../../users/types/user.types";
import { DashboardMetrics } from "../components/DashboardMetrics";
import { RecentReportsSection } from "../components/RecentReportsSection";
import { RecentUsersSection } from "../components/RecentUsersSection";

type DashboardPeriod = "WEEK" | "MONTH" | "QUARTER";
type DateRange = { fromDate?: string; toDate?: string };

const localDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function periodRange(period: DashboardPeriod): DateRange {
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let start: Date;

  if (period === "WEEK") {
    start = new Date(end);
    start.setDate(end.getDate() - ((end.getDay() + 6) % 7) - 77);
  } else if (period === "QUARTER") {
    start = new Date(
      end.getFullYear(),
      Math.floor(end.getMonth() / 3) * 3 - 9,
      1,
    );
  } else {
    start = new Date(end.getFullYear(), end.getMonth() - 11, 1);
  }

  return { fromDate: localDate(start), toDate: localDate(end) };
}

export const DashboardPage = () => {
  const { profile } = useProfile();
  const [period, setPeriod] = useState<DashboardPeriod>("MONTH");
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    periodRange("MONTH"),
  );
  const [refreshKey, setRefreshKey] = useState(0);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const requestId = useRef(0);

  const todayLabel = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const loadUsers = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setUsersLoading(true);
    setUsersError("");
    try {
      const result = await adminUserService.getUsers({
        page: 1,
        limit: 30,
        sortBy: "createdAt",
        sortDir: "desc",
      });
      if (currentRequest === requestId.current) setUsers(result.items || []);
    } catch (error) {
      if (currentRequest === requestId.current) {
        setUsersError(
          getFriendlyErrorMessage(error, "Không thể tải người dùng mới."),
        );
      }
    } finally {
      if (currentRequest === requestId.current) setUsersLoading(false);
    }
  }, [refreshKey]);

  useEffect(() => {
    void loadUsers();
    return () => {
      requestId.current++;
    };
  }, [loadUsers]);

  return (
    <div className="min-w-0 w-full space-y-6">
      <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Chào mừng{" "}
            <span className="font-black text-[#00A6FF] drop-shadow-[0_0_12px_rgba(0,166,255,0.24)] dark:text-[#00F0FF] dark:drop-shadow-[0_0_12px_rgba(0,240,255,0.4)]">
              {profile?.name || profile?.email || "Admin"}
            </span>{" "}
            đến với hệ thống quản trị
          </h1>
          <p className="mt-1.5 flex items-center gap-2 text-sm capitalize text-slate-600 dark:text-slate-400">
            <CalendarDays
              size={15}
              className="text-blue-700 dark:text-sky-300"
              aria-hidden="true"
            />
            {todayLabel}
          </p>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Khung thời gian"
            className="flex h-10 items-center rounded-lg border border-[var(--cms-border)] bg-[var(--cms-surface)] p-1"
          >
            {(
              [
                { value: "WEEK", label: "Tuần" },
                { value: "MONTH", label: "Tháng" },
                { value: "QUARTER", label: "Quý" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={period === option.value}
                onClick={() => {
                  setPeriod(option.value);
                  setDateRange(periodRange(option.value));
                }}
                className={`min-h-8 rounded-md px-2.5 text-xs font-semibold transition-colors ${period === option.value ? "bg-cyan-600 text-white dark:bg-cyan-400 dark:text-slate-950" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <DashboardDateRangePicker value={dateRange} onChange={setDateRange} />
          <RefreshButton
            onClick={() => setRefreshKey((value) => value + 1)}
            aria-label="Làm mới các danh sách Dashboard"
          />
        </div>
      </div>

      <DashboardMetrics />

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <RecentUsersSection
          users={users}
          loading={usersLoading}
          error={usersError}
          onRetry={() => void loadUsers()}
        />
        <RecentReportsSection key={refreshKey} />
      </div>
    </div>
  );
};
