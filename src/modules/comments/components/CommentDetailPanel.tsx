import { Link } from 'react-router-dom';
import { Avatar } from '../../../components/ui/Avatar';
import { formatDate } from '../../../utils/formatters';
import type { AdminCommentItem } from '../types/comment.types';

export function CommentDetailPanel({ comment }: { comment: AdminCommentItem }) {
  return <div className="space-y-5 text-sm text-slate-700 dark:text-slate-200">
    <div className="flex items-center gap-3"><Avatar src={comment.author?.avatarUrl} name={comment.author?.name || 'Khán giả'} size="md" /><div><strong className="text-slate-900 dark:text-white">{comment.author?.name || 'Khán giả'}</strong><p className="break-all text-xs text-slate-500">{comment.author?.id || 'Không có ID người viết'}</p></div></div>
    <div className="grid gap-3 rounded-xl border border-[var(--cms-border)] p-4 sm:grid-cols-2"><div><p className="text-xs text-slate-500">Phim</p><Link className="text-cyan-700 hover:underline dark:text-cyan-300" to={`/admin/movies/${comment.movieId}/edit`}>{comment.movieTitle || comment.movieId}</Link></div><div><p className="text-xs text-slate-500">Tập</p><p>{comment.episodeTitle || (comment.episodeId ? comment.episodeId : 'Bình luận cấp phim')}</p></div><div><p className="text-xs text-slate-500">Đăng lúc</p><p>{formatDate(comment.createdAt)}</p></div><div><p className="text-xs text-slate-500">Lượt thích</p><p>{comment.likeCount}</p></div><div><p className="text-xs text-slate-500">Trạng thái</p><p>{comment.deletedAt ? 'Đã xóa' : comment.isApproved ? 'Hiển thị' : 'Đã ẩn'}</p></div><div><p className="text-xs text-slate-500">Loại</p><p>{comment.parentId ? 'Phản hồi' : 'Bình luận gốc'}</p></div></div>
    <div><p className="mb-2 font-semibold text-slate-900 dark:text-white">Nội dung</p><p className="whitespace-pre-wrap break-words rounded-xl border border-[var(--cms-border)] bg-slate-50 p-4 dark:bg-[#0a1223]">{comment.content}</p></div>
    {comment.moderationReason && <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"><p className="mb-2 font-semibold">Lý do ẩn</p><p className="whitespace-pre-wrap break-words">{comment.moderationReason}</p></div>}
    {comment.deletedAt && <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4"><p className="font-semibold">Thông tin xóa</p><p>{formatDate(comment.deletedAt)} · {comment.deletedByName || comment.deletedByUserId || 'Chưa xác định người xóa'}</p><p>{comment.deletionRootId === comment.id ? 'Người dùng xóa trực tiếp bình luận này.' : 'Bị xóa theo bình luận cha.'}</p></div>}
    <div className="space-y-1 break-all text-xs text-slate-500"><p>Mã bình luận: {comment.id}</p>{comment.parentId && <p>Mã bình luận cha: {comment.parentId}</p>}{comment.deletionRootId && <p>Mã gốc nhánh xóa: {comment.deletionRootId}</p>}</div>
  </div>;
}
