# DESIGN.md - Movie Admin CMS Design System

## 1. Visual Theme & Atmosphere

Giao diện quản trị nền tảng phim cần truyền tải cảm giác **kiểm soát, tin cậy và hiện đại**, có cá tính Cyberpunk vừa đủ. Đây là công cụ làm việc cho quản trị viên, không phải trang quảng bá hay giao diện xem phim. Ưu tiên đọc dữ liệu nhanh, nhận biết trạng thái và thao tác chính xác trong thời gian dài.

- Dark mode là chế độ mặc định; hỗ trợ light mode đầy đủ.
- Phân lớp bằng navy/slate, viền mảnh và shadow nhẹ. Cyan là accent chính; violet/magenta/yellow chỉ dùng theo ngữ nghĩa.
- Tránh glow dày, màu neon trên diện rộng, nền đen tuyệt đối và chữ phụ tương phản thấp.
- Giữ shell CMS gồm sidebar trái và header trên cùng; breadcrumb phải cập nhật theo route.
- Header và vùng logo sidebar cao 64px ở mọi breakpoint để đường phân cách ngang khớp nhau.

## 2. Color Palette

### 2.1. Core surfaces

| Thành phần               | Dark mode | Light mode | Công dụng                 |
| ------------------------ | --------- | ---------- | ------------------------- |
| Workspace background     | `#070913` | `#f8fafc`  | Nền trang                 |
| Card/table/modal surface | `#0d1224` | `#ffffff`  | Bề mặt nội dung           |
| Sidebar/header           | `#090e1a` | `#ffffff`  | Điều hướng và topbar      |
| Border/divider           | `#162038` | `#e2e8f0`  | Tách lớp, chia hàng       |
| Primary text             | `#f8fafc` | `#0f172a`  | Tiêu đề và nội dung chính |
| Secondary text           | `#cbd5e1` | `#334155`  | Nội dung bảng, mô tả      |
| Muted text               | `#94a3b8` | `#64748b`  | Nhãn và chú thích         |

### 2.2. Accent colors

- **Neon Cyan `#00F0FF`**: accent chính dark mode, focus, dữ liệu/CTA nổi bật. Ở light mode dùng cyan/blue đậm đủ tương phản, ví dụ `#00A6FF` hoặc `#2563eb`.
- **Neon Blue `#00A6FF`**: accent phụ, link và chuỗi dữ liệu thứ hai.
- **Ultra Violet `#9D00FF`**: VIP, revenue hoặc series dữ liệu phụ.
- **Vibrant Magenta `#E100FF`**: nhấn phụ, hot/favorite; dùng tiết chế.
- **Cyber Yellow `#FFEE00`**: rating/4K; trên nền sáng dùng sắc vàng sẫm có tương phản.
- **Success `#10b981`**, **Warning `#f59e0b`**, **Danger `#f43f5e`**, **Info `#06b6d4`**: trạng thái semantic. Kết hợp icon/text/nhãn, không chỉ dựa vào màu.

`src/index.css` với Tailwind CSS v4 `@theme` là nơi khai báo token code. Design token ở đây là quy chuẩn; không duy trì một bảng màu độc lập khác.

## 3. Component Stylings

