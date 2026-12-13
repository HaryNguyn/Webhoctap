// =============================================================
// FILE profile.js - TRANG CÁ NHÂN (profile.html)
// -------------------------------------------------------------
// Chức năng: hiển thị thông tin, thống kê, bảng bài viết và tài liệu
// của tôi, sửa thông tin, đổi mật khẩu, xem nội dung đã lưu.
// =============================================================

const me = batBuocDangNhap();

// ---------- VẼ LẠI TRANG ----------
function renderTrang() {
  if (me === null) {
    return;
  }
  renderThongTin();
  renderThongKe();
  renderBaiVietCuaToi();
  renderTaiLieuCuaToi();
  renderDaLuu();
}

// 1. Thông tin cá nhân
function renderThongTin() {
  document.getElementById("profile-avatar").textContent = me.fullName.charAt(0).toUpperCase();
  document.getElementById("profile-name").textContent = me.fullName;
  document.getElementById("info-username").textContent = me.username;
  document.getElementById("info-email").textContent = me.email;
  document.getElementById("info-role").textContent = laKiemDuyetVien(me) ? "Người kiểm duyệt" : "Thành viên";
  document.getElementById("info-joined").textContent = new Date(me.createdAt).toLocaleDateString("vi-VN");
  document.getElementById("info-bio").textContent = me.bio === "" ? "(Chưa có giới thiệu)" : me.bio;
}

// 2. Thống kê
function renderThongKe() {
  let postCount = 0;
  let docCount = 0;
  let likeCount = 0;
  let commentCount = 0;

  for (let i = 0; i < db.posts.length; i++) {
    if (db.posts[i].authorId === me.id) {
      postCount++;
      likeCount += db.posts[i].likes.length;
    }
  }
  for (let i = 0; i < db.documents.length; i++) {
    if (db.documents[i].authorId === me.id) {
      docCount++;
      likeCount += db.documents[i].likes.length;
    }
  }
  for (let i = 0; i < db.comments.length; i++) {
    if (db.comments[i].authorId === me.id) {
      commentCount++;
    }
  }

  document.getElementById("stat-posts").textContent = postCount;
  document.getElementById("stat-docs").textContent = docCount;
  document.getElementById("stat-saved").textContent = me.savedPosts.length + me.savedDocs.length;
  document.getElementById("stat-friends").textContent = me.friends.length;
  document.getElementById("stat-likes").textContent = likeCount;
  document.getElementById("stat-comments").textContent = commentCount;
}

// 3. Bảng bài thảo luận của tôi
function renderBaiVietCuaToi() {
  let html = "";
  for (let i = 0; i < db.posts.length; i++) {
    const post = db.posts[i];
    if (post.authorId !== me.id) {
      continue;
    }
    html += "<tr>";
    html += "<td>" + xuLyKyTuDacBiet(post.title);
    if (post.modNote !== "") {
      html += '<br><small class="text-danger">Yêu cầu sửa: ' + xuLyKyTuDacBiet(post.modNote) + "</small>";
    }
    html += "</td>";
    html += "<td>" + nhanPhamVi(post.scope) + "</td>";
    html += "<td>" + nhanTrangThai(post.status) + "</td>";
    html += "<td>" + post.likes.length + "</td>";
    html += "<td>" + layBinhLuan(post.id).length + "</td>";
    html += "<td>" + new Date(post.createdAt).toLocaleDateString("vi-VN") + "</td>";
    html += '<td><a href="index.html?edit=' + post.id + '">Sửa</a> · '
      + '<button class="link-button text-danger" onclick="xoaNoiDung(\'post\', \'' + post.id + '\')">Xóa</button></td>';
    html += "</tr>";
  }
  if (html === "") {
    html = '<tr><td colspan="7">Bạn chưa đăng bài nào. <a href="index.html">Đăng bài ngay</a></td></tr>';
  }
  document.getElementById("my-posts-table").innerHTML = html;
}

