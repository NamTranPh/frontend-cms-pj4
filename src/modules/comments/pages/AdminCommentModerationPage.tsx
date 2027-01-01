import { CommentModerationList } from "../components/CommentModerationList";

export function AdminCommentModerationPage() {
  return (
    <div className="space-y-5 text-slate-900 dark:text-slate-100">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Quản Lý Danh Sách Bình Luận
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Xử lý bình luận của mọi phim trong một danh sách.
        </p>
      </header>
      <CommentModerationList />
    </div>
  );
}
