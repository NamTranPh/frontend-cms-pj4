import { ApiError } from "./ApiError.ts";

const messages: Record<string, string> = {
  report_already_open: "Đã có báo cáo đang mở cho nội dung này.",
  report_not_found: "Không tìm thấy báo cáo.",
  report_invalid_transition: "Không thể chuyển trạng thái báo cáo này.",
  username_required: "Vui lòng nhập tên đăng nhập.",
  password_required: "Vui lòng nhập mật khẩu.",
  password_incorrect: "Mật khẩu không đúng.",
  access_token_invalid_or_expired: "Phiên đăng nhập đã hết hạn.",
  refresh_token_invalid_or_expired: "Phiên đăng nhập đã hết hạn.",
  phone_not_found: "Không tìm thấy số điện thoại.",
  user_not_found: "Không tìm thấy người dùng.",
  old_password_required: "Vui lòng nhập mật khẩu cũ.",
  new_password_required: "Vui lòng nhập mật khẩu mới.",
  old_password_incorrect: "Mật khẩu cũ không đúng.",
  new_password_same_as_old: "Mật khẩu mới phải khác mật khẩu cũ.",
  password_too_short: "Mật khẩu quá ngắn.",
  email_already_exists: "Email đã tồn tại.",
  email_not_verified: "Email chưa được xác thực.",
  account_not_active: "Tài khoản chưa hoạt động.",
  account_banned: "Tài khoản đã bị khóa.",
  account_temporarily_locked:
    "Tài khoản tạm khóa do đăng nhập sai quá nhiều lần.",
  otp_invalid: "Mã OTP không đúng.",
  otp_expired: "Mã OTP đã hết hạn.",
  otp_max_attempts_exceeded: "Bạn đã nhập OTP sai quá nhiều lần.",
  otp_resend_too_soon: "Vui lòng chờ trước khi gửi lại OTP.",
  refresh_token_revoked: "Phiên đăng nhập đã bị thu hồi.",
  admin_role_required: "Tài khoản cần quyền quản trị.",
  genre_not_found: "Không tìm thấy thể loại.",
  genre_name_already_exists: "Tên thể loại đã tồn tại.",
  actor_not_found: "Không tìm thấy diễn viên.",
  invalid_actor_ids: "Có diễn viên không hợp lệ.",
  movie_not_found: "Không tìm thấy phim.",
  movie_not_series: "Phim này không phải phim bộ.",
  movie_already_deleted: "Phim đã được xóa.",
  movie_not_deleted: "Phim chưa bị xóa nên không thể khôi phục.",
  invalid_genre_ids: "Có thể loại không hợp lệ.",
  invalid_status_transition:
    "Không thể đổi trạng thái trực tiếp; hãy dùng chức năng xuất bản.",
  movie_already_processing: "Phim đang được xử lý.",
  movie_no_video: "Phim chưa có video.",
  movie_no_ready_episodes: "Phim bộ chưa có tập sẵn sàng phát.",
  episode_already_processing: "Tập phim đang được xử lý.",
  episode_no_video: "Tập phim chưa có video.",
  episode_not_found: "Không tìm thấy tập phim.",
  episode_number_already_exists: "Số tập đã tồn tại trong phim này.",
  upload_session_not_found: "Không tìm thấy phiên tải lên.",
  upload_session_expired: "Phiên tải lên đã hết hạn.",
  upload_invalid_file_size: "Kích thước tệp không hợp lệ.",
  upload_invalid_part: "Một phần tải lên không hợp lệ.",
  upload_missing_parts: "Còn thiếu phần tải lên.",
  upload_already_completed: "Tệp đã tải lên hoàn tất.",
  favorite_already_exists: "Phim đã có trong danh sách yêu thích.",
  favorite_not_found: "Không tìm thấy phim yêu thích.",
  comment_not_found: "Không tìm thấy bình luận.",
  comment_not_owned: "Bạn chỉ có thể sửa bình luận của mình.",
  comment_parent_not_found: "Không tìm thấy bình luận cha.",
  comment_parent_mismatch: "Bình luận cha thuộc phim hoặc tập khác.",
  comment_already_liked: "Bạn đã thích bình luận này.",
  comment_like_not_found: "Bạn chưa thích bình luận này.",
  rating_not_found: "Không tìm thấy đánh giá.",
  rating_score_invalid: "Điểm đánh giá phải từ 1 đến 5.",
  membership_plan_not_found: "Không tìm thấy gói VIP.",
  membership_plan_name_already_exists: "Tên gói VIP đã tồn tại.",
  membership_required: "Cần gói VIP để xem nội dung này.",
  membership_expired: "Gói VIP đã hết hạn.",
  payment_not_found: "Không tìm thấy thanh toán.",
  payment_creation_failed: "Không tạo được đơn thanh toán.",
  payment_gateway_not_configured: "Cổng thanh toán chưa sẵn sàng.",
  playback_token_secret_missing: "Dịch vụ phát video chưa sẵn sàng.",
  payment_verification_failed: "Không xác minh được thanh toán.",
  payment_link_expired: "Liên kết thanh toán đã hết hạn.",
  refund_not_found: "Không tìm thấy yêu cầu hoàn tiền.",
  refund_cannot_be_processed:
    "Không thể xử lý yêu cầu hoàn tiền ở trạng thái này.",
  payment_order_not_refundable: "Đơn thanh toán không đủ điều kiện hoàn tiền.",
  refund_window_expired: "Đã quá 24 giờ kể từ khi thanh toán thành công. Đơn hàng không còn đủ điều kiện yêu cầu hoàn tiền.",
  refund_already_requested: "Đơn hàng này đã có yêu cầu hoàn tiền. Hãy xem trạng thái yêu cầu bên dưới.",
  episode_not_ready: "Tập phim chưa sẵn sàng phát.",
  movie_not_single: "Phim này không phải phim lẻ.",
  movie_not_ready: "Phim chưa sẵn sàng phát.",
  playback_token_invalid: "Phiên phát video không hợp lệ.",
  invalid_file_type: "Định dạng tệp không hợp lệ.",
  file_too_large: "Tệp vượt quá kích thước cho phép.",
  bad_credentials: "Email hoặc mật khẩu không đúng.",
  validation_failed: "Dữ liệu nhập chưa hợp lệ.",
  resource_not_found: "Không tìm thấy dữ liệu.",
  unauthorized: "Vui lòng đăng nhập lại.",
  access_denied: "Bạn không có quyền thực hiện thao tác này.",
  bad_request: "Yêu cầu không hợp lệ.",
  too_many_requests: "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
  internal_server_error: "Hệ thống đang gặp lỗi. Vui lòng thử lại sau.",
  network_error:
    "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
};

