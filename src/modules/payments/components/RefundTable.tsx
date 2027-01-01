import { CheckCircle2, Clock, Eye, RotateCcw, UserRound, XCircle } from 'lucide-react';
import type { PaymentRefund, RefundStatus } from '../types/payment.types';
import { Badge, type BadgeVariant } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { formatCurrency, formatDate } from '../../../utils/formatters';

interface RefundTableProps {
  refunds: PaymentRefund[];
  loading?: boolean;
  onView: (refund: PaymentRefund) => void;
  onProcess: (refund: PaymentRefund) => void;
  onReject: (refund: PaymentRefund) => void;
}

const statusConfig: Record<RefundStatus, { label: string; variant: BadgeVariant }> = {
  REQUESTED: { label: 'Chờ xử lý', variant: 'warning' },
  COMPLETED: { label: 'Đã hoàn tất', variant: 'success' },
  REJECTED: { label: 'Bị từ chối', variant: 'danger' },
};

export const RefundTable = ({ refunds, loading = false, onView, onProcess, onReject }: RefundTableProps) => {
  if (loading) return <div role="status" className="animate-pulse rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)] p-8 text-center text-sm text-slate-500">Đang tải yêu cầu hoàn tiền…</div>;
  if (!refunds.length) return <div className="rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)] px-6 py-12 text-center"><RotateCcw className="mx-auto mb-3 size-8 text-slate-400" /><h2 className="font-semibold text-slate-900 dark:text-slate-100">Chưa có yêu cầu hoàn tiền</h2><p className="mt-1 text-sm text-slate-500">Yêu cầu do khách hàng gửi sẽ hiển thị tại đây.</p></div>;

  return <div className="overflow-hidden rounded-xl border border-[var(--cms-border)] bg-[var(--cms-surface)]"><div className="overflow-x-auto"><table className="w-full min-w-[880px] text-left text-sm"><thead className="bg-slate-50/80 dark:bg-slate-900/50"><tr>{['Mã phiếu / Đơn', 'Khách hàng', 'Gói', 'Số tiền', 'Trạng thái', 'Thời gian', 'Thao tác'].map((heading) => <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[var(--cms-border)]">{refunds.map((refund) => {
    const active = refund.status === 'REQUESTED';
    const config = statusConfig[refund.status];
    return <tr key={refund.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
      <td className="px-4 py-3"><p className="font-mono text-xs font-semibold">#{refund.id.slice(0, 8)}</p><p className="mt-1 max-w-36 truncate text-[11px] text-slate-500" title={refund.paymentOrderId}>Đơn #{refund.paymentOrderId.slice(0, 8)}</p></td>
      <td className="px-4 py-3"><div className="flex items-center gap-2.5"><span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cyan-100 text-cyan-800 ring-1 ring-cyan-700/10 dark:bg-cyan-950 dark:text-cyan-200"><UserRound className="absolute" size={16} />{refund.userAvatarUrl && <img src={refund.userAvatarUrl} alt="" className="relative z-10 size-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}</span><span className="max-w-40 truncate text-sm font-medium text-slate-800 dark:text-slate-100" title={refund.userName || 'Người dùng'}>{refund.userName || 'Người dùng'}</span></div></td>
      <td className="max-w-36 truncate px-4 py-3 text-xs" title={refund.planName}>{refund.planName || '—'}</td>
      <td className="whitespace-nowrap px-4 py-3 font-semibold tabular-nums text-rose-700 dark:text-rose-300">{formatCurrency(refund.amount)}</td>
      <td className="px-4 py-3"><Badge variant={config.variant} dot size="sm">{config.label}</Badge></td>
      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Clock size={13} />{formatDate(refund.requestedAt || refund.createdAt)}</span></td>
      <td className="px-4 py-3"><div className="flex items-center justify-end gap-1"><Button variant="ghost" size="icon-sm" aria-label={`Xem yêu cầu ${refund.id}`} title="Xem thông tin ngân hàng" onClick={() => onView(refund)}><Eye size={16} /></Button>{active && <><Button variant="primary" size="sm" className="gap-1 text-xs" onClick={() => onProcess(refund)}><CheckCircle2 size={14} /><span>Đã chuyển</span></Button><Button variant="ghost" size="icon-sm" className="text-rose-500" aria-label={`Từ chối yêu cầu ${refund.id}`} title="Từ chối yêu cầu" onClick={() => onReject(refund)}><XCircle size={16} /></Button></>}</div></td>
    </tr>;
  })}</tbody></table></div></div>;
};
