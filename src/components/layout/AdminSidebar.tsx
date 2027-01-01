import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { X, ChevronDown } from "lucide-react";
import { SIDEBAR_NAV_GROUPS } from "./sidebarNav";
import { Tooltip } from "../ui/Tooltip";

interface AdminSidebarProps {
  isCollapsed: boolean;
  onToggle?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isCollapsed,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const location = useLocation();

  // State mở / đóng cho từng nhóm
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {
      "finance-group": true,
    };
    SIDEBAR_NAV_GROUPS.forEach((group) => {
      if (
        group.children?.some((child) =>
          location.pathname.startsWith(child.path),
        )
      ) {
        initial[group.id] = true;
      }
    });
    return initial;
  });

  // Tự động mở nhóm khi route thay đổi
  useEffect(() => {
    SIDEBAR_NAV_GROUPS.forEach((group) => {
      if (
        group.children?.some((child) =>
          location.pathname.startsWith(child.path),
        )
      ) {
        setOpenGroups((prev) => ({ ...prev, [group.id]: true }));
      }
    });
  }, [location.pathname]);

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 bg-white dark:bg-[#090e1a] border-r border-slate-200 dark:border-[#162038] flex flex-col transition-all duration-300 ease-in-out z-50 lg:z-30 w-72 sm:w-80 ${
        isCollapsed ? "lg:w-20" : "lg:w-64"
      } ${
        isMobileOpen
          ? "translate-x-0 shadow-2xl shadow-black/40"
          : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Logo Header */}
      <div className="h-16 shrink-0 flex items-center px-4 sm:px-5 border-b border-slate-200 dark:border-[#1e293b] gap-3">
        <div className="w-9 h-9 shrink-0 flex items-center justify-center">
          <img
            src="/logo.png"
            alt="Logo hệ thống"
            className="h-full w-full object-contain"
          />
        </div>

        <div
          className={`flex flex-col overflow-hidden transition-opacity duration-200 ${
            isCollapsed ? "lg:hidden" : ""
          }`}
        >
          <span className="text-base font-extrabold text-[#002b80] dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-400 dark:to-blue-400 tracking-tight">
            HỆ THỐNG ADMIN
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider uppercase">
            Admin Portal
          </span>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden ml-auto p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Đóng sidebar"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-visible">
        {SIDEBAR_NAV_GROUPS.map((group) => {
          const IconComponent = group.icon;

          // 1. Trường hợp Menu Đơn
          if (!group.children && group.path) {
            return (
              <Tooltip
                key={group.id}
                content={group.title}
                position="right"
                disabled={!isCollapsed}
              >
                <NavLink
                  to={group.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `relative flex min-h-11 items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-[background-color,color] duration-200 group w-full ${
                      isActive
                        ? "bg-cyan-50 dark:bg-cyan-500/15 text-[#002b80] dark:text-cyan-400 font-semibold"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                    } ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-cyan-500 transition-[opacity,transform] duration-200 ${isActive ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50"}`}
                      />
                      <IconComponent
                        size={19}
                        className={`shrink-0 transition-colors duration-200 ${
                          isActive
                            ? "text-[#002b80] dark:text-cyan-400"
                            : "text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200"
                        }`}
                      />
                      <span
                        className={`truncate ${isCollapsed ? "lg:hidden" : ""}`}
                      >
                        {group.title}
                      </span>
                    </>
                  )}
                </NavLink>
              </Tooltip>
            );
          }

          // 2. Trường hợp Nhóm Menu Dropdown
          const isOpen = Boolean(openGroups[group.id]);
          const hasActiveChild = Boolean(
            group.children?.some(
              (child) =>
                location.pathname === child.path ||
                location.pathname.startsWith(child.path),
            ),
          );

          return (
            <div key={group.id} className="relative group/flyout space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isOpen}
                className={`relative flex min-h-11 items-center justify-between w-full px-3.5 py-2.5 rounded-xl font-medium text-sm transition-[background-color,color] duration-200 cursor-pointer ${
                  hasActiveChild
                    ? "text-[#002b80] dark:text-cyan-400 bg-cyan-50/60 dark:bg-cyan-500/10 font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                } ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-cyan-500 transition-[opacity,transform] duration-200 ${hasActiveChild ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50"}`}
                />
                <div className="flex items-center gap-3 truncate">
                  <IconComponent
                    size={19}
                    className={`shrink-0 transition-colors duration-200 ${
                      hasActiveChild
                        ? "text-[#002b80] dark:text-cyan-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                  <span
                    className={`truncate font-semibold text-xs uppercase tracking-wider ${
                      isCollapsed ? "lg:hidden" : ""
                    }`}
                  >
                    {group.title}
                  </span>
                </div>

                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform duration-200 shrink-0 ${isCollapsed ? "lg:hidden" : ""} ${
                    isOpen ? "rotate-180 text-cyan-500" : ""
                  }`}
                />
              </button>

              {/* Danh sách Menu Con */}
              {group.children && (
                <div
                  inert={!isOpen}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"} ${isCollapsed ? "lg:hidden" : ""}`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="pl-6 pr-1 py-0.5 space-y-1 ml-3 border-l border-slate-200/80 dark:border-slate-800/80">
                      {group.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          onClick={onCloseMobile}
                          className={({ isActive }) =>
                            `flex flex-col justify-center min-h-10 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200 ${
                              isActive
                                ? "bg-cyan-50 dark:bg-cyan-500/15 text-[#002b80] dark:text-cyan-400 font-semibold"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/40"
                            }`
                          }
                        >
                          <span className="truncate">{child.title}</span>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Khi Sidebar đang thu gọn  */}
              {isCollapsed && group.children && (
                <div className="hidden lg:block absolute left-full top-0 pl-2 z-50 opacity-0 invisible group-hover/flyout:opacity-100 group-hover/flyout:visible transition-all duration-150 pointer-events-none group-hover/flyout:pointer-events-auto">
                  <div className="w-48 rounded-xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-[#1e293b] shadow-xl p-2 relative before:absolute before:-left-3 before:top-0 before:bottom-0 before:w-4 before:content-['']">
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {group.title}
                    </div>
                    <div className="pt-1.5 space-y-0.5">
                      {group.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          onClick={onCloseMobile}
                          className={({ isActive }) =>
                            `block px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                              isActive
                                ? "bg-cyan-50 dark:bg-cyan-500/15 text-[#002b80] dark:text-cyan-400 font-semibold"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                            }`
                          }
                        >
                          <span className="truncate">{child.title}</span>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
