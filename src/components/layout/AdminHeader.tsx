import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { breadcrumbForPath } from "./breadcrumbs";
import { Menu, LogOut, User, Bell, ChevronDown, KeyRound } from "lucide-react";
import { ROUTES } from "../../config/routes.config";
import { useAuth } from "../../modules/auth/hooks/useAuth";
import { useProfile } from "../../modules/profile/hooks/useProfile";
import { useToast } from "../feedback";
import { ThemeToggle } from "../ui/ThemeToggle";
import { Avatar } from "../ui/Avatar";
import { NotificationDropdown } from "../../modules/notifications/components/NotificationDropdown";
import { notificationService } from "../../modules/notifications/services/notificationService";
import { statusMovieLabel } from "../../utils/statusMovieLabels";

interface AdminHeaderProps {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleSidebar,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { logout } = useAuth();
  const { profile: user } = useProfile();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationAreaRef = useRef<HTMLDivElement>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = React.useCallback(async () => {
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch {
      setUnreadCount(0);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (!isNotificationOpen) return;
    const handleNotificationOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        target.closest("[data-notification-menu]") ||
        notificationAreaRef.current?.contains(target)
      ) {
        return;
      }
      setIsNotificationOpen(false);
    };
    document.addEventListener("mousedown", handleNotificationOutside);
    return () => document.removeEventListener("mousedown", handleNotificationOutside);
  }, [isNotificationOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info("Đã đăng xuất khỏi hệ thống", "Thông báo");
    } catch {
      toast.error("Đăng xuất xảy ra lỗi, vui lòng thử lại", "Lỗi");
    } finally {
      navigate(ROUTES.PUBLIC.LOGIN);
    }
  };

  return (
    <header className="h-16 shrink-0 bg-white/95 dark:bg-[#090e1a]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#263754] shadow-[0_3px_10px_rgba(15,23,42,0.08)] dark:shadow-[0_3px_12px_rgba(38,55,84,0.38),0_1px_0_rgba(0,240,255,0.07)] px-4 sm:px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      {/* Nút Toggle mở/đóng Sidebar */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 sm:p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-cyan-500 dark:hover:text-[#00F0FF] hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
          title="Đóng / Mở Sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          <span>Hệ thống</span>
          <span>/</span>
          <span className="text-[#00A6FF] dark:text-[#00F0FF] font-semibold">
            {breadcrumbForPath(location.pathname)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        <ThemeToggle />

        <div ref={notificationAreaRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsNotificationOpen((prev) => !prev);
              setIsDropdownOpen(false);
            }}
            className="relative inline-flex items-center justify-center p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            title="Thông báo hệ thống"
          >
            <Bell size={18} />

            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-60 animate-ping" />
                <span className="relative inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-[#0d1224]">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              </span>
            )}
          </button>

          <NotificationDropdown
            isOpen={isNotificationOpen}
            onClose={() => setIsNotificationOpen(false)}
            unreadCount={unreadCount}
            onUnreadCountChange={fetchUnreadCount}
          />
        </div>

        <div
          ref={dropdownRef}
          className="relative pl-3 border-l border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent hover:border-slate-200 dark:hover:border-slate-700/60 transition-all cursor-pointer group"
            aria-expanded={isDropdownOpen}
          >
            <Avatar
              src={user?.profileUrl}
              name={user?.name || "Administrator"}
              size="md"
              shape="circle"
              loading="eager"
              className="shadow-md shadow-cyan-500/10"
            />

            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                {user?.name || "Administrator"}
              </span>
              <span className="text-[10px] text-[#002b80] dark:text-cyan-400 font-semibold uppercase tracking-wider">
                {user?.role || "ADMIN"}
              </span>
            </div>

            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform duration-200 ${
                isDropdownOpen
                  ? "rotate-180 text-[#002b80] dark:text-cyan-400"
                  : "group-hover:text-slate-600 dark:group-hover:text-slate-300"
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-slate-800 shadow-xl shadow-black/10 dark:shadow-black/50 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                  {user?.name || "Administrator"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {user?.email || "admin@gmail.com"}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 uppercase tracking-wider">
                    {user?.role || "ADMIN"}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    {statusMovieLabel(user?.accountStatus, "Hoạt động")}
                  </span>
                </div>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate(ROUTES.ADMIN.PROFILE);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:text-[#002b80] dark:hover:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                >
                  <User size={15} className="text-slate-400" />
                  <span>Hồ sơ cá nhân</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate(`${ROUTES.ADMIN.PROFILE}?tab=password`);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:text-[#002b80] dark:hover:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                >
                  <KeyRound size={15} className="text-slate-400" />
                  <span>Đổi mật khẩu</span>
                </button>
              </div>

              <div className="my-1 border-t border-slate-100 dark:border-slate-800/80" />

              <div className="px-2 py-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors text-left cursor-pointer"
                >
                  <LogOut size={15} />
                  <span>Đăng xuất hệ thống</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
