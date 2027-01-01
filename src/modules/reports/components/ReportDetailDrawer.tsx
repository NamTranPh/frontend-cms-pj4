import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Drawer } from '../../../components/ui/Drawer';
import { Button } from '../../../components/ui/Button';
import { Avatar } from '../../../components/ui/Avatar';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import type { AdminReport, ReportStatus } from '../types/report.types';
import { reasonLabels, statusLabels, targetLabels } from '../types/report.types';

type Decision = Exclude<ReportStatus, 'PENDING'>;
const responseTemplates = {
  RESOLVED: ['Đã kiểm tra và xử lý nội dung vi phạm.', 'Đã kiểm tra và áp dụng biện pháp phù hợp.', 'Đã ghi nhận báo cáo và chuyển bộ phận phụ trách xử lý.'],
  REJECTED: ['Chưa tìm thấy nội dung vi phạm theo thông tin được cung cấp.', 'Nội dung không vi phạm Nguyên tắc cộng đồng.', 'Không đủ thông tin để xác nhận vi phạm.'],
} as const;
type Props = {
  report: AdminReport | null;
  onClose: () => void;
  onResolve: (report: AdminReport, status: Decision, note: string) => Promise<void>;
  busy: boolean;
};

export function ReportDetailDrawer({ report, onClose, onResolve, busy }: Props) {
  if (!report) return null;
  return <ReportDetailContent key={`${report.id}:${report.status}`} report={report} onClose={onClose} onResolve={onResolve} busy={busy} />;
}

function ReportDetailContent({ report, onClose, onResolve, busy }: Props & { report: AdminReport }) {
  const [status, setStatus] = useState<Decision>(report.status === 'REVIEWING' ? 'RESOLVED' : 'REVIEWING');
  const [template, setTemplate] = useState('');
  const [detail, setDetail] = useState('');
  const note = status === 'REVIEWING' ? '' : [template, detail.trim()].filter(Boolean).join('\n\nThông tin bổ sung: ');
  const [confirm, setConfirm] = useState(false);
  const canResolve = report.status === 'PENDING' || report.status === 'REVIEWING';
  const targetLink = report.targetType === 'MOVIE' ? `/admin/movies/${report.targetId}/edit` : report.targetType === 'COMMENT' ? '/admin/comments' : null;

  return <>
    <Drawer isOpen onClose={onClose} closeOnEsc={!busy && !confirm} closeOnOverlayClick={!busy && !confirm} width="lg" title="Chi tiết báo cáo" description={`Mã: ${report.id}`}
      footer={canResolve ? <Button type="button" variant="primary" disabled={busy || status === report.status || (status !== 'REVIEWING' && !template) || note.length > 2000} onClick={() => setConfirm(true)}>Cập nhật trạng thái</Button> : undefined}>
      <div className="space-y-5 text-sm text-slate-700 dark:text-slate-200">
        <div className="grid gap-3 sm:grid-cols-2">
          <div><p className="text-xs text-slate-400">Đối tượng</p><p className="font-semibold">{targetLabels[report.targetType]}</p>{targetLink ? <Link to={targetLink} onClick={onClose} className="break-all text-cyan-600 hover:underline dark:text-cyan-300">{report.targetId}</Link> : <p className="break-all font-mono text-xs">{report.targetId}</p>}</div>
          <div><p className="text-xs text-slate-400">Lý do</p><p className="font-semibold">{reasonLabels[report.reason]}</p></div>
          <div><p className="text-xs text-slate-400">Người gửi</p><div className="mt-1 flex items-center gap-2"><Avatar src={report.reporterAvatarUrl} name={report.reporterName || report.reporterId} size="sm" shape="circle" /><div className="min-w-0"><p className="truncate font-semibold">{report.reporterName || "Người dùng"}</p><p className="break-all font-mono text-[11px] text-slate-400">{report.reporterId}</p></div></div></div>
          <div><p className="text-xs text-slate-400">Thời gian gửi</p><p>{new Date(report.createdAt).toLocaleString('vi-VN')}</p></div>
          <div><p className="text-xs text-slate-400">Trạng thái</p><p>{statusLabels[report.status]}</p></div>
          {report.resolvedAt && <div><p className="text-xs text-slate-400">Thời gian xử lý</p><p>{new Date(report.resolvedAt).toLocaleString('vi-VN')}</p></div>}
        </div>
        <div className="rounded-xl border border-[var(--cms-border)] bg-slate-50 p-4 dark:bg-[#0a1223]"><p className="mb-1 text-xs text-slate-500 dark:text-slate-400">Mô tả</p><p className="whitespace-pre-wrap">{report.description || 'Người gửi không cung cấp mô tả.'}</p></div>
        {report.adminNote && <div className="rounded-xl border border-violet-500/25 p-4"><p className="mb-1 text-xs text-slate-400">Ghi chú xử lý</p><p className="whitespace-pre-wrap">{report.adminNote}</p></div>}
        {canResolve && <div className="space-y-3 border-t border-[var(--cms-border)] pt-4"><h3 className="font-semibold">Xử lý báo cáo</h3><label className="block text-xs">Trạng thái mới<select value={status} onChange={(event) => { setStatus(event.target.value as Decision); setTemplate(''); setDetail(''); }} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-[#314264] dark:bg-[#0a1223]"><option value="REVIEWING" disabled={report.status === 'REVIEWING'}>Đang xem xét</option><option value="RESOLVED">Đã giải quyết</option><option value="REJECTED">Từ chối báo cáo</option></select></label>{status !== 'REVIEWING' && <><label className="block text-xs">Phản hồi mẫu<select value={template} onChange={(event) => setTemplate(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-[#314264] dark:bg-[#0a1223]"><option value="">Chọn nội dung phản hồi</option>{responseTemplates[status].map(value => <option key={value} value={value}>{value}</option>)}</select></label><label className="block text-xs">Thông tin bổ sung (không bắt buộc)<textarea value={detail} maxLength={1600} onChange={(event) => setDetail(event.target.value)} rows={3} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-[#314264] dark:bg-[#0a1223]" /></label>{note && <p className="whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs dark:bg-[#0a1223]">{note}</p>}</>}</div>}
      </div>
    </Drawer>
    <ConfirmDialog isOpen={confirm} onClose={() => setConfirm(false)} onConfirm={() => onResolve(report, status, note)} title="Xác nhận xử lý báo cáo" description={`Chuyển báo cáo sang trạng thái “${statusLabels[status]}”?`} confirmText="Xác nhận" cancelText="Quay lại" variant="primary" isLoading={busy} />
  </>;
}
