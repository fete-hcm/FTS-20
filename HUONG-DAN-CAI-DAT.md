# Cài đặt website 20 năm CTCP Chứng khoán FPT chi nhánh TPHCM

## Cập nhật từ bản đang chạy

`index.html` đã điền sẵn link máy chủ FETE vừa triển khai tối 26/12/2026. Dữ liệu trong Google Sheet giữ nguyên. Làm đúng thứ tự:

1. Mở Google Sheet > **Tiện ích mở rộng > Apps Script**, thay toàn bộ nội dung bằng `Code.gs` mới, bấm Lưu.
2. **Triển khai > Quản lý các tùy chọn triển khai > Chỉnh sửa (biểu tượng bút chì) > Phiên bản mới > Triển khai**. Làm đúng cách này thì link `/exec` không đổi.
3. Tải `index.html` lên kho GitHub, thay file cũ. Không tải `Code.gs` lên GitHub.

Chỉ làm các bước dưới đây khi cài mới từ đầu.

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

1. Mở `index.html` bằng Notepad, tìm dòng `var API_URL = '...';` và thay link giữa hai dấu nháy bằng link `/exec` mới.
2. Tải `index.html` lên một kho GitHub mới (bật GitHub Pages) hoặc kéo thả vào Netlify. Nên dùng kho riêng để không ghi đè hai website hiện có.
3. Mở website, bấm **Đăng nhập** ở góc trên bên phải, dùng tài khoản `fete`. Trang Quản trị tự mở. Đổi mật khẩu ở biểu tượng Tài khoản.

## Bước 3. Trước khi mời CBNV

1. Trong lúc soạn nội dung: **Quản trị > Hệ thống > Cài đặt chung**, đặt "Ai xem được website" thành **Chỉ FETE**. Khi ra mắt thì đổi lại **Mọi người có link**.
2. Thêm tin tức, sự kiện, phòng ban, chân dung và ảnh bìa trong trang Quản trị. Mục chưa có ảnh hoặc nội dung hiển thị là ô trơn.

## Tài khoản và tên người gửi

- **Chỉ FETE có tài khoản** (`fete`). CBNV không đăng nhập. Tài khoản CBNV đã tạo trước đây không đăng nhập được nữa.
- **CBNV ghi họ tên và phòng ban** khi gửi bài, lời cảm ơn, thư, bình luận, đăng ký sự kiện, bình chọn và trả lời câu hỏi. Máy của họ nhớ tên cho lần sau. Thả cảm xúc không cần ghi tên.
- **Bài viết, lời cảm ơn và bình luận** đều chờ FETE duyệt. Muốn bình luận hiện ngay thì tắt duyệt trong Cài đặt chung.
- **Tên do người gửi tự ghi**, website không xác minh được. Hãy đối chiếu trước khi duyệt bài và trao quà.
- **Bình chọn, câu hỏi, đăng ký**: mỗi trình duyệt một lượt, mỗi tên và phòng ban một lượt. Người cố ý dùng nhiều máy và nhiều tên vẫn gửi được thêm.
- **Đăng ký ghi nhầm**: xóa trong Quản trị > Sự kiện > Danh sách đăng ký.

## Báo tin mới cho nhân viên

1. **Quản trị > Cài đặt**: nhập **Email nhận thông báo** (nên dùng một địa chỉ nhóm email của chi nhánh) và **Địa chỉ website**.
2. Sau khi đăng tin, sự kiện, cuộc thi, album hoặc duyệt bài, bấm **Thông báo** ở mục đó.
3. Chọn **Gửi email**, hoặc **Sao chép** rồi dán vào nhóm chat.

Nếu đã cài bản cũ: dán `Code.gs` mới, chạy lại hàm `setup` một lần để cấp quyền gửi email (dữ liệu không mất), rồi tạo phiên bản triển khai mới.
Email đi từ tài khoản Google đã cài máy chủ. Nếu nhóm email chỉ nhận thư nội bộ, hãy nhờ IT cho phép địa chỉ này gửi vào nhóm.

## Sân chơi

- **Tìm hiểu lịch sử và minigame theo tháng**: Quản trị > Sân chơi > Câu hỏi trắc nghiệm, chọn câu hỏi thuộc cuộc thi nào. Mỗi tháng tạo một cuộc thi loại Minigame với bộ câu hỏi riêng. Mỗi người trả lời một lần.
- **Bình chọn**: nhập phương án và số lựa chọn tối đa của mỗi người ở cuộc thi. Đặt ngày mở và ngày đóng, máy chủ tự chặn ngoài thời gian đó.
- **Bảng xếp hạng**: tự cộng điểm theo họ tên và phòng ban, ai xem website cũng thấy. Sửa danh hiệu, quà hoặc tắt hẳn trong Quản trị > Sân chơi > Bảng xếp hạng, danh hiệu.

## Cần biết

- **Ảnh**: ảnh tải lên nằm trong một thư mục Google Drive ở chế độ "ai có link đều xem được", vì website cần hiển thị ảnh. Ai có link của một tấm ảnh thì mở được ảnh đó.
- **Bảo mật**: `index.html` là file công khai và không chứa nội dung công ty, nên không viết thông tin nội bộ vào file này. `Code.gs` có chứa số liệu ban đầu: chỉ dán vào Apps Script, không đưa lên GitHub hoặc Netlify. Danh sách đăng ký sự kiện chỉ quản trị viên xem được.
- **Ai xem được website**: ai có link cũng xem được nội dung đã duyệt, kể cả tên và ảnh CBNV.
- **Quên mật khẩu fete**: trong Apps Script, chạy hàm `datLaiMatKhauFete` và xem nhật ký.
- **Sửa Code.gs**: phải vào **Triển khai > Quản lý các tùy chọn triển khai > Chỉnh sửa > Phiên bản mới** thì thay đổi mới có hiệu lực.
- **Sau 2027**: website tự thêm năm mới. Đổi tên, khẩu hiệu và ngày đếm ngược trong Cài đặt.
