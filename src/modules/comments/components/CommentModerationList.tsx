import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Heart, MessageSquare, RefreshCw, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useToast } from '../../../components/feedback';
import { adminCommentService } from '../services/adminCommentService';
import type { AdminCommentItem } from '../types/comment.types';
import { formatDate } from '../../../utils/formatters';

type Props = { movieId?: string; onChanged?: () => void; active?: boolean };

export function CommentModerationList({ movieId, onChanged, active = true }: Props) {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [approval, setApproval] = useState<'all' | 'visible' | 'hidden'>('all');
  const [movieFilter, setMovieFilter] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminCommentItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCommentItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminCommentService.getComments({
        movieId: movieId || movieFilter.trim() || undefined, search: search || undefined, page, limit: 10,
        isApproved: approval === 'all' ? undefined : approval === 'visible',
      });
      setItems(response.items || []);
      setTotalItems(response.totalItems || 0);
      setTotalPages(Math.max(1, response.totalPages || 1));
      if (page > 1 && !response.items?.length) setPage((current) => current - 1);
    } catch (cause) {
      setItems([]);
      setError(cause instanceof Error ? cause.message : 'Không thể tải bình luận.');
    } finally { setLoading(false); }
  }, [movieId, movieFilter, search, page, approval]);

  useEffect(() => { if (active) void load(); }, [active, load]);
  useEffect(() => { setPage(1); }, [movieId]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const toggleCommentApproval = async (comment: AdminCommentItem) => {
    setBusyId(comment.id);
    try {
      await adminCommentService.setApproval(comment.id, !comment.isApproved);
      toast.success(comment.isApproved ? 'Đã ẩn bình luận.' : 'Đã hiện lại bình luận.');
      await load();
      onChanged?.();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Không thể đổi trạng thái bình luận.'); }
    finally { setBusyId(null); }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await adminCommentService.deleteComment(deleteTarget.id);
      toast.success('Đã xóa bình luận và các phản hồi bên dưới.');
      setDeleteTarget(null);
      await load();
      onChanged?.();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : 'Không thể xóa bình luận.'); }
    finally { setBusyId(null); }
  };

  return <div className="space-y-4 text-slate-900 dark:text-slate-100">
    <div className="flex flex-wrap items-center gap-2">
      <form onSubmit={submitSearch} className="flex min-w-55 flex-1 items-center gap-2 rounded-lg border border-slate-300 dark:border-[#314264] bg-slate-50 dark:bg-[#0a1223] px-3"><Search size={15} className="text-cyan-400" /><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Tìm nội dung bình luận" aria-label="Tìm bình luận" className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500" /><button type="submit" className="text-xs font-semibold text-sky-700 dark:text-cyan-300">Tìm</button></form>
      <Button type="button" variant="secondary" size="sm" onClick={() => setFilterOpen((value) => !value)}><SlidersHorizontal size={14} /> Bộ lọc nâng cao{approval !== 'all' ? ' · 1' : ''}</Button>
      <Button type="button" variant="secondary" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw size={14} /> Làm mới</Button>
    </div>
    {filterOpen && <div className="flex flex-wrap gap-3 rounded-xl border border-violet-500/30 bg-violet-500/5 p-3"><label className="text-xs text-slate-600 dark:text-slate-300">Trạng thái duyệt<select value={approval} onChange={(event) => { setApproval(event.target.value as typeof approval); setPage(1); }} className="mt-1 block w-full min-w-44 rounded-lg border border-slate-300 dark:border-[#314264] bg-slate-50 dark:bg-[#0a1223] p-2 text-sm text-slate-900 dark:text-white"><option value="all">Tất cả</option><option value="visible">Đang hiển thị</option><option value="hidden">Đã ẩn</option></select></label>{!movieId && <label className="text-xs text-slate-600 dark:text-slate-300">ID phim<input value={movieFilter} onChange={(event) => { setMovieFilter(event.target.value); setPage(1); }} placeholder="Lọc theo ID phim" className="mt-1 block w-full rounded-lg border border-slate-300 dark:border-[#314264] bg-slate-50 dark:bg-[#0a1223] p-2 text-sm text-slate-900 dark:text-white" /></label>}<button type="button" className="self-end text-xs text-sky-700 dark:text-cyan-300 underline" onClick={() => { setApproval('all'); setMovieFilter(''); setPage(1); }}>Đặt lại bộ lọc</button></div>}
    {error && <div role="alert" className="rounded-lg border border-pink-500/30 bg-pink-500/10 p-3 text-sm text-pink-700 dark:text-pink-300">{error} <button type="button" onClick={() => void load()} className="underline">Thử lại</button></div>}
    {loading ? <p role="status" className="py-10 text-center text-sm text-slate-400">Đang tải bình luận...</p> : !error && items.length === 0 ? <div className="rounded-xl border border-[var(--cms-border)] p-10 text-center text-sm text-slate-400"><MessageSquare size={25} className="mx-auto mb-2 text-violet-400" />Không có bình luận phù hợp.</div> : <div className="space-y-3">{items.map((comment) => <article key={comment.id} className="rounded-xl border border-[var(--cms-border)] bg-white dark:bg-[#111b30] p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><strong className="text-sm text-slate-900 dark:text-white">{comment.author?.name || 'Khán giả'}</strong><p className="mt-0.5 text-xs text-slate-400">{formatDate(comment.createdAt)} · Phim: <Link to={`/admin/movies/${comment.movieId}/edit`} className="text-sky-700 dark:text-cyan-300 hover:underline">{comment.movieId.slice(0, 8)}…</Link>{comment.episodeId ? ` · Tập: ${comment.episodeId}` : ''}{comment.parentId ? ' · Phản hồi' : ''}</p></div><span className={`rounded-md border px-2 py-1 text-xs ${comment.isApproved ? 'border-cyan-500/30 text-sky-700 dark:text-cyan-300' : 'border-pink-500/30 text-pink-700 dark:text-pink-300'}`}>{comment.isApproved ? 'Hiển thị' : 'Đã ẩn'}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">{comment.content}</p><div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cms-border)] pt-3"><span className="flex items-center gap-1 text-xs text-slate-400"><Heart size={13} /> {comment.likeCount || 0} lượt thích</span><div className="flex gap-2"><Button type="button" variant="secondary" size="sm" disabled={busyId === comment.id} onClick={() => void toggleCommentApproval(comment)}>{comment.isApproved ? <EyeOff size={14} /> : <Eye size={14} />}{comment.isApproved ? 'Ẩn' : 'Hiện lại'}</Button><Button type="button" variant="danger" size="sm" disabled={busyId === comment.id} onClick={() => setDeleteTarget(comment)}><Trash2 size={14} /> Xóa</Button></div></div></article>)}</div>}
    {!error && <div className="flex items-center justify-between gap-3 text-xs text-slate-400"><span>{totalItems} bình luận · Trang {page}/{totalPages}</span><div className="flex gap-2"><Button type="button" variant="secondary" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Trước</Button><Button type="button" variant="secondary" size="sm" disabled={page >= totalPages || loading} onClick={() => setPage((value) => value + 1)}>Sau</Button></div></div>}
    <ConfirmDialog isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={() => void remove()} title="Xóa bình luận" description="Bình luận này và toàn bộ phản hồi bên dưới sẽ bị xóa. Bạn có chắc muốn tiếp tục?" confirmText="Xóa bình luận" cancelText="Hủy" variant="danger" isLoading={busyId === deleteTarget?.id} />
  </div>;
}
