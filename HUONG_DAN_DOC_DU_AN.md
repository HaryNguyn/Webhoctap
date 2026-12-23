# Hướng dẫn đọc dự án cho người mới

Dự án dùng HTML, CSS và JavaScript thuần. Phần JavaScript tận dụng những kiến thức cơ bản như biến, hàm, `if`, vòng lặp, mảng và object. Khó khăn chính là các phần đó được dùng cùng với DOM của trình duyệt và `localStorage`.

Không cần đọc hết các file một lượt. Hãy theo một chức năng từ lúc trang mở đến lúc dữ liệu được cập nhật.

## Thứ tự nên đọc

1. `index.html`: tìm các phần tử có `id`, như `post-list` và `post-form`.
2. `js/data.js`: xem một mẫu người dùng, bài viết và tài liệu; tìm hiểu biến `db`.
3. `js/common.js`: đọc `layNguoiDangNhap()` và `timNguoiDung()` trước. File này có các hàm dùng ở nhiều trang.
4. `js/cards.js`: đọc `taoTheBaiViet()` để xem dữ liệu bài viết được đưa lên giao diện, rồi đọc `bayToCamXuc()` để xem nút Thích cập nhật dữ liệu thế nào.
5. `js/discussion.js`: xem `renderDanhSachBaiViet()` lọc bài và gọi hàm tạo thẻ.
6. Các file còn lại xử lý từng trang: `auth.js`, `documents.js`, `friends.js`, `profile.js` và `moderation.js`.

## Vì sao `cards.js` gọi được `layNguoiDangNhap()`?

Ở cuối `index.html`, các file JavaScript được nạp lần lượt:

```html
<script src="js/data.js"></script>
<script src="js/common.js"></script>
<script src="js/cards.js"></script>
<script src="js/discussion.js"></script>
```

Trình duyệt chạy file theo thứ tự này. Vì vậy, khi `cards.js` gọi `layNguoiDangNhap()`, hàm đó đã được khai báo trong `common.js`.

Hàm `layNguoiDangNhap()` làm ba việc:

1. Đọc id người dùng từ `localStorage`.
2. Nếu chưa có id thì trả về `null` (nghĩa là không có người dùng đăng nhập).
3. Nếu có id thì gọi `timNguoiDung(id)` để tìm object người dùng trong `db.users`.

Trong `cards.js`, dòng `const user = layNguoiDangNhap();` nhận kết quả đó để biết ai đang xem bài và quyết định nút nào cần hiển thị.

## Hiểu dữ liệu trong `data.js`

`db` là một object lớn. Bên trong có các mảng:

- `users`: người dùng. Mỗi người có `id` riêng.
- `posts`: bài viết. `authorId` trỏ đến id của người viết.
- `documents`: tài liệu. `authorId` trỏ đến id người chia sẻ, còn `link` là địa chỉ tài liệu.
- `comments`: bình luận. `postId` cho biết bình luận thuộc bài nào.

Ví dụ rút gọn:

```js
const user = { id: "u1", fullName: "An" };
const post = { id: "p1", authorId: "u1", likes: [] };
```

`authorId: "u1"` có nghĩa là bài viết thuộc về người dùng có `id: "u1"`. Dấu `:` gán giá trị cho một thuộc tính; `[]` là một mảng đang rỗng. Dùng id thay vì chép cả object người dùng vào mỗi bài giúp các phần dữ liệu liên kết với nhau.

Khi trang mở lần đầu, `docDuLieu()` tạo dữ liệu mẫu nếu chưa có dữ liệu lưu. Khi lưu, `JSON.stringify()` đổi object thành chuỗi; khi đọc lại, `JSON.parse()` đổi chuỗi thành object. Vì dữ liệu đã lưu được ưu tiên, thay đổi trong dữ liệu mẫu chỉ xuất hiện với lần chạy đầu hoặc sau khi xóa key `studyhub_data` khỏi `localStorage`.

## Theo dõi một lần bấm nút Thích

1. `taoTheBaiViet()` trong `cards.js` tạo nút có `onclick` và truyền id bài viết.
2. Khi bấm, trình duyệt gọi `bayToCamXuc("post", id, "like")`.
3. Hàm tìm người dùng và bài viết, rồi thêm hoặc xóa id người dùng khỏi danh sách `likes`.
4. `luuDuLieu()` lưu `db` vào `localStorage`.
5. `renderTrang()` vẽ lại danh sách để số lượt thích và trạng thái nút được cập nhật.

Đây là luồng thường gặp trong dự án: **đọc dữ liệu → xử lý khi bấm → lưu dữ liệu → vẽ lại giao diện**.

## Một số từ khóa hay gặp

- `null`: không có giá trị người dùng hoặc không tìm thấy dữ liệu.
- `user` và `post` trong phần khai báo hàm là tham số; khi gọi hàm, có thể truyền một object cụ thể vào đó.
- `document.getElementById("post-list")`: tìm phần tử HTML có `id="post-list"`.
- `innerHTML`: đặt nội dung HTML vào phần tử. Dự án tạo chuỗi HTML trong JavaScript rồi gán vào đây.
- `includes(value)`: kiểm tra xem mảng hoặc chuỗi có chứa giá trị đó không.
- `localStorage`: nơi trình duyệt lưu dữ liệu dưới dạng chuỗi để giữ lại sau khi tải lại trang.

Các hàm điều khiển giao diện và dữ liệu ở đây nhằm minh họa JavaScript chạy trong trình duyệt. Đặc biệt, đăng nhập và phân quyền chỉ là mô phỏng; ứng dụng thật cần máy chủ xử lý các phần đó.

Để đọc kỹ các hàm đăng nhập, quyền xem, thông báo và menu, xem thêm [HUONG_DAN_COMMON.md](HUONG_DAN_COMMON.md).
