# Hướng dẫn đọc `common.js`

`common.js` chứa các hàm nhiều trang cùng sử dụng. Các trang nạp `data.js` trước, nên khi chạy, những hàm trong `common.js` có thể dùng dữ liệu `db` và các key được khai báo ở đó.

## Người dùng và quyền xem

`layNguoiDangNhap()` đọc id đã lưu trong `localStorage`, rồi gọi `timNguoiDung()` để tìm tài khoản tương ứng. Nếu chưa đăng nhập hoặc không tìm thấy tài khoản, kết quả là `null`.

`duocXem(user, item)` kiểm tra theo thứ tự:

1. Tác giả xem được nội dung của mình.
2. Nội dung `onlyme` không hiển thị cho người khác, kể cả mod.
3. Mod xem được các nội dung còn lại.
4. Người dùng khác chỉ xem nội dung đã duyệt: `public` dành cho mọi người; `friends` dành cho bạn bè của tác giả.

Thứ tự này quan trọng: nội dung riêng tư được xét trước quyền mod.

## Hiển thị dữ liệu

Các hàm như `tenPhamVi()` và `dinhDangNgay()` đổi dữ liệu thành dạng dễ đọc. `nhanPhamVi()` và `nhanTrangThai()` tạo chuỗi HTML để hiển thị nhãn.

`xuLyKyTuDacBiet()` đổi các ký tự có ý nghĩa trong HTML, ví dụ `<` thành `&lt;`, để nội dung người dùng nhập được hiển thị như chữ. Khi ghép dữ liệu vào chuỗi HTML, cần xử lý dữ liệu trước khi gán chuỗi vào `innerHTML`.

`taoAnhVideo()` nhận link web `http://` hoặc `https://`, và đường dẫn tương đối trong thư mục `assets/`. Hàm kiểm tra phần cuối của link để nhận diện ảnh hoặc video; link YouTube được chuyển thành link nhúng. Link không thuộc các loại đó sẽ được hiển thị như một liên kết thông thường. `laLinkHopLe()` chỉ kiểm tra link web và được dùng để kiểm tra link nhập từ form.

## Thông báo

`hienThongBao()` hiện thông báo ngắn trên trang rồi tự ẩn sau 3 giây.

Khi chuyển trang, trang cũ không giữ trạng thái JavaScript. Vì vậy `luuThongBaoChuyenTrang()` tạm lưu lời nhắn trong `localStorage`; trang mới gọi `hienThongBaoChuyenTrang()` để đọc, hiển thị rồi xóa lời nhắn đó.

## Thanh menu

`renderThanhMenu()` cập nhật các liên kết và khu vực tài khoản dựa trên người đang đăng nhập. Nếu là thành viên, trang hiện nút chuông; `moThongBao()` tạo danh sách thông báo và đánh dấu chúng đã đọc.

`moMenu()` bật hoặc tắt menu thu gọn trên màn hình nhỏ. Cuối file gọi `renderThanhMenu()` và `hienThongBaoChuyenTrang()` để khởi tạo phần giao diện dùng chung khi trang được mở.

## Luồng gọi giữa các file

```text
data.js → common.js → file JavaScript riêng của trang
```

`data.js` chuẩn bị dữ liệu, `common.js` cung cấp các hàm dùng chung, sau đó file riêng của trang dùng các hàm đó để hiển thị hoặc cập nhật nội dung. Phân quyền trong dự án này chạy ở trình duyệt và chỉ phù hợp để minh họa; website thật cần kiểm tra quyền ở máy chủ.
