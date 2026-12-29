const labels: Record<string, string> = {
  ACTIVE: "Hoạt động",
  INACTIVE: "Ngừng hoạt động",
  BANNED: "Đã khóa",
  DRAFT: "Bản nháp",
  PROCESSING: "Đang xử lý",
  READY: "Sẵn sàng phát",
  PUBLISHED: "Đã xuất bản",
  FAILED: "Thất bại",
  REJECTED: "Bị từ chối",
  PENDING: "Đang chờ",
  REVIEWING: "Đang xem xét",
  RESOLVED: "Đã giải quyết",
  COMPLETED: "Đã hoàn tất",
  CANCELLED: "Đã hủy",
  REQUESTED: "Đã yêu cầu",
  REFUNDED: "Đã hoàn tiền",
  STAGED: "Chờ xuất bản",
  EXPIRED: "Đã hết hạn",
};

export function statusMovieLabel(
  status: string | null | undefined,
  fallback = "Chưa xác định",
): string {
  if (!status) return fallback;
  return labels[status.toUpperCase()] ?? fallback;
}
