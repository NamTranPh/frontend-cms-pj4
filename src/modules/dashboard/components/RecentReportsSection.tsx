import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../config/routes.config";
import { adminReportService } from "../../reports/services/adminReportService";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import {
  reasonLabels,
  targetLabels,
  type AdminReport,
} from "../../reports/types/report.types";
import { DashboardSection, SectionState } from "./DashboardShared";

export function RecentReportsSection() {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const page = await adminReportService.list({
        page: 1,
        limit: 10,
        status: "PENDING",
      });
      setReports(page.items ?? []);
    } catch (cause) {
      setError(
        getFriendlyErrorMessage(cause, "Không thể tải báo cáo."),
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <DashboardSection
      title="Báo cáo chờ gần đây"
      detail="Danh sách 10 báo cáo gần nhất"
      action={
        <Link
          to={ROUTES.ADMIN.REPORTS}
          className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
        >
          Xem thêm
        </Link>
      }
    >
      <SectionState loading={loading} error={error} onRetry={() => void load()}>
        {reports.length ? (
          <div className="max-h-80 divide-y divide-[var(--cms-border)] overflow-auto">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {targetLabels[report.targetType]} ·{" "}
                    {reasonLabels[report.reason]}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(report.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>
                <span className="text-xs text-amber-700 dark:text-amber-300">
                  Chờ xử lý
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="flex items-center justify-center text-sm text-slate-500">
            Không có báo cáo chờ xử lý.
          </p>
        )}
      </SectionState>
    </DashboardSection>
  );
}
