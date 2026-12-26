import { useCallback, useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { useProfile } from "../../profile/hooks/useProfile";
import { adminPaymentService } from "../../payments/services/adminPaymentService";
import type { AdminPaymentStatistics } from "../../payments/types/payment.types";
import { adminUserService } from "../../users/services/adminUserService";
import type { AdminUser } from "../../users/types/user.types";
import { DashboardMetrics } from "../components/DashboardMetrics";
import { DashboardDateRangePicker } from "../components/DashboardDateRangePicker";
import { RecentUsersSection } from "../components/RecentUsersSection";
import { RevenueSection } from "../components/RevenueSection";
import { ViewsSection } from "../components/ViewsSection";
import { ContentStatusSection } from "../components/ContentStatusSection";
import { RecentReportsSection } from "../components/RecentReportsSection";
import { TopMoviesSection } from "../components/TopMoviesSection";
import { dashboardService } from "../services/dashboardService";
import type { StatisticsResult } from "../types/dashboard.types";

type DateRange = { fromDate?: string; toDate?: string };

export const DashboardPage = () => {
  const { profile } = useProfile();
  const [applied, setApplied] = useState<DateRange>({});
  const [summary, setSummary] = useState<StatisticsResult | null>(null);
  const [payments, setPayments] = useState<AdminPaymentStatistics | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [paymentsError, setPaymentsError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const todayLabel = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    setSummaryError("");
    try {
      setSummary(await dashboardService.getStatistics(applied));
    } catch (error) {
      setSummaryError(
        error instanceof Error
          ? error.message
          : "Không thể tải số liệu tổng quan.",
      );
    } finally {
      setSummaryLoading(false);
    }
  }, [applied, refreshKey]);

  const loadPayments = useCallback(async () => {
    setPaymentsLoading(true);
    setPaymentsError("");
    try {
      setPayments(
        await adminPaymentService.getStatistics(
          applied.fromDate,
          applied.toDate,
        ),
      );
    } catch (error) {
      setPaymentsError(
        error instanceof Error
          ? error.message
          : "Không thể tải thống kê doanh thu.",
      );
    } finally {
      setPaymentsLoading(false);
    }
  }, [applied, refreshKey]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError("");
    try {
      const result = await adminUserService.getUsers({ page: 1, limit: 20 });
      setUsers(
        [...(result.items || [])]
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
          .slice(0, 30),
      );
    } catch (error) {
      setUsersError(
        error instanceof Error
          ? error.message
          : "Không thể tải người dùng mới.",
      );
    } finally {
      setUsersLoading(false);
    }
  }, [refreshKey]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);
  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);
  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  return (
    <div className="space-y-6">
      <div className="hidden lg:flex lg:flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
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
        <div className="flex items-center justify-center gap-2">
          <DashboardDateRangePicker
            value={applied}
            onChange={(range) => {
              setApplied(range);
            }}
          />
          <RefreshButton onClick={() => setRefreshKey((value) => value + 1)} aria-label="Làm mới dashboard" />
        </div>
      </div>
      {summaryError && (
        <p
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200 hover:cursor-pointer"
        >
          {summaryError}
          <button
            type="button"
            onClick={() => void loadSummary()}
            className="ml-2 underline"
          >
            Tải lại trang
          </button>
        </p>
      )}

      <DashboardMetrics data={summary} loading={summaryLoading} />
      <div id="views" className="grid min-w-0 scroll-mt-24 gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <ViewsSection data={summary} loading={summaryLoading} />
        <ContentStatusSection />
      </div>
      <TopMoviesSection />
      <RevenueSection
        stats={payments}
        loading={paymentsLoading}
        error={paymentsError}
        onRetry={() => void loadPayments()}
      />
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <RecentUsersSection
          users={users}
          loading={usersLoading}
          error={usersError}
          onRetry={() => void loadUsers()}
        />
        <RecentReportsSection />
      </div>
    </div>
  );
};