- **Cards/panels:** radius 12–16px, padding thường 16–24px, nền surface, border mảnh. Hover đổi border/background nhẹ; không phóng to card gây xô layout.
- **Header:** sticky khi phù hợp, nền bán trong suốt có backdrop blur; border đáy và shadow nhẹ để phân biệt với nội dung.
- **Sidebar:** item cao tối thiểu 44px; active state dùng nền cyan rất nhạt, chỉ báo cạnh trái và chữ/icon cyan. Nhóm con mở/đóng trong 200ms. Trên mobile chuyển thành drawer có backdrop đổi opacity 200ms.
- **Buttons:** primary dùng cyan→blue gradient hoặc token primary với tương phản chữ đạt yêu cầu; secondary trung tính; destructive dùng danger. Có hover, active, disabled, focus-visible rõ.
- **Kích thước control:** button, input một dòng, select, search và icon button trong toolbar cao 40px ở desktop, tối thiểu 44px ở mobile. Nút compact 36px chỉ dùng trong bảng/vùng dữ liệu dày đặc; label 12px semibold với khoảng cách 6px tới field. Chiều rộng theo vai trò và responsive grid, không gán số đo tùy tiện cho từng trang.
- **Nút Làm mới dữ liệu:** dùng `src/components/ui/RefreshButton.tsx` cho toolbar trang và section dữ liệu; nút vuông 40×40px ở desktop, 44×44px ở mobile, icon 16px, viền slate và hover tím nhạt ở light/dark mode. Đặt ở cuối nhóm thao tác đầu trang; dùng `aria-label` và `title` “Làm mới”. Khi tải thì icon quay và nút bị vô hiệu hóa nếu trang có trạng thái loading.
- **Tìm kiếm danh sách:** các trang dùng `src/components/ui/SearchInput.tsx` với chiều cao 40px ở desktop, 44px ở mobile, icon tìm kiếm bên trái, nút xóa bên phải khi có nội dung, radius 12px, màu nền/viền/focus thống nhất ở light và dark mode. Placeholder và hành vi lọc thuộc từng trang; ô tìm kiếm trong picker, modal hoặc bảng nội bộ được phép dùng kích thước phù hợp ngữ cảnh.
- **Thanh công cụ danh sách:** tìm kiếm tự áp dụng sau 400ms ngừng gõ và co giãn lấp phần ngang còn lại; bộ chọn sắp xếp ngày tạo đứng ngay sau ô tìm kiếm. “Tất cả” giữ mặc định của API, “Mới nhất” gửi `sortBy=createdAt&sortDir=desc`, “Cũ nhất” gửi `sortBy=createdAt&sortDir=asc`. Nút **Đặt lại** chỉ xuất hiện khi có điều kiện, dùng icon `RotateCcw` cùng nhãn; không dùng icon X và không giữ chỗ trống khi ẩn. Áp dụng cùng màu chữ/hover có tương phản ở light và dark mode.
- **Lọc danh sách:** Quản lý phim giữ tab loại phim và modal lọc nâng cao. Các bộ lọc có từ ba tiêu chí thuộc tính/trạng thái đưa vào modal; ngày tháng không tính vào ngưỡng. Trang Kiểm duyệt dùng cùng bố cục heading và thanh tìm kiếm với các trang danh sách khác.
- **Lọc ngày giao dịch:** lịch sử mua gói và hoàn tiền dùng chung `DateRangePicker` với Dashboard; chọn ngày bắt đầu/kết thúc trong một popover và áp dụng cùng lúc. Kiểm duyệt hiện chỉ có hai tiêu chí lọc nên hiển thị trực tiếp trên thanh công cụ, không mở modal.
- **Quốc tịch diễn viên:** bộ lọc và form dùng `CountryCombobox`, tìm kiếm tên quốc gia trong danh sách; option gửi chuỗi `nationality` tương thích backend. Giữ giá trị cũ ngoài danh sách khi chỉnh sửa hồ sơ.
- **Tables:** header dễ phân biệt, dòng chia bằng border mảnh; hover nhẹ. Cột thao tác có tooltip và accessible label. Bảng rộng không làm tràn toàn trang trên mobile.
- **Tiến trình tải video trong workspace phim:** phim lẻ hiển thị tiến trình ngay trong mục video của form; phim bộ hiển thị ngay dưới dòng tập đang tải. Tên tệp, phần trăm, tốc độ, thời gian còn lại, lỗi, hủy và thử lại phải ở cùng ngữ cảnh với video đó. Upload xong không đồng nghĩa video đã sẵn sàng phát; trạng thái xử lý lấy từ backend.
- **Badges:** dùng màu semantic nhất quán cho trạng thái active, pending, failed, banned, draft và VIP; luôn kèm chữ.
- **Nhãn trạng thái:** mọi status code từ API được ánh xạ sang tiếng Việt trước khi hiển thị. `ACTIVE` hiển thị **Hoạt động** thống nhất ở header, bảng, drawer và bộ lọc. Code backend chỉ dùng làm giá trị logic/query, không đặt trong nhãn hoặc toast.
- **Charts:** có đơn vị, legend, nhãn trục và tooltip; màu chuỗi khác nhau đủ phân biệt. Chỉ vẽ từ dữ liệu API thật.
- **Alerts/toasts:** success emerald, warning amber, danger rose; lỗi dành cho người dùng phải bằng tiếng Việt.
- **Icons:** dùng `lucide-react`; không dùng emoji làm icon UI.

## 4. Typography

- Font chính: Inter; fallback `-apple-system`, BlinkMacSystemFont, `Segoe UI`, Roboto, sans-serif.
- Page title: 24–28px, semibold/bold.
- Section/modal title: 18–20px, semibold.
- Body/table: 14px với line-height khoảng 20px.
- Label/caption: 12–13px; không dùng cỡ nhỏ cho trạng thái hay hành động quan trọng.
- KPI: 24–32px, bold, bật tabular numerals khi phù hợp.
- Hệ thống spacing theo bội 4/8px; ưu tiên nhịp 8, 16, 24, 32px.

