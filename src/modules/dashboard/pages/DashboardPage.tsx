import { useCallback, useEffect, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";
import { useProfile } from "../../profile/hooks/useProfile";
import { adminPaymentService } from "../../payments/services/adminPaymentService";
import type { AdminPaymentStatistics } from "../../payments/types/payment.types";
import { adminUserService } from "../../users/services/adminUserService";
import type { AdminUser } from "../../users/types/user.types";
import { DashboardMetrics } from "../components/DashboardMetrics";
import { DashboardDateRangePicker } from "../components/DashboardDateRangePicker";
import { OperationsSection } from "../components/OperationsSection";
import { RecentUsersSection } from "../components/RecentUsersSection";
import { RevenueSection } from "../components/RevenueSection";
import { ViewsSection } from "../components/ViewsSection";
import { dashboardService } from "../services/dashboardService";
import type { AdminDashboardResult } from "../types/dashboard.types";

type DateRange = { fromDate?: string; toDate?: string };

export const DashboardPage = () => {
  const { profile } = useProfile();
  const [applied, setApplied] = useState<DateRange>({});
  const [summary, setSummary] = useState<AdminDashboardResult | null>(null);
  const [payments, setPayments] = useState<AdminPaymentStatistics | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [paymentsError, setPaymentsError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [dateError, setDateError] = useState("");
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
      setSummary(await dashboardService.getDashboard(applied));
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
          .slice(0, 5),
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
    <main className="space-y-6">
      <header className="flex flex-col gap-4 pb-4 lg:flex-row lg:items-end lg:justify-between">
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
        <div className="flex flex-wrap items-center gap-2">
          <DashboardDateRangePicker
            value={applied}
            onChange={(range) => {
              setDateError("");
              setApplied(range);
            }}
          />
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            title="Làm mới"
            aria-label="Làm mới dashboard"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:border-violet-500 hover:bg-violet-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-violet-950/30"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </header>
      {dateError && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
          {dateError}
        </p>
      )}
      {summaryError && (
        <p
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {summaryError}
          <button
            type="button"
            onClick={() => void loadSummary()}
            className="ml-2 underline"
          >
            Tải lại tổng quan
          </button>
        </p>
      )}

      <DashboardMetrics data={summary} loading={summaryLoading} />
      <div className="grid min-w-0 gap-4 xl:grid-cols-12">
        <RevenueSection
          stats={payments}
          loading={paymentsLoading}
          error={paymentsError}
          onRetry={() => void loadPayments()}
        />
        <ViewsSection data={summary} loading={summaryLoading} />
        <RecentUsersSection
          users={users}
          loading={usersLoading}
          error={usersError}
          onRetry={() => void loadUsers()}
        />
        <OperationsSection data={summary} loading={summaryLoading} />
      </div>
    </main>
  );
};
