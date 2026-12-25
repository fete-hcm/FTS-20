# Cài đặt website 20 năm CTCP Chứng khoán FPT chi nhánh TPHCM

Có 2 file: `index.html` (website) và `Code.gs` (máy chủ chạy trên Google Sheets).

## Bước 1. Tạo máy chủ

1. Tạo một Google Sheet mới bằng tài khoản Google của FETE. Đặt tên tùy ý.
2. Vào **Tiện ích mở rộng > Apps Script**. Xóa hết nội dung có sẵn, dán toàn bộ `Code.gs` vào, bấm Lưu.
3. Ở thanh trên cùng chọn hàm `setup`, bấm **Chạy**, rồi cấp quyền khi Google hỏi.
4. Mở **Nhật ký thực thi**. Chép lại mật khẩu của tài khoản quản trị `fete`.
5. Bấm **Triển khai > Tùy chọn triển khai mới > Ứng dụng web**:
   - Thực thi bằng tên: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai** (website tự kiểm tra đăng nhập)
6. Chép link kết thúc bằng `/exec`.

## Bước 2. Đưa website lên mạng

1. Mở `index.html` bằng Notepad, tìm dòng `var API_URL = '';` và dán link `/exec` vào giữa hai dấu nháy.
2. Tải `index.html` lên một kho GitHub mới (bật GitHub Pages) hoặc kéo thả vào Netlify. Nên dùng kho riêng để không ghi đè hai website hiện có.
3. Mở website, bấm **Đăng nhập** ở góc trên bên phải, dùng tài khoản `fete`. Trang Quản trị tự mở. Đổi mật khẩu ở biểu tượng Tài khoản.

## Bước 3. Trước khi mời CBNV

1. **Quản trị > Tài khoản**: dán danh sách nhân viên, chép mật khẩu được tạo và gửi riêng cho từng người.
2. Thêm tin tức, sự kiện, phòng ban, chân dung và ảnh bìa trong trang Quản trị. Mục chưa có ảnh hoặc nội dung hiển thị là ô trơn.
3. Bổ sung ảnh văn phòng, lãnh đạo, phòng ban và chân dung CBNV.

## Báo tin mới cho nhân viên

1. **Quản trị > Cài đặt**: nhập **Email nhận thông báo** (nên dùng một địa chỉ nhóm email của chi nhánh) và **Địa chỉ website**.
2. Sau khi đăng tin, sự kiện, cuộc thi, album hoặc duyệt bài, bấm **Thông báo** ở mục đó.
3. Chọn **Gửi email**, hoặc **Sao chép** rồi dán vào nhóm chat.

Nếu đã cài bản cũ: dán `Code.gs` mới, chạy lại hàm `setup` một lần để cấp quyền gửi email (dữ liệu không mất), rồi tạo phiên bản triển khai mới.
Email đi từ tài khoản Google đã cài máy chủ. Nếu nhóm email chỉ nhận thư nội bộ, hãy nhờ IT cho phép địa chỉ này gửi vào nhóm.

## Cần biết

- **Ảnh**: ảnh tải lên nằm trong một thư mục Google Drive ở chế độ "ai có link đều xem được", vì website cần hiển thị ảnh. Ai có link của một tấm ảnh thì mở được ảnh đó.
- **Bảo mật**: `index.html` là file công khai và không chứa nội dung công ty, nên không viết thông tin nội bộ vào file này. `Code.gs` có chứa số liệu ban đầu: chỉ dán vào Apps Script, không đưa lên GitHub hoặc Netlify. Tài khoản và danh sách đăng ký sự kiện chỉ quản trị viên xem được.
- **Ai xem được website**: mặc định ai có link cũng xem được nội dung đã duyệt, kể cả tên và ảnh CBNV, không cần đăng nhập. Muốn chỉ CBNV có tài khoản mới xem được thì vào **Quản trị > Cài đặt**, đặt "Cho xem website khi chưa đăng nhập" thành **Không**.
- **Khi nào cần đăng nhập**: gửi bài và lời cảm ơn ở mục Chia sẻ, bình luận, thả cảm xúc, bình chọn, trả lời câu hỏi và đăng ký sự kiện.
- **Quên mật khẩu fete**: trong Apps Script, chạy hàm `datLaiMatKhauFete` và xem nhật ký.
- **Sửa Code.gs**: phải vào **Triển khai > Quản lý các tùy chọn triển khai > Chỉnh sửa > Phiên bản mới** thì thay đổi mới có hiệu lực.
- **Sau 2027**: website tự thêm năm mới. Đổi tên, khẩu hiệu và ngày đếm ngược trong Cài đặt.
