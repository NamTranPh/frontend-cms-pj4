import {
  Film,
  TrendingUp,
  Calendar,
  DollarSign,
  Heart,
  ArrowDownToLine,
  Clock,
} from "lucide-react";

import { useProfile } from "../../profile/hooks/useProfile";

export const DashboardPage: React.FC = () => {
  const { profile: user } = useProfile();
  const accountName = user?.name || user?.email || "Admin Manager";

  return (
    <div className="space-y-6">
      {/* 1. Header Chào Mừng Phong Cách Cyberpunk (Theo Ảnh 1) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 transition-colors">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Chào mừng{" "}
            <span className="text-[#00A6FF] dark:text-[#00F0FF] font-black drop-shadow-[0_0_12px_rgba(0,240,255,0.4)]">
              {accountName}
            </span>{" "}
            đến với hệ thống quản trị
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 leading-relaxed max-w-3xl">
            Hệ thống quản lý trung tâm toàn diện: Phim, Tập phim HLS Streaming,
            Tài khoản người dùng, Gói VIP và Giao dịch thanh toán tự động PayOS.
          </p>
        </div>

        {/* Badge ngày tháng hệ thống */}
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm shrink-0 self-start md:self-auto">
          <Calendar size={15} className="text-[#00A6FF] dark:text-[#00F0FF]" />
          <span>Hôm nay, 27/10/2026</span>
        </div>
      </div>

      {/* 2. Thẻ Thống Kê Gradient Neon Cyberpunk (Theo Ảnh 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {/* Doanh thu VIP */}
        <div className="p-5 rounded-2xl bg-white dark:bg-linear-to-br dark:from-[#9D00FF]/25 dark:via-[#0d1224] dark:to-[#070913] border border-slate-200 dark:border-[#9D00FF]/40 shadow-sm hover:shadow-md dark:hover:shadow-[0_0_25px_rgba(157,0,255,0.3)] transition-all group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Doanh thu VIP (Earnings)
            </span>
            <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-[#9D00FF]/20 text-[#9D00FF] dark:text-[#E100FF] flex items-center justify-center shadow-[0_0_10px_rgba(157,0,255,0.3)]">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-wide">
            $ 3,124
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-[#00F0FF] font-semibold mt-1 flex items-center gap-1">
            <TrendingUp size={12} /> +18.2% so với tháng trước
          </div>
        </div>

        {/* Lượt xem / Tải phim */}
        <div className="p-5 rounded-2xl bg-white dark:bg-linear-to-br dark:from-[#00F0FF]/20 dark:via-[#0d1224] dark:to-[#070913] border border-slate-200 dark:border-[#00F0FF]/40 shadow-sm hover:shadow-md dark:hover:shadow-[0_0_25px_rgba(0,240,255,0.3)] transition-all group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Lượt phát Streaming (Views)
            </span>
            <div className="w-8 h-8 rounded-full bg-cyan-50 dark:bg-[#00F0FF]/20 text-[#00A6FF] dark:text-[#00F0FF] flex items-center justify-center shadow-[0_0_10px_rgba(0,240,255,0.3)]">
              <ArrowDownToLine size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-wide">
            1,340,230
          </div>
          <div className="text-[11px] text-[#00A6FF] dark:text-[#00F0FF] mt-1 font-medium">
            Băng thông HLS ổn định
          </div>
        </div>

        {/* Yêu thích */}
        <div className="p-5 rounded-2xl bg-white dark:bg-linear-to-br dark:from-[#E100FF]/20 dark:via-[#0d1224] dark:to-[#070913] border border-slate-200 dark:border-[#E100FF]/40 shadow-sm hover:shadow-md dark:hover:shadow-[0_0_25px_rgba(225,0,255,0.3)] transition-all group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Phim Yêu Thích (Favorites)
            </span>
            <div className="w-8 h-8 rounded-full bg-pink-50 dark:bg-[#E100FF]/20 text-[#E100FF] flex items-center justify-center shadow-[0_0_10px_rgba(225,0,255,0.3)]">
              <Heart size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-wide">
            135,020
          </div>
          <div className="text-[11px] text-pink-600 dark:text-[#FFEE00] mt-1 font-medium">
            Tương tác tăng 12%
          </div>
        </div>

        {/* Kho nội dung Phim */}
        <div className="p-5 rounded-2xl bg-white dark:bg-linear-to-br dark:from-[#FFEE00]/15 dark:via-[#0d1224] dark:to-[#070913] border border-slate-200 dark:border-[#FFEE00]/40 shadow-sm hover:shadow-md dark:hover:shadow-[0_0_25px_rgba(255,238,0,0.25)] transition-all group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Tổng Số Phim & Tập
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-[#FFEE00]/20 text-amber-600 dark:text-[#FFEE00] flex items-center justify-center shadow-[0_0_10px_rgba(255,238,0,0.3)]">
              <Film size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-wide">
            1,578
          </div>
          <div className="text-[11px] text-amber-600 dark:text-[#FFEE00] mt-1 font-medium">
            128 bộ phim đã xuất bản
          </div>
        </div>
      </div>

      {/* 3. Khu vực Biểu Đồ Sóng Cyberpunk Lượn Sóng Smooth Wave Chart (Theo Ảnh 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Cột Trái (7/12): Average Charts - Biểu đồ sóng phát quang */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-sm flex flex-col justify-between relative overflow-hidden">
          {/* Lưới Grid Cyberpunk chìm */}
          <div className="absolute inset-0 bg-[radial-gradient(#00F0FF_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Average Charts</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#00F0FF]/15 text-[#00A6FF] dark:text-[#00F0FF] border border-[#00F0FF]/30 font-mono">
                  LIVE HUD
                </span>
              </h2>
              {/* Legend chú thích */}
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Streaming Views
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#E100FF] shadow-[0_0_8px_#E100FF]" />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Transcode Traffic
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Biểu đồ lưu lượng truy cập và xử lý video HLS hàng tuần
            </p>

            {/* SVG Cyberpunk Smooth Area/Wave Chart (Theo Ảnh 1) */}
            <div className="h-64 relative w-full pt-2 pb-2 px-1">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 700 220" preserveAspectRatio="none">
                <defs>
                  {/* Gradient Neon Cyan Fill */}
                  <linearGradient id="cyberCyanFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.0" />
                  </linearGradient>
                  {/* Gradient Vibrant Magenta Fill */}
                  <linearGradient id="cyberMagentaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E100FF" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#E100FF" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Đường Grid kẻ ngang mờ */}
                <line x1="0" y1="50" x2="700" y2="50" stroke="#1e293b" strokeDasharray="4 4" strokeOpacity="0.6" />
                <line x1="0" y1="110" x2="700" y2="110" stroke="#1e293b" strokeDasharray="4 4" strokeOpacity="0.6" />
                <line x1="0" y1="170" x2="700" y2="170" stroke="#1e293b" strokeDasharray="4 4" strokeOpacity="0.6" />

                {/* Sóng 2: Magenta Area + Path */}
                <path
                  d="M 0 160 C 90 180, 160 70, 240 100 C 320 130, 390 40, 480 80 C 560 120, 630 60, 700 130 L 700 220 L 0 220 Z"
                  fill="url(#cyberMagentaFill)"
                />
                <path
                  d="M 0 160 C 90 180, 160 70, 240 100 C 320 130, 390 40, 480 80 C 560 120, 630 60, 700 130"
                  fill="none"
                  stroke="#E100FF"
                  strokeWidth="3.5"
                  className="drop-shadow-[0_0_10px_#E100FF]"
                />

                {/* Sóng 1: Cyan Area + Path */}
                <path
                  d="M 0 130 C 80 80, 170 150, 250 80 C 330 20, 410 140, 490 60 C 570 10, 630 110, 700 80 L 700 220 L 0 220 Z"
                  fill="url(#cyberCyanFill)"
                />
                <path
                  d="M 0 130 C 80 80, 170 150, 250 80 C 330 20, 410 140, 490 60 C 570 10, 630 110, 700 80"
                  fill="none"
                  stroke="#00F0FF"
                  strokeWidth="3.5"
                  className="drop-shadow-[0_0_12px_#00F0FF]"
                />
              </svg>

              {/* Nhãn trục X 01 - 08 */}
              <div className="flex justify-between text-[11px] text-slate-400 font-mono pt-3 px-2 border-t border-slate-200 dark:border-[#162038]">
                <span>01</span>
                <span>02</span>
                <span>03</span>
                <span>04</span>
                <span>05</span>
                <span>06</span>
                <span>07</span>
                <span>08</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 text-xs text-slate-500 dark:text-slate-400">
            <span>Dữ liệu thống kê tự động đồng bộ thời gian thực qua Backend</span>
            <span className="text-[#00A6FF] dark:text-[#00F0FF] font-semibold cursor-pointer hover:underline">
              Xem báo cáo chi tiết →
            </span>
          </div>
        </div>

        {/* Cột Phải (5/12): Analytics & Vòng Tròn Phần Trăm */}
        <div className="lg:col-span-5 space-y-5">
          {/* Card: Thanh tiến độ phân tích (Analytical Bars) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center justify-between">
              <span>Analytical Status</span>
              <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
            </h3>

            <div className="space-y-3.5">
              {/* Thanh 1 */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600 dark:text-slate-400">
                    Tài khoản Active
                  </span>
                  <span className="text-slate-900 dark:text-slate-100">
                    98%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-linear-to-r from-[#00A6FF] to-[#00F0FF] rounded-full shadow-[0_0_8px_#00F0FF]"
                    style={{ width: "98%" }}
                  />
                </div>
              </div>

              {/* Thanh 2 */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600 dark:text-slate-400">
                    Transcode 1080p sẵn sàng
                  </span>
                  <span className="text-slate-900 dark:text-slate-100">
                    75%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-linear-to-r from-[#00F0FF] to-[#00F0FF] rounded-full shadow-[0_0_8px_#00F0FF]"
                    style={{ width: "75%" }}
                  />
                </div>
              </div>

              {/* Thanh 3 */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600 dark:text-slate-400">
                    Đơn PayOS tự động khớp
                  </span>
                  <span className="text-slate-900 dark:text-slate-100">
                    85%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-linear-to-r from-[#9D00FF] to-[#E100FF] rounded-full shadow-[0_0_8px_#E100FF]"
                    style={{ width: "85%" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card: Bộ 3 Vòng Tròn Phần Trăm (Circular Rings) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-sm">
            <div className="grid grid-cols-3 gap-3 text-center">
              {/* Vòng 1 */}
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full border-4 border-[#00F0FF] border-t-transparent flex items-center justify-center mb-2 shadow-[0_0_12px_rgba(0,240,255,0.35)]">
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                    75%
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  MinIO S3
                </span>
                <span className="text-[10px] text-slate-400">Dung lượng</span>
              </div>

              {/* Vòng 2 */}
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full border-4 border-[#00A6FF] border-t-transparent flex items-center justify-center mb-2 shadow-[0_0_12px_rgba(0,166,255,0.35)]">
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                    50%
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Server CPU
                </span>
                <span className="text-[10px] text-slate-400">Hiệu năng</span>
              </div>

              {/* Vòng 3 */}
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full border-4 border-[#E100FF] border-t-transparent flex items-center justify-center mb-2 shadow-[0_0_12px_rgba(225,0,255,0.35)]">
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                    96%
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  API Health
                </span>
                <span className="text-[10px] text-slate-400">Tốc độ</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Hộp Cập Nhật Gần Đây (Recent Update Box) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#00A6FF] dark:text-[#00F0FF]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Recent Update (Hoạt động hệ thống gần nhất)
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#00A6FF] dark:text-[#00F0FF]">
            Cập nhật lúc 01/12/2026 - Tự động đối soát
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Hệ thống vừa hoàn tất transcode 3 tập phim mới sang chuẩn HLS Adaptive
          Streaming và ghi nhận 2 giao dịch gói VIP PayOS được tự động cộng hạn
          dùng cho thành viên. Mọi dịch vụ chạy ổn định.
        </p>
      </div>
    </div>
  );
};
