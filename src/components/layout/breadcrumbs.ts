import { ROUTES } from "../../config/routes.config";

const labels: Record<string, string> = {
  [ROUTES.ADMIN.DASHBOARD]: "Tổng quan",
  [ROUTES.ADMIN.USERS]: "Người dùng",
  [ROUTES.ADMIN.MOVIES]: "Quản lý phim",
  [ROUTES.ADMIN.REPORTS]: "Báo cáo vi phạm",
  [ROUTES.ADMIN.COMMENTS]: "Bình luận",
  [ROUTES.ADMIN.GENRES]: "Thể loại",
  [ROUTES.ADMIN.ACTORS]: "Diễn viên",
  [ROUTES.ADMIN.MEMBERSHIP]: "Gói dịch vụ",
  [ROUTES.ADMIN.PAYMENTS]: "Lịch sử mua gói",
  [ROUTES.ADMIN.REFUNDS]: "Lịch sử hoàn tiền",
  [ROUTES.ADMIN.PROFILE]: "Hồ sơ cá nhân",
  [ROUTES.ADMIN.EPISODES]: "Tập phim",
};

export function breadcrumbForPath(pathname: string): string {
  if (pathname === ROUTES.ADMIN.ROOT) return "Tổng quan";
  if (pathname === ROUTES.ADMIN.MOVIE_CREATE) return "Thêm phim";
  if (/^\/admin\/movies\/[^/]+\/edit$/.test(pathname)) return "Chỉnh sửa phim";
  return labels[pathname] ?? "CMS Management";
}
