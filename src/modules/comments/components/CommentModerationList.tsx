import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Drawer } from "../../../components/ui/Drawer";
import { Select } from "../../../components/ui/Select";
import { SearchInput } from "../../../components/ui/SearchInput";
import { RefreshButton } from "../../../components/ui/RefreshButton";
import { ConfirmDialog } from "../../../components/feedback/ConfirmDialog";
import { useToast } from "../../../components/feedback";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { formatDate } from "../../../utils/formatters";
import { adminCommentService } from "../services/adminCommentService";
import type { AdminCommentItem } from "../types/comment.types";
import { CommentDetailPanel } from "./CommentDetailPanel";

const reasons = [
  "Nội dung rác hoặc quảng cáo",
  "Nội dung khiêu dâm",
  "Nội dung bạo lực hoặc phản cảm",
  "Nội dung lăng mạ hoặc kích động thù hận",
  "Nội dung quấy rối hoặc bắt nạt",
  "Thông tin sai lệch",
  "Nội dung gian lận hoặc gây hiểu lầm",
];
const makeReason = (selected: string[], extra: string) =>
  `Vi phạm Nguyên tắc cộng đồng:\n${selected.map((item) => `- ${item}`).join("\n")}${extra.trim() ? `\n\nThông tin bổ sung: ${extra.trim()}` : ""}`;
type Props = { movieId?: string; onChanged?: () => void; active?: boolean };