## 5. Layout Principles

### 5.1. Application shell

- Sidebar desktop bên trái giữ các nhóm: Tổng quan, Người dùng, Quản lý phim, Kiểm duyệt (Báo cáo vi phạm, Bình luận), Thể loại, Diễn viên, Gói dịch vụ, Giao dịch (Lịch sử mua gói, Lịch sử hoàn tiền).
- Header có menu, breadcrumb động, theme switch, thông báo, avatar và tên người dùng.
- Trên tablet/mobile, sidebar thành drawer; toolbar được wrap; không khóa zoom.

### 5.2. Dashboard

Mockup đã chốt: `.superpowers/brainstorm/dashboard-b-v2.html`.

- Giữ header và khối chào mừng/ngày/chọn khoảng thời gian.
- Hàng KPI gồm tổng phim, DAU, lượt xem hôm nay, doanh thu tháng và báo cáo chờ.
- Biểu đồ lượt xem/phiên stream và doanh thu là hai sơ đồ riêng, có kỳ xem phù hợp.
- Các khối còn lại: trạng thái nội dung, Top 10 phim, người dùng mới và báo cáo gần đây. Gói dịch vụ có `durationDays`; quyền hội viên sau mua có `endDate`, nhưng API danh sách admin hiện không trả ngày hết hạn của từng người dùng. Vì vậy không hiển thị khối “Gói sắp hết hạn” từ API danh sách này.
- **Không hiển thị “Cảnh báo vận hành”.**
- Không bịa DAU, lượt stream, doanh thu theo chuỗi, trạng thái license hoặc top phim nếu chưa có API. Dùng trạng thái unavailable/empty có giải thích.
- KPI dùng card màu chuyển nhẹ theo ngữ nghĩa, icon nhỏ nằm cạnh nhãn trên cùng như ảnh tham chiếu, số lớn đặt ở nửa dưới và ghi chú bên dưới. Không đặt icon tách riêng sát mép phải card; giữ dữ liệu thật và nhãn kỳ đo rõ ràng.
- Card KPI chỉ trình bày số liệu, không gắn điều hướng hoặc nút dấu ba chấm. Các trang Tổng quan, Người dùng và Quản lý phim dùng icon cạnh nhãn, lớp phủ màu nhẹ và shadow khi hover. Card Giao dịch giữ nguyên cách bố trí nội dung, icon và màu hiện tại, bổ sung viền nhấn cùng lớp phủ nhẹ. Ghi chú dùng tiếng Việt dễ hiểu và mô tả đúng phạm vi số liệu; không dùng chữ viết tắt như DAU khi thẻ đang hiện tổng người dùng.
- Desktop dùng lưới; tablet giảm cột; mobile xếp một cột.

### 5.3. Users page

Mockup đã chốt: `.superpowers/brainstorm/users-movies-v1.html`.

- Giữ tìm kiếm tên/email, lọc role/status, pagination đồng bộ URL, user detail drawer, ban/unban và confirm.
- Chỉnh tiêu đề/mô tả, nhóm filter, hierarchy bảng và responsive.
- Không phát hành KPI tổng thể lấy từ phép đếm trang hiện tại. Chỉ dùng số tổng nếu service có nguồn thống kê xác thực.
- Nhóm tổng quan trang Người dùng gồm tổng kết quả từ API và các số hoạt động/VIP/đã khóa trên **trang hiện tại**, ghi rõ phạm vi ngay trong nhãn. Bảng có tiêu đề nhóm riêng và bộ lọc nằm trước bảng.

### 5.4. Movies page

