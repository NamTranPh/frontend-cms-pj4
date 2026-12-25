# Quy ước lỗi API trong FE CMS

Backend trả `code` dạng snake_case, `message` tiếng Anh và `errors` theo trường. CMS dùng `ApiError` để giữ HTTP status, `code`, `message` gốc và `fieldErrors`; `errorMessages.ts` dịch `code` sang tiếng Việt.

Thứ tự hiển thị trong form: `errors[field]` từ backend → mã nghiệp vụ gắn với trường (`email_already_exists` → `email`) → thông báo chung. Lỗi của trường hiển thị dưới ô nhập; lỗi không thuộc ô nào hiển thị bằng toast hoặc khối thông báo. Mã mới chưa có bản dịch dùng câu tiếng Việt an toàn.

401 được thử refresh token. Refresh thất bại đưa về login. 403 giữ nguyên mã lỗi để phân biệt thiếu quyền và tài khoản bị khóa. Lỗi kết nối dùng mã nội bộ `network_error`.

Các màn đọc `err.message` từ `fetchClient` nhận thông báo tiếng Việt. Form dùng `getErrorPresentation(err)` để lấy `fields` và `message`, tránh hiện toast trùng với lỗi dưới ô.

Kiểm chứng: `node --experimental-strip-types --test tests/apiError.test.mjs` và `npx.cmd tsc -b --pretty false`.
