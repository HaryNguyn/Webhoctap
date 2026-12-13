// ---------- 1. NGƯỜI DÙNG ĐANG ĐĂNG NHẬP ----------
// // Trả về người dùng đang đăng nhập, hoặc null nếu là khách
function layNguoiDangNhap() {
  const userId = localStorage.getItem(LOGIN_KEY);
  if (userId === null) {
    return null;
  }
  return timNguoiDung(userId);
}

// Tìm người dùng theo id
function timNguoiDung(userId) {
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id === userId) {
      return db.users[i];
    }
  }
  return null;
}

// Lấy tên hiển thị của người dùng theo id
function layTenNguoiDung(userId) {
  const user = timNguoiDung(userId);
  if (user === null) {
    return "Tài khoản đã xóa";
  }
  return user.fullName;
}

// Kiểm tra người dùng có phải người kiểm duyệt không
function laKiemDuyetVien(user) {
  return user !== null && user.role === "mod";
}

// Bắt buộc đăng nhập: nếu là khách thì chuyển sang trang đăng nhập
function batBuocDangNhap() {
  const user = layNguoiDangNhap();
  if (user === null) {
    luuThongBaoChuyenTrang("Bạn cần đăng nhập để vào trang này.");
    location.href = "login.html";
  }
  return user;
}

// Đăng xuất
function dangXuat() {
  localStorage.removeItem(LOGIN_KEY);
  luuThongBaoChuyenTrang("Bạn đã đăng xuất.");
  location.href = "index.html";
}

// ---------- 2. QUYỀN XEM NỘI DUNG ----------

// Hai người có phải bạn bè không
function laBanBe(user, otherId) {
  if (user === null) {
    return false;
  }
  return user.friends.includes(otherId);
}

// Kiểm tra "user" có được xem bài viết / tài liệu "item" không
// Quy tắc:
//  1. Tác giả luôn xem được bài của mình.
//  2. Bài "Chỉ mình tôi" thì không ai khác xem được (kể cả mod).
//  3. Mod xem được mọi bài còn lại (kể cả bài chờ duyệt).
//  4. Người khác chỉ xem được bài ĐÃ DUYỆT:
//     - Công khai: ai cũng xem được (kể cả khách).
//     - Bạn bè: chỉ bạn bè của tác giả xem được.
function duocXem(user, item) {
  if (user !== null && user.id === item.authorId) {
    return true;
  }
  if (item.scope === "onlyme") {
    return false;
  }
  if (laKiemDuyetVien(user)) {
    return true;
  }
  if (item.status !== "approved") {
    return false;
  }
  if (item.scope === "public") {
    return true;
  }
  return laBanBe(user, item.authorId);
}

// ---------- 3. XỬ LÝ CHỮ & ĐỊNH DẠNG ----------

// Đổi các ký tự đặc biệt của HTML thành dạng an toàn.
// Mục đích: nếu người dùng gõ "<script>" thì chỉ hiện ra chữ,
// không bị trình duyệt chạy như code (chống tấn công XSS).
function xuLyKyTuDacBiet(text) {
  let result = String(text);
  result = result.replaceAll("&", "&amp;"); // phải đổi dấu & trước tiên
  result = result.replaceAll("<", "&lt;");
  result = result.replaceAll(">", "&gt;");
  result = result.replaceAll('"', "&quot;");
  result = result.replaceAll("'", "&#39;");
  return result;
}

// Link hợp lệ phải bắt đầu bằng http:// hoặc https://
function laLinkHopLe(link) {
  return link.startsWith("http://") || link.startsWith("https://");
}

// Đổi thời gian dạng ISO thành dạng dễ đọc, ví dụ "14:30 12/10/2026"
function dinhDangNgay(isoText) {
  const date = new Date(isoText);
  return date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    + " " + date.toLocaleDateString("vi-VN");
}

// Chữ hiển thị của phạm vi
function tenPhamVi(scope) {
  if (scope === "public") return "Công khai";
  if (scope === "friends") return "Bạn bè";
  return "Chỉ mình tôi";
}

