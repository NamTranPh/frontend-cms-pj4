import { fetchClient } from "../../../api/fetchClient";
import type { PageResult } from "../../../types/common.types";
import type {
  AdminReport,
  ReportFilters,
  ReportStatus,
} from "../types/report.types";

export const adminReportService = {
  getReport(id: string): Promise<AdminReport> {
    return fetchClient<AdminReport>(`/admin/reports/${encodeURIComponent(id)}`);
  },
  list(filters: ReportFilters): Promise<PageResult<AdminReport>> {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== "") query.set(key, String(value));
    }
    return fetchClient<PageResult<AdminReport>>(`/admin/reports?${query}`);
  },
  resolve(
    id: string,
    status: Exclude<ReportStatus, "PENDING">,
    adminNote: string,
  ): Promise<AdminReport> {
    return fetchClient<AdminReport>(
      `/admin/reports/${encodeURIComponent(id)}/resolve`,
      {
        method: "PATCH",
        body: JSON.stringify({ status, adminNote: adminNote.trim() || null }),
      },
    );
  },
};
