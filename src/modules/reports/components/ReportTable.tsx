import { Eye, Flag } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Avatar } from '../../../components/ui/Avatar';
import type { AdminReport } from '../types/report.types';
import { reasonLabels, statusLabels, targetLabels } from '../types/report.types';

type Props = { reports: AdminReport[]; loading: boolean; onOpen: (report: AdminReport) => void };

export function ReportTable({ reports, loading, onOpen }: Props) {
  return <div className="overflow-x-auto rounded-xl border border-[var(--cms-border)] bg-white dark:bg-[#111b30]">
    <table className="w-full min-w-[760px] text-left text-sm">
      <thead className="bg-slate-50 dark:bg-[#16213a] text-xs uppercase tracking-wide text-slate-400"><tr>
        <th scope="col" className="px-4 py-3">Đối tượng</th><th scope="col" className="px-4 py-3">Lý do / mô tả</th>
        <th scope="col" className="px-4 py-3">Người gửi</th><th scope="col" className="px-4 py-3">Thời gian</th>
        <th scope="col" className="px-4 py-3">Trạng thái</th><th scope="col" className="px-4 py-3 text-right">Thao tác</th>
      </tr></thead>
      <tbody className="divide-y divide-[var(--cms-border)]">
        {loading ? <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400" role="status">Đang tải báo cáo...</td></tr>
          : reports.length === 0 ? <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400"><Flag size={24} className="mx-auto mb-2 text-violet-400" />Không có báo cáo phù hợp.</td></tr>
          : reports.map((report) => <tr key={report.id} className="hover:bg-sky-50 dark:hover:bg-[#192844]">
            <td className="px-4 py-3"><span className="font-medium text-sky-700 dark:text-cyan-300">{targetLabels[report.targetType]}</span><span className="mt-1 block max-w-32 truncate font-mono text-xs text-slate-400" title={report.targetId}>{report.targetId}</span></td>
            <td className="max-w-60 px-4 py-3"><strong className="font-medium text-slate-900 dark:text-slate-100">{reasonLabels[report.reason]}</strong><span className="mt-1 block truncate text-xs text-slate-400">{report.description || 'Không có mô tả'}</span></td>
            <td className="px-4 py-3"><div className="flex min-w-40 items-center gap-2.5"><Avatar src={report.reporterAvatarUrl} name={report.reporterName || report.reporterId} size="sm" shape="circle" /><div className="min-w-0"><p className="max-w-40 truncate text-sm font-semibold text-slate-800 dark:text-slate-100" title={report.reporterName || report.reporterId}>{report.reporterName || "Người dùng"}</p><p className="max-w-40 truncate text-xs text-slate-400" title={report.reporterId}>ID: {report.reporterId.slice(0, 8)}…</p></div></div></td>
            <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-400">{new Date(report.createdAt).toLocaleString('vi-VN')}</td>
            <td className="px-4 py-3"><span className={`rounded-md border px-2 py-1 text-xs ${report.status === 'PENDING' ? 'border-pink-500/40 text-pink-700 dark:text-pink-300' : report.status === 'REVIEWING' ? 'border-violet-500/40 text-violet-700 dark:text-violet-300' : 'border-cyan-500/40 text-sky-700 dark:text-cyan-300'}`}>{statusLabels[report.status]}</span></td>
            <td className="px-4 py-3 text-right"><Button type="button" size="sm" variant="secondary" onClick={() => onOpen(report)} aria-label={`Xem báo cáo ${report.id}`}><Eye size={14} /> Chi tiết</Button></td>
          </tr>)}
      </tbody>
    </table>
  </div>;
}