// Chữ hiển thị của trạng thái kiểm duyệt
function tenTrangThai(status) {
  if (status === "approved") return "Đã duyệt";
  if (status === "pending") return "Chờ duyệt";
  return "Cần chỉnh sửa";
}

// Tạo huy hiệu (badge) phạm vi và trạng thái
function nhanPhamVi(scope) {
  return '<span class="badge badge-' + scope + '">' + tenPhamVi(scope) + "</span>";
}

function nhanTrangThai(status) {
  return '<span class="badge badge-' + status + '">' + tenTrangThai(status) + "</span>";
}

// Ảnh đại diện: lấy chữ cái đầu của tên
function taoAnhDaiDien(userId) {
  const name = layTenNguoiDung(userId);
  return '<span class="avatar">' + xuLyKyTuDacBiet(name.charAt(0).toUpperCase()) + "</span>";
}

// Hiển thị ảnh / video từ đường link người dùng đính kèm
function taoAnhVideo(link) {
  if (link === "" || !laLinkHopLe(link)) {
    return "";
  }
  const safeLink = xuLyKyTuDacBiet(link);
  const lower = link.toLowerCase();

  // Link ảnh
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")
    || lower.endsWith(".gif") || lower.endsWith(".webp")) {
    return '<img class="media" src="' + safeLink + '" alt="Ảnh đính kèm">';
  }

  // Link video
  if (lower.endsWith(".mp4") || lower.endsWith(".webm")) {
    return '<video class="media" src="' + safeLink + '" controls></video>';
  }

  // Link YouTube: lấy mã video rồi nhúng bằng thẻ iframe
  // Ví dụ: https://www.youtube.com/watch?v=abc123&t=10  ->  mã video là "abc123"
  // split(x) cắt chuỗi tại x thành mảng; [1] là phần phía sau, [0] là phần phía trước
  let videoId = "";
  if (link.includes("youtube.com/watch?v=")) {
    const phanSauV = link.split("v=")[1];      // "abc123&t=10"
    videoId = phanSauV.split("&")[0];           // "abc123"
  } else if (link.includes("youtu.be/")) {
    const phanSau = link.split("youtu.be/")[1]; // "abc123?t=10"
    videoId = phanSau.split("?")[0];            // "abc123"
  }
  if (videoId !== "") {
    return '<iframe class="media media-youtube" src="https://www.youtube.com/embed/' + xuLyKyTuDacBiet(videoId)
      + '" title="Video YouTube" allowfullscreen></iframe>';
  }

  // Link khác: hiện thành đường link bình thường
  return '<a class="media-link" href="' + safeLink + '" target="_blank">Mở liên kết đính kèm</a>';
}

// ---------- 4. THÔNG BÁO NHỎ (TOAST) ----------

// Hiện một thông báo ở góc màn hình rồi tự ẩn sau 3 giây
// type = "success" (xanh) hoặc "error" (đỏ)
function hienThongBao(message, type) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  if (type === "error") {
    toast.className = "toast show toast-error";
  } else {
    toast.className = "toast show toast-success";
  }
  setTimeout(function () {
    toast.className = "toast";
  }, 3000);
}

// Khi chuyển sang trang khác, biến JS bị mất.
// Vì vậy ta cất tạm thông báo vào localStorage, trang sau đọc ra, hiện lên rồi xóa đi.
function luuThongBaoChuyenTrang(message) {
  localStorage.setItem("studyhub_flash", message);
}

function hienThongBaoChuyenTrang() {
  const message = localStorage.getItem("studyhub_flash");
  if (message !== null) {
    localStorage.removeItem("studyhub_flash");
    hienThongBao(message, "success");
  }
}

// ---------- 5. THANH MENU (HEADER) ----------

