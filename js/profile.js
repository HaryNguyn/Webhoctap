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
  if (laKiemDuyetVien(me)) {
    document.getElementById("info-role").textContent = "Người kiểm duyệt";
  } else {
    document.getElementById("info-role").textContent = "Thành viên";
  }
  document.getElementById("info-joined").textContent = new Date(me.createdAt).toLocaleDateString("vi-VN");
  if (me.bio === "") {
    document.getElementById("info-bio").textContent = "(Chưa có giới thiệu)";
  } else {
    document.getElementById("info-bio").textContent = me.bio;
  }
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
  if (postHtml === "") {
    postHtml = '<p class="empty">Chưa lưu bài viết nào.</p>';
  }
  document.getElementById("saved-posts").innerHTML = postHtml;

  let docHtml = "";
  for (let i = 0; i < me.savedDocs.length; i++) {
    const doc = timTaiLieu(me.savedDocs[i]);
    if (doc !== null && duocXem(me, doc)) {
      docHtml += taoTheTaiLieu(doc);
    }
  }
  if (docHtml === "") {
    docHtml = '<p class="empty">Chưa lưu tài liệu nào.</p>';
  }
  document.getElementById("saved-docs").innerHTML = docHtml;
}

// ---------- SỬA THÔNG TIN ----------

// Điền thông tin hiện tại vào form
function dienFormThongTin() {
  document.getElementById("edit-fullname").value = me.fullName;
  document.getElementById("edit-email").value = me.email;
  document.getElementById("edit-bio").value = me.bio;
}

function luuThongTin() {
  const fullName = document.getElementById("edit-fullname").value.trim();
  const email = document.getElementById("edit-email").value.trim();
  const bio = document.getElementById("edit-bio").value.trim();

  if (fullName.length < 2) {
    hienThongBao("Họ tên cần ít nhất 2 ký tự.", "error");
    return false;
  }
  if (!email.includes("@") || !email.includes(".")) {
    hienThongBao("Email không hợp lệ.", "error");
    return false;
  }
  // Email không được trùng với người khác
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id !== me.id && db.users[i].email.toLowerCase() === email.toLowerCase()) {
      hienThongBao("Email này đã có người sử dụng.", "error");
      return false;
    }
  }

  me.fullName = fullName;
  me.email = email;
  me.bio = bio;
  luuDuLieu();
  renderThanhMenu(); // cập nhật tên trên thanh menu
  renderTrang();
  hienThongBao("Đã cập nhật thông tin cá nhân.", "success");

  // Trả về false để form không gửi đi và trang không bị tải lại
  return false;
}

function doiMatKhau() {
  const oldPassword = document.getElementById("old-password").value;
  const newPassword = document.getElementById("new-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  if (oldPassword !== me.password) {
    hienThongBao("Mật khẩu hiện tại không đúng.", "error");
    return false;
  }
  if (newPassword.length < 6) {
    hienThongBao("Mật khẩu mới cần ít nhất 6 ký tự.", "error");
    return false;
  }
  if (newPassword !== confirmPassword) {
    hienThongBao("Nhập lại mật khẩu không khớp.", "error");
    return false;
  }

  me.password = newPassword;
  luuDuLieu();
  document.getElementById("password-form").reset();
  hienThongBao("Đổi mật khẩu thành công.", "success");

  // Trả về false để form không gửi đi và trang không bị tải lại
  return false;
}

// ---------- CHẠY KHI MỞ TRANG ----------
if (me !== null) {
  document.getElementById("info-form").onsubmit = luuThongTin;
  document.getElementById("password-form").onsubmit = doiMatKhau;
  dienFormThongTin();
  renderTrang();
}
