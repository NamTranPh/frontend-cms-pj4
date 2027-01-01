# API_ERRORS.md - Quy chuẩn xử lý lỗi API FE CMS

## 1. Mục đích và phạm vi

Định nghĩa cách FE CMS đọc lỗi envelope từ backend, giữ metadata phục vụ xử lý và trình bày thông báo tiếng Việt đúng nơi. Quy ước này áp dụng cho `fetchClient`, service, form, page và các màn không có form.

## 2. Contract lỗi Backend

Backend trả flat envelope theo `ApiResponseDto`:

```json
{
  "status": "error",
  "code": "email_already_exists",
  "message": "Email already exists.",
  "data": null,
  "pagination": null,
  "errors": null,
  "timestamp": "2026-12-25T10:00:00Z"
}
```

- `code` dùng `snake_case`, ví dụ `admin_unauthorized`, `movie_not_found`, `email_already_exists`.
- `message` là nội dung gốc từ backend, hiện được quy ước bằng tiếng Anh.
- `errors` có thể chứa lỗi theo key trường; cấu trúc thực tế cần được parse an toàn.
- HTTP status là status vận chuyển, không thay thế business `code`.

## 3. FE ApiError

Khi response thất bại, `fetchClient` tạo và throw `ApiError`, giữ các thuộc tính:

| Thuộc tính        | Nội dung                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `status`          | HTTP status; lỗi mạng không có response dùng giá trị sentinel đã định nghĩa trong type/implementation |
| `code`            | business code backend; khi không kết nối backend là `network_error`                                   |
| `backendMessage`  | message nguyên gốc backend, chỉ dùng cho chẩn đoán/log nội bộ                                         |
| `message`         | thông báo tiếng Việt an toàn dành cho giao diện                                                       |
| `fieldErrors`     | map lỗi validation theo trường, lấy từ envelope `errors`                                              |

Không đưa raw response, stack trace, token hoặc `backendMessage` trực tiếp vào giao diện.

## 4. Trách nhiệm từng tầng

### 4.1. `fetchClient`

- Parse response/envelope có kiểm tra kiểu dữ liệu; xử lý được body rỗng hoặc JSON sai định dạng.
- Với API error: giữ `status`, `code`, `backendMessage`, `fieldErrors`; tra bản dịch để gán `message` tiếng Việt.
- Với lỗi kết nối: throw `ApiError` có `code: "network_error"` và message tiếng Việt.
- Với HTTP 401: chỉ chạy flow refresh token hiện có; khi refresh thất bại thực hiện logout/redirect theo quy ước auth.
- Với HTTP 403: giữ nguyên business code để UI phân biệt không có quyền với tài khoản bị khóa.

### 4.2. Service

- Khi thành công, unwrap và trả `Promise<T>` hoặc `Promise<ApiResponse<T>>` theo contract module.
- Khi thất bại, để `fetchClient` throw `ApiError`.
- Không map code sang tiếng Việt hoặc thay lỗi bằng `new Error(message)` làm mất `status`, `code` hay `fieldErrors`.

### 4.3. `errorMessages.ts`

- Là nguồn tập trung ánh xạ code backend sang tiếng Việt.
- Code chưa được biết phải dùng câu dự phòng tiếng Việt; không hiển thị code hay raw English message như thông báo chính.
- Có mapping từ business code tới field khi backend không cung cấp `errors[field]`, ví dụ `email_already_exists` → `email`.

### 4.4. Form và màn hình

Form gọi:

```ts
getErrorPresentation(err): {
  fields: Record<string, string>;
  message: string | null;
}
```

Ưu tiên gắn lỗi theo từng field:

1. `errors[field]` từ backend.
2. Business code được ánh xạ vào field, nếu field đó chưa có lỗi từ bước 1.
3. Lỗi không gắn được field trở thành `message` chung.

- Lỗi field hiển thị ngay dưới input tương ứng.
- Lỗi chung hiển thị bằng toast hoặc khối thông báo.
- Không hiện toast lần hai cho cùng lỗi đã đặt dưới field.
- Màn không có form có thể hiển thị `err.message`.
- `backendMessage` chỉ dành cho log/chẩn đoán; không render cho người dùng.

## 5. Bảng mã và thông báo

Bảng mapping phải theo `ErrorCode.java` của backend và được duy trì trong `src/api/errorMessages.ts`. Khi thêm code, ghi message tiếng Việt ngắn, dễ hiểu; không dựa vào status để đoán ý nghĩa nghiệp vụ. `email_already_exists` phải gắn đúng ô email và không được hiện chuỗi code thô.

Với luồng hoàn tiền, `payment_order_not_refundable`, `refund_window_expired` và `refund_already_requested` được dịch tại `src/api/errorMessages.ts`. Trang và drawer lấy thông điệp từ `getErrorPresentation` hoặc `getFriendlyErrorMessage`; không viết nhánh dịch mã lỗi trong component.

## 6. Kiểm chứng

Khi sửa logic error handling chạy:

```powershell
node --experimental-strip-types --test tests/apiError.test.mjs
npx.cmd tsc -b --pretty false
```

Test cần bao phủ: lỗi một/nhiều field, `email_already_exists`, mã đã biết, mã lạ, body không phải JSON, lỗi mạng (`network_error`), 401 refresh thành công/thất bại, 403 với code được giữ nguyên và lỗi chung không sinh toast trùng lỗi field.

## 7. Liên kết với project rules

- `AGENTS.md` §18: HTTP/network layer và `ApiError`.
- `AGENTS.md` §19 và §19.1: API contract, service và dịch lỗi.
- `AGENTS.md` §23: cách trình bày lỗi trong form/toast.