// 4. Bảng tài liệu của tôi
function renderTaiLieuCuaToi() {
  let html = "";
  for (let i = 0; i < db.documents.length; i++) {
    const doc = db.documents[i];
    if (doc.authorId !== me.id) {
      continue;
    }
    html += "<tr>";
    html += '<td><a href="' + xuLyKyTuDacBiet(doc.link) + '" target="_blank">' + xuLyKyTuDacBiet(doc.name) + "</a>";
    if (doc.modNote !== "") {
      html += '<br><small class="text-danger">Yêu cầu sửa: ' + xuLyKyTuDacBiet(doc.modNote) + "</small>";
    }
    html += "</td>";
    html += "<td>" + xuLyKyTuDacBiet(doc.subject) + "</td>";
    html += "<td>" + nhanPhamVi(doc.scope) + "</td>";
    html += "<td>" + nhanTrangThai(doc.status) + "</td>";
    html += "<td>" + doc.likes.length + "</td>";
    html += "<td>" + new Date(doc.createdAt).toLocaleDateString("vi-VN") + "</td>";
    html += '<td><a href="documents.html?edit=' + doc.id + '">Sửa</a> · '
      + '<button class="link-button text-danger" onclick="xoaNoiDung(\'document\', \'' + doc.id + '\')">Xóa</button></td>';
    html += "</tr>";
  }
  if (html === "") {
    html = '<tr><td colspan="7">Bạn chưa chia sẻ tài liệu nào. <a href="documents.html">Chia sẻ ngay</a></td></tr>';
  }
  document.getElementById("my-docs-table").innerHTML = html;
}

// 6. Nội dung đã lưu (chỉ hiện những nội dung mình vẫn còn quyền xem)
function renderDaLuu() {
  let postHtml = "";
  for (let i = 0; i < me.savedPosts.length; i++) {
    const post = timBaiViet(me.savedPosts[i]);
    if (post !== null && duocXem(me, post)) {
      postHtml += taoTheBaiViet(post);
    }
  }
  document.getElementById("saved-posts").innerHTML = postHtml === "" ? '<p class="empty">Chưa lưu bài viết nào.</p>' : postHtml;

  let docHtml = "";
  for (let i = 0; i < me.savedDocs.length; i++) {
    const doc = timTaiLieu(me.savedDocs[i]);
    if (doc !== null && duocXem(me, doc)) {
      docHtml += taoTheTaiLieu(doc);
    }
  }
  document.getElementById("saved-docs").innerHTML = docHtml === "" ? '<p class="empty">Chưa lưu tài liệu nào.</p>' : docHtml;
}

// ---------- SỬA THÔNG TIN ----------

// Điền thông tin hiện tại vào form
function dienFormThongTin() {
  document.getElementById("edit-fullname").value = me.fullName;
  document.getElementById("edit-email").value = me.email;
  document.getElementById("edit-bio").value = me.bio;
}

function luuThongTin(event) {
  event.preventDefault();
  const fullName = document.getElementById("edit-fullname").value.trim();
  const email = document.getElementById("edit-email").value.trim();
  const bio = document.getElementById("edit-bio").value.trim();

  if (fullName.length < 2) {
    hienThongBao("Họ tên cần ít nhất 2 ký tự.", "error");
    return;
  }
  if (!email.includes("@") || !email.includes(".")) {
    hienThongBao("Email không hợp lệ.", "error");
    return;
  }
  // Email không được trùng với người khác
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id !== me.id && db.users[i].email.toLowerCase() === email.toLowerCase()) {
      hienThongBao("Email này đã có người sử dụng.", "error");
      return;
    }
  }

  me.fullName = fullName;
  me.email = email;
  me.bio = bio;
  luuDuLieu();
  renderThanhMenu(); // cập nhật tên trên thanh menu
  renderTrang();
  hienThongBao("Đã cập nhật thông tin cá nhân.", "success");
}

function doiMatKhau(event) {
  event.preventDefault();
  const oldPassword = document.getElementById("old-password").value;
  const newPassword = document.getElementById("new-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  if (oldPassword !== me.password) {
    hienThongBao("Mật khẩu hiện tại không đúng.", "error");
    return;
  }
  if (newPassword.length < 6) {
    hienThongBao("Mật khẩu mới cần ít nhất 6 ký tự.", "error");
    return;
  }
  if (newPassword !== confirmPassword) {
    hienThongBao("Nhập lại mật khẩu không khớp.", "error");
    return;
  }

  me.password = newPassword;
  luuDuLieu();
  document.getElementById("password-form").reset();
  hienThongBao("Đổi mật khẩu thành công.", "success");
}

// ---------- CHẠY KHI MỞ TRANG ----------
if (me !== null) {
  document.getElementById("info-form").addEventListener("submit", luuThongTin);
  document.getElementById("password-form").addEventListener("submit", doiMatKhau);
  dienFormThongTin();
  renderTrang();
}