export function CommentModerationList({
  movieId,
  onChanged,
  active = true,
}: Props) {
  const toast = useToast();
  const [tab, setTab] = useState<"active" | "deleted">("active");
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput);
  const [approval, setApproval] = useState<"all" | "visible" | "hidden">("all");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminCommentItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hideTarget, setHideTarget] = useState<AdminCommentItem | null>(null);
  const [showTarget, setShowTarget] = useState<AdminCommentItem | null>(null);
  const [detail, setDetail] = useState<AdminCommentItem | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [extra, setExtra] = useState("");
  const [busy, setBusy] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const result = await adminCommentService.getComments({
        movieId,
        deleted: tab === "deleted",
        search: search || undefined,
        page,
        limit: 10,
        isApproved:
          tab === "deleted" || approval === "all"
            ? undefined
            : approval === "visible",
        sortBy: "createdAt",
        sortDir,
      });
      if (id !== requestId.current) return;
      setItems(result.items ?? []);
      setTotalItems(result.totalItems ?? 0);
      setTotalPages(Math.max(1, result.totalPages ?? 1));
      if (page > 1 && !result.items?.length) setPage((value) => value - 1);
    } catch (cause) {
      if (id === requestId.current)
        setError(getFriendlyErrorMessage(cause, "Không thể tải bình luận."));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [movieId, tab, search, page, approval, sortDir]);
  useEffect(() => {
    if (active) void load();
    return () => {
      requestId.current += 1;
    };
  }, [active, load]);
  useEffect(() => {
    setPage(1);
  }, [movieId]);

  const changeApproval = async (
    comment: AdminCommentItem,
    visible: boolean,
  ) => {
    setBusy(true);
    try {
      await adminCommentService.setApproval(
        comment.id,
        visible,
        visible ? undefined : makeReason(selected, extra),
      );
      toast.success(
        visible
          ? "Đã hiện lại bình luận."
          : "Đã ẩn bình luận và thông báo cho người viết.",
      );
      setHideTarget(null);
      setShowTarget(null);
      setSelected([]);
      setExtra("");
      await load();
      onChanged?.();
    } catch (cause) {
      toast.error(
        getFriendlyErrorMessage(cause, "Không thể đổi trạng thái bình luận."),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 text-slate-900 dark:text-slate-100">
      {movieId && detail ? <div className="space-y-4"><button type="button" onClick={() => setDetail(null)} className="text-sm font-semibold text-cyan-700 hover:underline dark:text-cyan-300">← Trở lại danh sách bình luận</button><CommentDetailPanel comment={detail} /></div> : <>
      <div
        role="tablist"
        aria-label="Loại bình luận"
        className="flex gap-2 border-b border-[var(--cms-border)] pb-3"
      >
        {(["active", "deleted"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => {
              setTab(value);
              setPage(1);
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-cyan-400 ${tab === value ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
          >
            {value === "active" ? "Bình luận" : "Đã xóa"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-[220px] flex-[1_1_260px]">
          <SearchInput
            value={searchInput}
            onChange={(value) => {
              setSearchInput(value);
              setPage(1);
            }}
            placeholder={
              movieId
                ? "Tìm người dùng hoặc nội dung..."
                : "Tìm phim, người dùng hoặc nội dung..."
            }
            aria-label="Tìm bình luận"
          />
        </div>
        {tab === "active" && (
          <>
            <div className="min-w-[160px] flex-1 sm:flex-none">
              <Select
                aria-label="Lọc trạng thái"
                value={approval}
                onChange={(event) => {
                  setApproval(event.target.value as typeof approval);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "Tất cả trạng thái" },
                  { value: "visible", label: "Hiển thị" },
                  { value: "hidden", label: "Đã ẩn" },
                ]}
              />
            </div>
            <div className="min-w-[150px] flex-1 sm:flex-none">
              <Select
                aria-label="Thứ tự"
                value={sortDir}
                onChange={(event) => {
                  setSortDir(event.target.value as "asc" | "desc");
                  setPage(1);
                }}
                options={[
                  { value: "desc", label: "Mới nhất trước" },
                  { value: "asc", label: "Cũ nhất trước" },
                ]}
              />
            </div>
          </>
        )}
        <RefreshButton onClick={() => void load()} loading={loading} />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300"
        >
          {error}{" "}
          <button
            type="button"
            onClick={() => void load()}
            className="underline"
          >
            Thử lại
          </button>
        </p>
      )}
      {!error && (
        <div className="max-w-full overflow-x-auto rounded-xl border border-[var(--cms-border)]">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
              <tr>
                <th className="p-3">Người viết</th>
                {!movieId && <th className="p-3">Phim / Tập</th>}
                <th className="min-w-[220px] p-3">Nội dung</th>
                <th className="p-3">Đăng lúc</th>
                {tab === "deleted" ? (
                  <>
                    <th className="p-3">Xóa lúc</th>
                    <th className="p-3">Thao tác</th>
                  </>
                ) : (
                  <>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3">Thao tác</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cms-border)]">
              {items.map((comment) => (
                <tr
                  key={comment.id}
                  className="align-top hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                >
                  <td className="p-3">
                    <div className="flex min-w-[135px] items-center gap-2">
                      <Avatar
                        src={comment.author?.avatarUrl}
                        name={comment.author?.name || "Khán giả"}
                        size="sm"
                      />
                      <div>
                        <strong className="block text-xs">
                          {comment.author?.name || "Khán giả"}
                        </strong>
                        <span className="text-[11px] text-slate-500">
                          {comment.author?.id?.slice(0, 8) || "—"}
                        </span>
                      </div>
                    </div>
                  </td>
                  {!movieId && (
                    <td className="p-3">
                      <Link
                        to={`/admin/movies/${comment.movieId}/edit`}
                        className="font-medium text-sky-700 hover:underline dark:text-cyan-300"
                      >
                        {comment.movieTitle || comment.movieId}
                      </Link>
                      {comment.episodeId && (
                        <p className="mt-1 text-xs text-slate-500">
                          {comment.episodeTitle ||
                            `Tập ${comment.episodeId.slice(0, 8)}`}
                        </p>
                      )}
                    </td>
                  )}
                  <td className="max-w-[360px] p-3">
                    <p className="line-clamp-3 whitespace-pre-wrap break-words">
                      {comment.content}
                    </p>
                    {comment.parentId && (
                      <span className="text-xs text-slate-500">Phản hồi</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap p-3 text-xs text-slate-500">
                    {formatDate(comment.createdAt)}
                  </td>
                  {tab === "deleted" ? (
                    <>
                      <td className="p-3 text-xs">
                        <span className="block whitespace-nowrap">
                          {comment.deletedAt
                            ? formatDate(comment.deletedAt)
                            : "—"}
                        </span>
                      </td>
                      <td className="p-3 text-xs">
                        <Button type="button" variant="secondary" size="sm" onClick={() => setDetail(comment)}>Xem chi tiết</Button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3">
                        <span
                          className={`rounded-full border px-2 py-1 text-xs ${comment.isApproved ? "border-emerald-500/30 text-emerald-700 dark:text-emerald-300" : "border-amber-500/30 text-amber-700 dark:text-amber-300"}`}
                        >
                          {comment.isApproved ? "Hiển thị" : "Đã ẩn"}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2"><Button type="button" variant="secondary" size="sm" onClick={() => setDetail(comment)}>Xem chi tiết</Button><Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            comment.isApproved
                              ? setHideTarget(comment)
                              : setShowTarget(comment)
                          }
                        >
                          {comment.isApproved ? "Ẩn" : "Hiện lại"}
                        </Button></div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {loading && (
            <p role="status" className="p-8 text-center text-sm text-slate-500">
              Đang tải bình luận...
            </p>
          )}
          {!loading && !items.length && (
            <p className="p-8 text-center text-sm text-slate-500">
              Không có bình luận phù hợp.
            </p>
          )}
        </div>
      )}
      {!error && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            {totalItems} bình luận · Trang {page}/{totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage(page - 1)}
            >
              Trước
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage(page + 1)}
            >
              Sau
            </Button>
          </div>
        </div>
      )}
      </>}
      {!movieId && <Drawer isOpen={Boolean(detail)} onClose={() => setDetail(null)} width="lg" title="Chi Tiết Bình Luận">{detail && <CommentDetailPanel comment={detail} />}</Drawer>}
      <Modal
        isOpen={Boolean(hideTarget)}
        onClose={() => {
          if (!busy) setHideTarget(null);
        }}
        closeOnEsc={!busy}
        closeOnOverlayClick={!busy}
        title="Ẩn bình luận"
        description="Nếu đây là bình luận cha, các phản hồi bên dưới cũng không hiển thị dưới phim."
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setHideTarget(null)}
              disabled={busy}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (hideTarget) void changeApproval(hideTarget, false);
              }}
              disabled={
                busy ||
                !selected.length ||
                makeReason(selected, extra).length > 1500
              }
            >
              Xác nhận ẩn
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <p className="font-semibold">
            Chọn một hoặc nhiều lý do ({selected.length})
          </p>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {reasons.map((reason) => (
              <label
                key={reason}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--cms-border)] p-3 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(reason)}
                  onChange={() =>
                    setSelected((old) =>
                      old.includes(reason)
                        ? old.filter((item) => item !== reason)
                        : [...old, reason],
                    )
                  }
                  className="h-4 w-4 accent-cyan-500"
                />
                {reason}
              </label>
            ))}
          </div>
          <label className="block font-medium">
            Thông tin bổ sung (không bắt buộc)
            <textarea
              value={extra}
              onChange={(event) => setExtra(event.target.value)}
              maxLength={1000}
              rows={3}
              className="mt-2 w-full rounded-xl border border-[var(--cms-border)] bg-white p-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-400 dark:bg-slate-900 dark:text-white"
            />
          </label>
          {selected.length > 0 && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3">
              <p className="mb-2 font-semibold">Nội dung người viết sẽ thấy</p>
              <p className="whitespace-pre-wrap break-words text-slate-600 dark:text-slate-300">
                {makeReason(selected, extra)}
              </p>
            </div>
          )}
        </div>
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(showTarget)}
        onClose={() => setShowTarget(null)}
        onConfirm={() => {
          if (showTarget) void changeApproval(showTarget, true);
        }}
        title="Hiện lại bình luận"
        description="Bình luận sẽ hiển thị lại nếu các bình luận cha vẫn được hiển thị."
        confirmText="Hiện lại"
        cancelText="Hủy"
        variant="primary"
        isLoading={busy}
      />
    </div>
  );
}
