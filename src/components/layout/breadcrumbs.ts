import { ROUTES } from "../../config/routes.config";

const labels: Record<string, string> = {
  [ROUTES.ADMIN.DASHBOARD]: "Tổng Quan",
  [ROUTES.ADMIN.USERS]: "Người Dùng",
  [ROUTES.ADMIN.MOVIES]: "Quản Lý Phim",
  [ROUTES.ADMIN.REPORTS]: "Báo Cáo Vi Phạm",
  [ROUTES.ADMIN.COMMENTS]: "Bình Luận",
  [ROUTES.ADMIN.GENRES]: "Thể Loại",
  [ROUTES.ADMIN.ACTORS]: "Diễn Viên",
  [ROUTES.ADMIN.MEMBERSHIP]: "Gói Dịch Vụ",
  [ROUTES.ADMIN.PAYMENTS]: "Lịch Sử Mua Gói",
  [ROUTES.ADMIN.REFUNDS]: "Lịch Sử Hoàn Tiền",
  [ROUTES.ADMIN.PROFILE]: "Hồ Sơ Cá Nhân",
  [ROUTES.ADMIN.EPISODES]: "Tập Phim",
};

export function breadcrumbForPath(pathname: string): string {
  if (pathname === ROUTES.ADMIN.ROOT) return "Tổng Quan";
  if (pathname === ROUTES.ADMIN.MOVIE_CREATE) return "Thêm Phim";
  if (/^\/admin\/movies\/[^/]+\/edit$/.test(pathname)) return "Chỉnh Sửa Phim";
  return labels[pathname] ?? "CMS Management";
}