const fieldByCode: Record<string, string> = {
  email_already_exists: "email",
  email_not_verified: "email",
  username_required: "email",
  password_required: "password",
  password_incorrect: "password",
  old_password_required: "oldPassword",
  old_password_incorrect: "oldPassword",
  new_password_required: "newPassword",
  new_password_same_as_old: "newPassword",
  password_too_short: "newPassword",
  genre_name_already_exists: "name",
  membership_plan_name_already_exists: "name",
  episode_number_already_exists: "episodeNumber",
  rating_score_invalid: "score",
};

const fieldMessages: Record<string, string> = {
  "Invalid email.": "Email không hợp lệ.",
  "Email is required.": "Vui lòng nhập email.",
  "Password is required.": "Vui lòng nhập mật khẩu.",
  "Name is required.": "Vui lòng nhập tên.",
};

function translateFieldMessage(value: string): string {
  if (fieldMessages[value]) return fieldMessages[value];
  const size = value.match(/size must be between (\d+) and (\d+)/i);
  if (size) return `Độ dài phải từ ${size[1]} đến ${size[2]} ký tự.`;
  const minimum = value.match(/must be greater than or equal to (\d+)/i);
  if (minimum) return `Giá trị phải từ ${minimum[1]} trở lên.`;
  if (/must not be blank|must not be empty|required/i.test(value))
    return "Vui lòng nhập thông tin này.";
  if (/email/i.test(value)) return "Email không hợp lệ.";
  return "Giá trị không hợp lệ.";
}

export function getErrorPresentation(error: unknown): {
  message: string | null;
  fields: Record<string, string>;
} {
  if (!(error instanceof ApiError))
    return { message: "Không thể kết nối. Vui lòng thử lại.", fields: {} };
  const fields = Object.fromEntries(
    Object.entries(error.fieldErrors).map(([field, value]) => [
      field,
      translateFieldMessage(value),
    ]),
  );
  const field = error.code && fieldByCode[error.code];
  if (field && !fields[field]) fields[field] = messages[error.code!];
  return {
    fields,
    message: Object.keys(fields).length
      ? null
      : (error.code && messages[error.code]) ||
        "Có lỗi xảy ra. Vui lòng thử lại.",
  };
}

/** Thông điệp một dòng dùng cho toast và trạng thái lỗi không gắn với ô nhập. */
export function getFriendlyErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) return fallback;
  const presentation = getErrorPresentation(error);
  return presentation.message ?? Object.values(presentation.fields)[0] ?? fallback;
}
