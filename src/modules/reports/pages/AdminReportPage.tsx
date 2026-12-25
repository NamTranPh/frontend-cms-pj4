import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flag, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Pagination } from '../../../components/ui/Pagination';
import { useToast } from '../../../components/feedback';
import { adminReportService } from '../services/adminReportService';
import { ReportTable } from '../components/ReportTable';
import { ReportDetailDrawer } from '../components/ReportDetailDrawer';
import type { AdminReport, ReportStatus, ReportTargetType } from '../types/report.types';

const statuses: ReportStatus[] = ['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'];
const targets: ReportTargetType[] = ['MOVIE', 'COMMENT', 'USER'];

export function AdminReportPage() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const limit = [10, 20, 50].includes(Number(params.get('limit'))) ? Number(params.get('limit')) : 10;
  const status = statuses.find((item) => item === params.get('status'));
  const targetType = targets.find((item) => item === params.get('targetType'));
  const search = params.get('search') || '';
  const [draft, setDraft] = useState({ status: status || '', targetType: targetType || '', search });
  const [filterOpen, setFilterOpen] = useState(false);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<AdminReport | null>(null);
  const [busy, setBusy] = useState(false);
  const sequence = useRef(0);
  const invalidate = useCallback(() => { sequence.current++; }, []);

  const load = useCallback(async () => {
    const current = ++sequence.current;
    setLoading(true);
    setError('');
    try {
      const result = await adminReportService.list({ page, limit, status, targetType, search: search || undefined });
      if (current !== sequence.current) return;
      setReports(result.items || []);
      setTotalItems(result.totalItems || 0);
      setTotalPages(Math.max(1, result.totalPages || 1));
      if (page > 1 && !(result.items || []).length) {
        setParams((previous) => { const next = new URLSearchParams(previous); next.set('page', String(page - 1)); return next; });
      }
    } catch (cause) {
      if (current !== sequence.current) return;
      setReports([]);
      setError(cause instanceof Error ? cause.message : 'Không thể tải báo cáo.');
    } finally { if (current === sequence.current) setLoading(false); }
  }, [page, limit, status, targetType, search, setParams]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) void load(); });
    return () => { cancelled = true; invalidate(); };
  }, [load, invalidate]);

  const openFilters = () => {
    setDraft({ status: status || '', targetType: targetType || '', search });
    setFilterOpen((value) => !value);
  };
  const applyFilters = (event: FormEvent) => {
    event.preventDefault();
    const next = new URLSearchParams();
    if (draft.status) next.set('status', draft.status);
    if (draft.targetType) next.set('targetType', draft.targetType);
    if (draft.search.trim()) next.set('search', draft.search.trim());
    if (limit !== 10) next.set('limit', String(limit));
    setParams(next);
    setFilterOpen(false);
  };
  const setPage = (value: number) => setParams((previous) => {
    const next = new URLSearchParams(previous);
    if (value <= 1) next.delete('page'); else next.set('page', String(value));
    return next;
  });
  const setLimit = (value: number) => setParams((previous) => {
    const next = new URLSearchParams(previous);
    next.set('limit', String(value)); next.delete('page'); return next;
  });
  const resolve = async (report: AdminReport, nextStatus: 'REVIEWING' | 'RESOLVED' | 'REJECTED', note: string) => {
    setBusy(true);
    try {
      await adminReportService.resolve(report.id, nextStatus, note);
      toast.success('Đã cập nhật trạng thái báo cáo.');
      setSelected(null);
      await load();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Xử lý báo cáo thất bại.'); }
    finally { setBusy(false); }
  };

  return <div className="space-y-5 rounded-2xl bg-white/70 dark:bg-[#080d1b] p-4 text-slate-900 dark:text-slate-100 sm:p-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-400">Trung tâm kiểm duyệt</p><h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Báo cáo vi phạm</h1><p className="mt-1 text-sm text-slate-400">Xem xét báo cáo về phim, bình luận và người dùng.</p></div><Button type="button" variant="secondary" size="sm" disabled={loading} onClick={() => void load()}><RefreshCw size={15} /> Làm mới</Button></header>
    <div className="space-y-3"><Button type="button" variant="secondary" size="sm" onClick={openFilters} aria-expanded={filterOpen}><SlidersHorizontal size={15} /> Bộ lọc nâng cao{status || targetType || search ? ' · Đang lọc' : ''}</Button>
      {filterOpen && <form onSubmit={applyFilters} className="grid gap-3 rounded-xl border border-violet-500/30 bg-white dark:bg-[#111b30] p-4 sm:grid-cols-3"><label className="text-xs text-slate-600 dark:text-slate-300">Tìm kiếm<input value={draft.search} onChange={(event) => setDraft((previous) => ({ ...previous, search: event.target.value }))} placeholder="Nội dung báo cáo" className="mt-1 block h-10 w-full rounded-lg border border-slate-300 dark:border-[#314264] bg-slate-50 dark:bg-[#0a1223] px-3 text-sm text-slate-900 dark:text-white" /></label><label className="text-xs text-slate-600 dark:text-slate-300">Trạng thái<select value={draft.status} onChange={(event) => setDraft((previous) => ({ ...previous, status: event.target.value }))} className="mt-1 block h-10 w-full rounded-lg border border-slate-300 dark:border-[#314264] bg-slate-50 dark:bg-[#0a1223] px-3 text-sm text-slate-900 dark:text-white"><option value="">Tất cả</option><option value="PENDING">Đang chờ</option><option value="REVIEWING">Đang xem xét</option><option value="RESOLVED">Đã giải quyết</option><option value="REJECTED">Đã từ chối</option></select></label><label className="text-xs text-slate-600 dark:text-slate-300">Loại đối tượng<select value={draft.targetType} onChange={(event) => setDraft((previous) => ({ ...previous, targetType: event.target.value }))} className="mt-1 block h-10 w-full rounded-lg border border-slate-300 dark:border-[#314264] bg-slate-50 dark:bg-[#0a1223] px-3 text-sm text-slate-900 dark:text-white"><option value="">Tất cả</option><option value="MOVIE">Phim</option><option value="COMMENT">Bình luận</option><option value="USER">Người dùng</option></select></label><div className="flex gap-2 sm:col-span-3"><Button type="submit" size="sm">Áp dụng</Button><Button type="button" variant="secondary" size="sm" onClick={() => { setDraft({ status: '', targetType: '', search: '' }); setParams(new URLSearchParams()); setFilterOpen(false); }}>Đặt lại</Button></div></form>}
    </div>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pink-500/35 bg-pink-500/10 p-3 text-sm text-pink-700 dark:text-pink-300"><span>{error}</span><Button type="button" variant="secondary" size="sm" onClick={() => void load()}>Thử lại</Button></div>}
    {!error && <><ReportTable reports={reports} loading={loading} onOpen={setSelected} />{!loading && totalItems > 0 && <Pagination page={page} limit={limit} totalItems={totalItems} totalPages={totalPages} onPageChange={setPage} onLimitChange={setLimit} className="text-slate-600 dark:text-slate-300 [&_strong]:text-slate-900 dark:[&_strong]:text-white" />}</>}
    <ReportDetailDrawer report={selected} onClose={() => { if (!busy) setSelected(null); }} onResolve={resolve} busy={busy} />
  </div>;
}