- Giữ thêm phim, tìm kiếm, lọc loại/trạng thái/thể loại/độ tuổi và lọc nâng cao, reset, pagination, detail/edit, soft delete/restore, publish/retry, preview HLS, upload phim lẻ, quản lý tập phim cho series và comments drawer.
- Poster thumbnail giúp nhận diện nhưng không thay nội dung metadata. Trạng thái gồm bản nháp, đang xử lý, sẵn sàng, xuất bản, lỗi, bị từ chối/bị cấm và đã xóa theo model hiện có.
- Responsive phải giữ đầy đủ action hợp lệ theo loại phim, trạng thái và deleted state.
- Hiển thị đúng 4 metric: tổng phim khớp bộ lọc từ `totalItems` API; phim sẵn sàng trên trang; tổng phim đang xử lý/lỗi trên trang; lượt xem cộng từ phim trên trang. Ba metric cuối phải ghi rõ phạm vi trang hiện tại.
- Card metric theo Dashboard/Người dùng: icon nằm sát bên trái nhãn trên cùng, số lớn bên dưới, ghi chú phạm vi ở dòng cuối; responsive theo 1/2/4 cột.
- Hàng lọc chính xếp SearchInput, tab Tất cả/Phim lẻ/Phim bộ và nút Bộ lọc nâng cao trên cùng một hàng ở desktop; màn hẹp được phép wrap có trật tự.
- Không thêm tiêu đề phụ “Kho phim” hoặc thông tin trùng với pagination ngay trên bảng.

### 5.5. Responsive behavior

- Desktop: tận dụng lưới 12 cột; giữ nhóm thông tin liên quan gần nhau.
- Tablet: giảm số cột KPI, xếp panel theo ưu tiên, toolbar được wrap.
- Mobile: một cột; bảng chuyển thành row/card hoặc scroll trong vùng có giới hạn nếu cần giữ nhiều cột; action chính vẫn tiếp cận được.

## 6. Do's and Don'ts

Tiến độ 25/12/2026: Dashboard và Người dùng đã bắt đầu triển khai theo tài liệu này. Các vùng analytics chưa có API hiển thị trạng thái chờ; UI Quản lý phim là giai đoạn tiếp theo. Theo dõi checklist tại `plan/plan_dashboard_users_ui_25_12_2026.md`.

- ✅ Dùng màu theo semantic token, giữ contrast WCAG AA cho chữ thường và trạng thái.
- ✅ Có loading, error/retry, empty và unavailable state cho từng vùng dữ liệu.
- ✅ Có focus-visible, accessible name cho icon button và thao tác được bằng keyboard.
- ✅ Animation hover/focus ngắn khoảng 150–220ms; tôn trọng `prefers-reduced-motion`.
- Chuyển route theo `pathname` dùng fade + translateY tối đa 6px trong 200ms; đổi query/filter không chạy lại hiệu ứng trang.
- Active sidebar và tab lọc chuyển màu/nền trong 180–220ms. Tab vẫn nhận click khi đang tải; bảng cũ giữ nguyên trong lúc request mới chạy, thông báo cập nhật đặt trong khoảng trống phía trên bảng. Response cũ không ghi đè response mới.
- Theme ripple đổi sáng/tối dùng View Transitions: theme mới được reveal từ nút theme trong 3000ms; theme cũ vẫn nguyên vẹn phía ngoài mép cho tới khi reveal đi qua. Lần bấm mới ngắt transition đang chạy để cập nhật theme tiếp. Công tắc bắt sự kiện pointer ngay khi bấm, kể cả khi lớp chuyển cảnh còn hiện; không phủ lớp màu lên toàn màn hình trước khi đổi theme. Tôn trọng `prefers-reduced-motion`.
- Chuyển tiếp loading dùng skeleton giữ kích thước; nội dung success fade + translateY tối đa 8px trong 300ms, stagger tối đa 55ms cho 6 item đầu. Không trì hoãn request/nội dung, không animate error/empty như success.
- Tiến độ: `plan/plan_theme_ripple_data_loading_motion_26_12_2026.md`.
- Tiến độ sidebar, filter, control và quốc tịch: `plan/plan_cms_motion_controls_country_picker_26_12_2026.md`.
- Chuyển trang chỉ fade nội dung 200ms; không đặt `transform` hoặc animation fill mode kéo dài trên ancestor của modal `position: fixed`.
- Theme ripple và data loading motion theo `plan/plan_theme_ripple_data_loading_motion_26_12_2026.md`; hiệu ứng không trì hoãn request/nội dung.
- ✅ Tách page orchestration, presentation components, hooks, service và types theo module hiện có.
- ✅ Ưu tiên UI primitive hiện hữu; chỉ chia sẻ component khi nhiều màn có cùng hành vi.
- ❌ Không dồn toàn trang và data/API logic vào một file TSX.
- ❌ Không hiển thị số giả trong production UI.
- ❌ Không dùng màu đơn lẻ để truyền đạt trạng thái.
- ❌ Không thêm thư viện UI/chart mới nếu stack hiện có đáp ứng.
- ❌ Không xóa hoặc đổi hành vi API/action hiện tại trong công việc chỉnh giao diện.
