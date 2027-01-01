import { useCallback, useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/Button";
import { Avatar } from "../../../components/ui/Avatar";
import { ROUTES } from "../../../config/routes.config";
import { adminReportService } from "../../reports/services/adminReportService";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import {
  reasonLabels,
  targetLabels,
  type AdminReport,
} from "../../reports/types/report.types";
import { ReportDetailDrawer } from "../../reports/components/ReportDetailDrawer";
import { DashboardSection, SectionState } from "./DashboardShared";

export function RecentReportsSection() {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<AdminReport | null>(null);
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
    <>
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
          <div className="notification-scrollbar max-h-80 overflow-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50 text-xs uppercase tracking-wide text-slate-400 dark:bg-[#16213a]">
                <tr className="border-b border-[var(--cms-border)]">
                  <th scope="col" className="px-4 py-3">Đối tượng</th>
                  <th scope="col" className="px-4 py-3">Lý do / mô tả</th>
                  <th scope="col" className="px-4 py-3">Người gửi</th>
                  <th scope="col" className="px-4 py-3">Thời gian</th>
                  <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cms-border)]">
            {reports.map((report) => (
              <tr
                key={report.id}
                className="hover:bg-sky-50 dark:hover:bg-[#192844]"
              >
                <td className="px-4 py-3"><span className="font-medium text-sky-700 dark:text-cyan-300">{targetLabels[report.targetType]}</span><span className="mt-1 block max-w-40 truncate font-mono text-xs text-slate-400" title={report.targetId}>{report.targetId}</span></td>
                <td className="max-w-64 px-4 py-3"><strong className="font-medium text-slate-900 dark:text-slate-100">{reasonLabels[report.reason]}</strong><span className="mt-1 block max-w-64 truncate text-xs text-slate-400" title={report.description || "Không có mô tả"}>{report.description || "Không có mô tả"}</span></td>
                <td className="px-4 py-3"><div className="flex min-w-40 items-center gap-2.5"><Avatar src={report.reporterAvatarUrl} name={report.reporterName || report.reporterId} size="sm" shape="circle" /><div className="min-w-0"><p className="max-w-40 truncate text-sm font-semibold text-slate-800 dark:text-slate-100" title={report.reporterName || report.reporterId}>{report.reporterName || "Người dùng"}</p><p className="max-w-40 truncate text-xs text-slate-400" title={report.reporterId}>ID: {report.reporterId.slice(0, 8)}…</p></div></div></td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                  {new Date(report.createdAt).toLocaleString("vi-VN")}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(report)} aria-label={`Xem báo cáo của ${report.reporterName || "người dùng"}`} title="Xem chi tiết">
                    <Eye size={16} aria-hidden="true" />
                  </Button>
                </td>
              </tr>
            ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="flex items-center justify-center text-sm text-slate-500">
            Không có báo cáo chờ xử lý.
          </p>
        )}
      </SectionState>
    </DashboardSection>
    <ReportDetailDrawer report={selected} onClose={() => setSelected(null)} onResolve={async (report, status, note) => {
      await adminReportService.resolve(report.id, status, note);
      setSelected(null);
      await load();
    }} busy={false} />
    </>
  );
}
