import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

export const AdminLayout: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const location = useLocation();

  // Tự đóng Sidebar 
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsSidebarCollapsed((prev) => !prev);
    } else {
      setIsMobileSidebarOpen((prev) => !prev);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--cms-bg)] text-slate-800 dark:text-slate-100 flex transition-colors duration-200 relative overflow-x-hidden">
      {/* Lớp phủ mờ */}
      <div
        onClick={() => setIsMobileSidebarOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200 ${
          isMobileSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sidebar */}
      <AdminSidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div
        className={`min-w-0 flex-1 flex flex-col min-h-screen w-full transition-all duration-300 ease-in-out ml-0 ${
          isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <AdminHeader
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full max-w-[1720px] mx-auto">
          <div key={location.pathname} className="cms-route-enter min-w-0 w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
