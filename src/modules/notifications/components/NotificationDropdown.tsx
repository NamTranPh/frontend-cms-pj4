import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Film,
  Crown,
  MessageSquare,
  Clock,
  RefreshCw,
  Loader2,
  Ellipsis,
  Check,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { notificationService } from "../services/notificationService";
import type {
  NotificationItem,
  NotificationType,
} from "../types/notification.types";
import { formatRelativeTime } from "../../../utils/formatters";
import { getFriendlyErrorMessage } from "../../../api/errorMessages";

export interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  unreadCount: number;
  onUnreadCountChange: () => void;
}

const typeConfig: Record<
  NotificationType,
  {
    label: string;
    icon: React.ReactNode;
    bg: string;
    text: string;
    border: string;
  }
> = {
  NEW_REPORT: {
    label: "Báo cáo vi phạm",
    icon: <AlertTriangle size={15} />,
    bg: "bg-rose-500/10 dark:bg-rose-500/15",
    text: "text-rose-600 dark:text-rose-400",
    border: "border-rose-500/30",
  },
  REPORT_RESOLVED: {
    label: "Đã xử lý báo cáo",
    icon: <CheckCircle2 size={15} />,
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/30",
  },
  NEW_EPISODE: {
    label: "Tập phim mới",
    icon: <Film size={15} />,
    bg: "bg-cyan-500/10 dark:bg-cyan-500/15",
    text: "text-cyan-600 dark:text-cyan-400",
    border: "border-cyan-500/30",
  },
  MEMBERSHIP_EXPIRY: {
    label: "Hội viên VIP",
    icon: <Crown size={15} />,
    bg: "bg-purple-500/10 dark:bg-purple-500/15",
    text: "text-purple-600 dark:text-purple-400",
    border: "border-purple-500/30",
  },
  COMMENT_REPLY: {
    label: "Bình luận",
    icon: <MessageSquare size={15} />,
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-500/30",
  },
  SYSTEM: {
    label: "Hệ thống",
    icon: <Bell size={15} />,
    bg: "bg-slate-500/10 dark:bg-slate-500/15",
    text: "text-slate-600 dark:text-slate-300",
    border: "border-slate-500/30",
  },
  NEW_REFUND_REQUEST: {
    label: "Yêu cầu hoàn tiền",
    icon: <Bell size={15} />,
    bg: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500/30",
  },
  VIDEO_PROCESSING_FAILED: {
    label: "Xử lý video thất bại",
    icon: <AlertTriangle size={15} />,
    bg: "bg-rose-500/10",
    text: "text-rose-600 dark:text-rose-400",
    border: "border-rose-500/30",
  },
};

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
  unreadCount,
  onUnreadCountChange,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const itemMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const sequence = useRef(0);
  const [page, setPage] = useState(1);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [itemMenuPosition, setItemMenuPosition] = useState({ top: 0, left: 0 });
  const [globalMenu, setGlobalMenu] = useState(false);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const fetchNotifications = useCallback(
    async (nextPage = 1, append = false) => {
      const current = ++sequence.current;
      setIsLoading(true);
      setError("");
      try {
        const res = await notificationService.getNotifications({
          isRead: filter === "unread" ? false : undefined,
          page: nextPage,
          limit: 10,
        });
        if (current !== sequence.current) return;
        setNotifications((previous) =>
          append
            ? [
                ...previous,
                ...(res.items || []).filter(
                  (item) => !previous.some((old) => old.id === item.id),
                ),
              ]
            : res.items || [],
        );
        setPage(nextPage);
        setTotalCount(res.totalItems || 0);
      } catch (cause) {
        if (current === sequence.current)
          setError(getFriendlyErrorMessage(cause, "Không thể tải thông báo."));
      } finally {
        if (current === sequence.current) setIsLoading(false);
      }
    },
    [filter],
  );

  useEffect(() => {
    if (isOpen) {
      void fetchNotifications(1);
    }
    return () => {
      sequence.current++;
    };
  }, [isOpen, fetchNotifications]);

  // Escape đóng khung; click ngoài được xử lý ở AdminHeader để nút chuông
  // được xem cùng vùng với dropdown và toggle đúng một lần.
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsidePointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !dropdownRef.current?.contains(target) &&
        !itemMenuRef.current?.contains(target)
      ) {
        setMenuId(null);
        setGlobalMenu(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuId(null);
        setGlobalMenu(false);
        onClose();
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  // Đánh dấu 1 thông báo đã đọc
  const handleItemClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      try {
        await notificationService.markAsRead(item.id);
        setNotifications((prev) =>
          filter === "unread"
            ? prev.filter((n) => n.id !== item.id)
            : prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
        );
        if (filter === "unread")
          setTotalCount((value) => Math.max(0, value - 1));
        onUnreadCountChange();
      } catch {
        // silent
      }
    }
    if (item.referenceId) {
      const id = encodeURIComponent(item.referenceId);
      const url =
        item.referenceType === "PAYMENT_REFUND"
          ? `/admin/refunds?refundId=${id}`
          : item.referenceType === "REPORT"
            ? `/admin/reports?reportId=${id}`
            : item.referenceType === "MOVIE"
              ? `/admin/movies?movieId=${id}`
              : item.referenceType === "EPISODE"
                ? `/admin/movies?episodeId=${id}`
                : null;
      if (url) {
        onClose();
        navigate(url);
        return;
      }
    }
    setError("Thông báo này chưa có trang chi tiết phù hợp.");
  };

  const markAll = async () => {
    setGlobalMenu(false);
    try {
      await notificationService.markAllAsRead();
      onUnreadCountChange();
      void fetchNotifications(1);
    } catch (cause) {
      setError(
        getFriendlyErrorMessage(cause, "Không thể đánh dấu tất cả đã đọc."),
      );
    }
  };

  const refreshNotifications = async () => {
    await fetchNotifications(1);
    onUnreadCountChange();
  };

  const remove = async (item: NotificationItem) => {
    setMenuId(null);
    try {
      await notificationService.deleteNotification(item.id);
      setNotifications((previous) => previous.filter((n) => n.id !== item.id));
      setTotalCount((previous) => Math.max(0, previous - 1));
      if (!item.isRead) onUnreadCountChange();
    } catch (cause) {
      setError(getFriendlyErrorMessage(cause, "Không thể xóa thông báo."));
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-cyan-400/25 shadow-2xl dark:shadow-[0_0_28px_rgba(34,211,238,0.16),0_18px_48px_rgba(0,0,0,0.58)] overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[520px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center">
          Thông Báo Hệ thống
        </h4>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void refreshNotifications()}
            disabled={isLoading}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Làm mới"
          >
            <RefreshCw size={14} />
          </button>
          <div className="relative">
            <button
              type="button"
              aria-label="Tùy chọn thông báo"
              onClick={() => setGlobalMenu((value) => !value)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <Ellipsis size={17} />
            </button>
            {globalMenu && (
              <div className="absolute right-0 top-8 z-20 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => void markAll()}
                  className="flex w-full items-center gap-2 rounded-lg p-2 text-left text-xs lg:text-sm text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-700"
                >
                  Đánh dấu tất cả đã đọc
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center px-4 py-2 border-b border-slate-100 dark:border-slate-800/80 gap-2 bg-slate-50/40 dark:bg-slate-900/30 text-xs">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
            filter === "all"
              ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-semibold"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Tất cả {totalCount > 0 ? `(${totalCount})` : ""}
        </button>
        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
            filter === "unread"
              ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-semibold"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Chưa đọc ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="notification-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-slate-800/60">
        {isLoading && notifications.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
            <Loader2 size={24} className="animate-spin text-cyan-500" />
            <p className="text-xs text-slate-400">Đang tải thông báo...</p>
          </div>
        ) : notifications.length === 0 && !error ? (
          <div className="flex min-h-50 flex-col items-center justify-center p-6 text-center">
            <div className="mb-3 flex h-18 w-18 items-center justify-center overflow-hidden">
              <img
                src="/notification-empty.png"
                alt=""
                aria-hidden="true"
                className="h-13 w-13 object-contain"
              />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {filter === "unread"
                ? "Không có thông báo chưa đọc nào"
                : "Bạn chưa có thông báo nào"}
            </p>
          </div>
        ) : (
          notifications.map((n) => {
            const config = typeConfig[n.type] || typeConfig.SYSTEM;

            return (
              <div
                key={n.id}
                onClick={() => void handleItemClick(n)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    void handleItemClick(n);
                  }
                }}
                className={`group relative p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                  n.isRead
                    ? "hover:bg-slate-50 dark:hover:bg-slate-800/40 opacity-75"
                    : "bg-cyan-50/30 dark:bg-cyan-500/5 hover:bg-cyan-50/50 dark:hover:bg-cyan-500/10"
                }`}
              >
                {/* Icon loại thông báo */}
                <div
                  className={`p-2 rounded-xl shrink-0 border ${config.bg} ${config.text} ${config.border}`}
                >
                  {config.icon}
                </div>

                {/* Nội dung thông báo */}
                <div className="flex-1 min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {n.title}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tùy chọn: ${n.title}`}
                      aria-expanded={menuId === n.id}
                      onKeyDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.stopPropagation();
                        setGlobalMenu(false);
                        if (menuId === n.id) {
                          setMenuId(null);
                          return;
                        }
                        const rect = event.currentTarget.getBoundingClientRect();
                        setItemMenuPosition({
                          top: Math.max(8, Math.min(rect.top, window.innerHeight - 112)),
                          left: Math.max(8, rect.left - 232),
                        });
                        setMenuId(n.id);
                      }}
                      className="shrink-0 rounded-full p-1 text-slate-500 opacity-0 transition-opacity hover:bg-slate-200 focus-visible:opacity-100 group-hover:opacity-100 dark:hover:bg-slate-700"
                    >
                      <Ellipsis size={16} />
                    </button>
                    {!n.isRead && (
                      <span
                        className="w-2 h-2 rounded-full bg-cyan-500 shrink-0"
                        title="Chưa đọc"
                      />
                    )}
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2 leading-relaxed">
                    {n.content}
                  </p>

                  <div className="flex items-center gap-1 mt-1.5 text-[10px] text-slate-400">
                    <Clock size={10} />
                    <span title={new Date(n.createdAt).toLocaleString("vi-VN")}>
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
        {error && (
          <p
            role="alert"
            className="p-3 text-xs text-rose-600 dark:text-rose-400"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void fetchNotifications(1)}
              className="underline"
            >
              Thử lại
            </button>
          </p>
        )}
        {isLoading && notifications.length > 0 && (
          <p className="p-2 text-center text-xs text-slate-500">Đang tải...</p>
        )}
      </div>
      {notifications.length < totalCount && (
        <button
          type="button"
          disabled={isLoading}
          onClick={() => void fetchNotifications(page + 1, true)}
          className="border-t border-slate-200 px-4 py-3 text-xs font-semibold text-cyan-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-cyan-400 dark:hover:bg-slate-800/50"
        >
          Xem thông báo trước đó
        </button>
      )}
      {menuId &&
        (() => {
          const item = notifications.find(
            (notification) => notification.id === menuId,
          );
          if (!item) return null;
          return createPortal(
            <div
              ref={itemMenuRef}
              data-notification-menu
              style={{ top: itemMenuPosition.top, left: itemMenuPosition.left }}
              className="fixed z-[100] w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.22)] dark:border-slate-700 dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={async () => {
                  setMenuId(null);
                  const nextIsRead = !item.isRead;
                  try {
                    if (nextIsRead)
                      await notificationService.markAsRead(item.id);
                    else await notificationService.markAsUnread(item.id);
                    setNotifications((previous) =>
                      nextIsRead && filter === "unread"
                        ? previous.filter((entry) => entry.id !== item.id)
                        : previous.map((entry) =>
                            entry.id === item.id
                              ? { ...entry, isRead: nextIsRead }
                              : entry,
                          ),
                    );
                    if (nextIsRead && filter === "unread")
                      setTotalCount((value) => Math.max(0, value - 1));
                    onUnreadCountChange();
                  } catch (cause) {
                    setError(
                      getFriendlyErrorMessage(
                        cause,
                        nextIsRead
                          ? "Không thể đánh dấu đã đọc."
                          : "Không thể đánh dấu chưa đọc.",
                      ),
                    );
                  }
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-700"
              >
                <Check size={14} />
                {item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
              </button>
              <button
                type="button"
                onClick={() => void remove(item)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
              >
                <Trash2 size={14} />
                Xóa thông báo
              </button>
            </div>,
            document.body,
          );
        })()}
    </div>
  );
};
