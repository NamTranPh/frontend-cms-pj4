import { MessageSquare } from 'lucide-react';
import { CommentModerationList } from '../components/CommentModerationList';

export function AdminCommentModerationPage() {
  return <div className="space-y-5 rounded-2xl bg-white/70 p-4 dark:bg-[#080d1b] sm:p-6"><header><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-700 dark:text-cyan-400">Kiểm duyệt cộng đồng</p><h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Bình luận</h1><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Xử lý bình luận của mọi phim trong một danh sách.</p></header><CommentModerationList /></div>;
}
