export const formatCurrency = (amount: number = 0): string => {
  return new Intl.NumberFormat("vi-VN").format(amount) + " ₫";
};

export const formatDate = (dateStr?: string | null): string => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return dateStr;
  }
};

export const formatDateOnly = (dateStr?: string | null): string => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
};

export const formatRelativeTime = (
  dateStr?: string | null,
  now = Date.now(),
): string => {
  if (!dateStr) return "—";
  const timestamp = new Date(dateStr).getTime();
  if (!Number.isFinite(timestamp)) return "—";
  const elapsed = Math.max(0, now - timestamp);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (elapsed < minute) return "Vừa xong";
  if (elapsed < hour) return `${Math.floor(elapsed / minute)} phút trước`;
  if (elapsed < day) return `${Math.floor(elapsed / hour)} giờ trước`;
  if (elapsed < 7 * day) return `${Math.floor(elapsed / day)} ngày trước`;
  if (elapsed < 30 * day)
    return `${Math.floor(elapsed / (7 * day))} tuần trước`;
  if (elapsed < 365 * day)
    return `${Math.floor(elapsed / (30 * day))} tháng trước`;
  return `${Math.floor(elapsed / (365 * day))} năm trước`;
};
