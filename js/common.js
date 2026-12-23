// ---------- 1. NGƯỜI DÙNG ĐANG ĐĂNG NHẬP ----------
function layNguoiDangNhap() {
  const userId = localStorage.getItem(LOGIN_KEY);
  if (userId === null) {
    return null;
  }
  return timNguoiDung(userId);
}

function timNguoiDung(userId) {
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id === userId) {
      return db.users[i];
    }
  }
  return null;
}

function layTenNguoiDung(userId) {
  const user = timNguoiDung(userId);
  if (user === null) {
    return "Tài khoản đã xóa";
  }
  return user.fullName;
}

function laKiemDuyetVien(user) {
  if (user === null) {
    return false;
  }
  return user.role === "mod";
}

function batBuocDangNhap() {
  const user = layNguoiDangNhap();
  if (user === null) {
    luuThongBaoChuyenTrang("Bạn cần đăng nhập để vào trang này.");
    location.href = "login.html";
  }
  return user;
}

function dangXuat() {
  localStorage.removeItem(LOGIN_KEY);
  luuThongBaoChuyenTrang("Bạn đã đăng xuất.");
  location.href = "index.html";
}

// ---------- 2. QUYỀN XEM NỘI DUNG ----------

function laBanBe(user, otherId) {
  if (user === null) {
    return false;
  }
  return user.friends.includes(otherId);
}

// Kiểm tra quyền theo thứ tự: tác giả, phạm vi riêng tư, mod, trạng thái và phạm vi chia sẻ.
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

function xuLyKyTuDacBiet(text) {
  let result = String(text);
  result = result.replaceAll("&", "&amp;"); // Đổi & trước để không làm hỏng các mã HTML tạo sau.
  result = result.replaceAll("<", "&lt;");
  result = result.replaceAll(">", "&gt;");
  result = result.replaceAll('"', "&quot;");
  result = result.replaceAll("'", "&#39;");
  return result;
}

function laLinkHopLe(link) {
  return link.startsWith("http://") || link.startsWith("https://");
}

function dinhDangNgay(isoText) {
  const date = new Date(isoText);
  return date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    + " " + date.toLocaleDateString("vi-VN");
}

function tenPhamVi(scope) {
  if (scope === "public") {
    return "Công khai";
  }
  if (scope === "friends") {
    return "Bạn bè";
  }
  return "Chỉ mình tôi";
}

function tenTrangThai(status) {
  if (status === "approved") {
    return "Đã duyệt";
  }
  if (status === "pending") {
    return "Chờ duyệt";
  }
  return "Cần chỉnh sửa";
}

function nhanPhamVi(scope) {
  return '<span class="badge badge-' + scope + '">' + tenPhamVi(scope) + "</span>";
}

function nhanTrangThai(status) {
  return '<span class="badge badge-' + status + '">' + tenTrangThai(status) + "</span>";
}

function taoAnhDaiDien(userId) {
  const name = layTenNguoiDung(userId);
  return '<span class="avatar">' + xuLyKyTuDacBiet(name.charAt(0).toUpperCase()) + "</span>";
}

function taoAnhVideo(link) {
  const isLocalAsset = link.startsWith("assets/") && !link.includes("..");
  if (link === "" || (!laLinkHopLe(link) && !isLocalAsset)) {
    return "";
  }
  const safeLink = xuLyKyTuDacBiet(link);
  const lower = link.toLowerCase();

  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")
    || lower.endsWith(".gif") || lower.endsWith(".webp")) {
    return '<img class="media" src="' + safeLink + '" alt="Ảnh đính kèm">';
  }

  if (lower.endsWith(".mp4") || lower.endsWith(".webm")) {
    return '<video class="media" src="' + safeLink + '" controls></video>';
  }

  let videoId = "";
  if (link.includes("youtube.com/watch?v=")) {
    const phanSauV = link.split("v=")[1];
    videoId = phanSauV.split("&")[0];
  } else if (link.includes("youtu.be/")) {
    const phanSau = link.split("youtu.be/")[1];
    videoId = phanSau.split("?")[0];
  }
  if (videoId !== "") {
    return '<iframe class="media media-youtube" src="https://www.youtube.com/embed/' + xuLyKyTuDacBiet(videoId)
      + '" title="Video YouTube" allowfullscreen></iframe>';
  }

  return '<a class="media-link" href="' + safeLink + '" target="_blank">Mở liên kết đính kèm</a>';
}

// ---------- 4. THÔNG BÁO NHỎ (TOAST) ----------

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

function renderThanhMenu() {
  const user = layNguoiDangNhap();
  const userArea = document.getElementById("user-area");

  const memberLinks = document.getElementsByClassName("member-only");
  for (let i = 0; i < memberLinks.length; i++) {
    if (user === null) {
      memberLinks[i].style.display = "none";
    } else {
      memberLinks[i].style.display = "";
    }
  }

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

function layThongBaoCuaToi(user) {
  const result = [];
  for (let i = db.notifications.length - 1; i >= 0; i--) {
    if (db.notifications[i].userId === user.id) {
      result.push(db.notifications[i]);
    }
  }
  return result;
}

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

function moThongBao() {
  const user = layNguoiDangNhap();
  const panel = document.getElementById("notification-panel");

  if (panel.style.display === "block") {
    panel.style.display = "none";
    return;
  }

  const list = layThongBaoCuaToi(user);
  let html = "<h4>Thông báo</h4>";
  if (list.length === 0) {
    html += '<p class="muted">Bạn chưa có thông báo nào.</p>';
  }
  for (let i = 0; i < list.length && i < 10; i++) {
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

  for (let i = 0; i < list.length; i++) {
    list[i].read = true;
  }
  luuDuLieu();
  const count = document.getElementById("bell-count");
  if (count !== null) {
    count.style.display = "none";
  }
}

function moMenu() {
  const nav = document.getElementById("main-nav");
  if (nav.className === "nav") {
    nav.className = "nav open";
  } else {
    nav.className = "nav";
  }
}

// Khởi tạo giao diện chung sau khi HTML được nạp.
renderThanhMenu();
hienThongBaoChuyenTrang();
