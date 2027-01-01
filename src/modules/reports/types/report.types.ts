export type ReportStatus = "PENDING" | "REVIEWING" | "RESOLVED" | "REJECTED";
export type ReportTargetType = "COMMENT" | "MOVIE" | "USER";
export type ReportReason =
  | "SPAM"
  | "INAPPROPRIATE"
  | "COPYRIGHT"
  | "BROKEN_CONTENT"
  | "OTHER";

export interface AdminReport {
  id: string;
  reporterId: string;
  reporterName?: string | null;
  reporterAvatarUrl?: string | null;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  resolvedBy: string | null;
  adminNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface ReportFilters {
  sortBy?: string;
  sortDir?: "asc" | "desc";
  page?: number;
  limit?: number;
  status?: ReportStatus;
  targetType?: ReportTargetType;
  search?: string;
}

export const statusLabels: Record<ReportStatus, string> = {
  PENDING: "Đang chờ",
  REVIEWING: "Đang xem xét",
  RESOLVED: "Đã giải quyết",
  REJECTED: "Đã từ chối",
};
export const targetLabels: Record<ReportTargetType, string> = {
  COMMENT: "Bình luận",
  MOVIE: "Phim",
  USER: "Người dùng",
};
export const reasonLabels: Record<ReportReason, string> = {
  SPAM: "Spam",
  INAPPROPRIATE: "Nội dung không phù hợp",
  COPYRIGHT: "Bản quyền",
  BROKEN_CONTENT: "Nội dung bị lỗi",
  OTHER: "Khác",
};