// Cập nhật thanh menu theo trạng thái đăng nhập
function renderThanhMenu() {
  const user = layNguoiDangNhap();
  const userArea = document.getElementById("user-area");

  // Các link chỉ dành cho thành viên đã đăng nhập (Bạn bè, Cá nhân)
  const memberLinks = document.getElementsByClassName("member-only");
  for (let i = 0; i < memberLinks.length; i++) {
    if (user === null) {
      memberLinks[i].style.display = "none";
    } else {
      memberLinks[i].style.display = "";
    }
  }

  // Link Kiểm duyệt chỉ hiện với mod
  const modLink = document.getElementById("mod-link");
  if (laKiemDuyetVien(user)) {
    modLink.style.display = "";
  } else {
    modLink.style.display = "none";
  }

  if (user === null) {
    userArea.innerHTML =
      '<a class="btn btn-outline btn-small" href="login.html">Đăng nhập</a>' +
      '<a class="btn btn-small" href="register.html">Đăng ký</a>';
  } else {
    let displayName = xuLyKyTuDacBiet(user.fullName);
    if (laKiemDuyetVien(user)) {
      displayName += " (Mod)";
    }
    userArea.innerHTML =
      '<div class="bell-box">' +
      '<button class="bell" onclick="moThongBao()">🔔' + taoSoThongBao(user) + "</button>" +
      '<div id="notification-panel" class="notification-panel" style="display: none;"></div>' +
      "</div>" +
      taoAnhDaiDien(user.id) +
      '<span class="user-name">' + displayName + "</span>" +
      '<button class="btn btn-outline btn-small" onclick="dangXuat()">Đăng xuất</button>';
  }
}

// ---------- 6. THÔNG BÁO (NÚT CHUÔNG) ----------

// Lấy các thông báo của người dùng, mới nhất ở trên
function layThongBaoCuaToi(user) {
  const result = [];
  for (let i = db.notifications.length - 1; i >= 0; i--) {
    if (db.notifications[i].userId === user.id) {
      result.push(db.notifications[i]);
    }
  }
  return result;
}

// Số chấm đỏ trên chuông = số thông báo chưa đọc
function taoSoThongBao(user) {
  const list = layThongBaoCuaToi(user);
  let unread = 0;
  for (let i = 0; i < list.length; i++) {
    if (!list[i].read) {
      unread++;
    }
  }
  if (unread === 0) {
    return "";
  }
  return '<span id="bell-count" class="bell-count">' + unread + "</span>";
}

// Bấm chuông: hiện / ẩn danh sách thông báo
function moThongBao() {
  const user = layNguoiDangNhap();
  const panel = document.getElementById("notification-panel");

  if (panel.style.display === "block") {
    panel.style.display = "none";
    return;
  }

  // Tạo danh sách (tối đa 10 thông báo gần nhất)
  const list = layThongBaoCuaToi(user);
  let html = "<h4>Thông báo</h4>";
  if (list.length === 0) {
    html += '<p class="muted">Bạn chưa có thông báo nào.</p>';
  }
  for (let i = 0; i < list.length && i < 10; i++) {
    // Thông báo chưa đọc có thêm lớp "unread" để tô nền khác
    let className = "notification";
    if (!list[i].read) {
      className = "notification unread";
    }
    html += '<a class="' + className + '" href="' + list[i].link + '">';
    html += xuLyKyTuDacBiet(list[i].text);
    html += '<span class="muted">' + dinhDangNgay(list[i].createdAt) + "</span></a>";
  }
  panel.innerHTML = html;
  panel.style.display = "block";

  // Đã mở xem thì đánh dấu tất cả là đã đọc, xóa số trên chuông
  for (let i = 0; i < list.length; i++) {
    list[i].read = true;
  }
  luuDuLieu();
  const count = document.getElementById("bell-count");
  if (count !== null) {
    count.style.display = "none";
  }
}

// Bật / tắt menu trên điện thoại (nút ☰)
function moMenu() {
  const nav = document.getElementById("main-nav");
  // Đang đóng thì mở ra (thêm lớp "open"), đang mở thì đóng lại
  if (nav.className === "nav") {
    nav.className = "nav open";
  } else {
    nav.className = "nav";
  }
}

// Chạy khi mở bất kỳ trang nào
renderThanhMenu();
hienThongBaoChuyenTrang();
