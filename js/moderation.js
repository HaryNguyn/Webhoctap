const me = batBuocDangNhap();
if (me !== null && !laKiemDuyetVien(me)) {
  luuThongBaoChuyenTrang("Chỉ người kiểm duyệt mới vào được trang này.");
  location.href = "index.html";
}

// ---------- CHUYỂN TAB ----------
function chuyenTab(name) {
  const names = ["queue", "reports", "stats"];
  for (let i = 0; i < names.length; i++) {
    const isActive = names[i] === name;
    if (isActive) {
      document.getElementById("panel-" + names[i]).style.display = "block";
      document.getElementById("tab-" + names[i]).className = "tab active";
    } else {
      document.getElementById("panel-" + names[i]).style.display = "none";
      document.getElementById("tab-" + names[i]).className = "tab";
    }
  }
}

// ---------- HÀM HỖ TRỢ ----------

// Gom bài viết và tài liệu thành 1 danh sách chung để dễ xử lý.
// Mỗi phần tử: { type, item, title, text, topic }
// Chỉ lấy nội dung mod được xem (không lấy "Chỉ mình tôi" của người khác)
function layTatCaNoiDung() {
  const result = [];
  for (let i = 0; i < db.posts.length; i++) {
    const post = db.posts[i];
    if (duocXem(me, post)) {
      result.push({ type: "post", item: post, title: post.title, text: post.content, topic: post.topic });
    }
  }
  for (let i = 0; i < db.documents.length; i++) {
    const doc = db.documents[i];
    if (duocXem(me, doc)) {
      result.push({ type: "document", item: doc, title: doc.name, text: doc.description, topic: doc.subject });
    }
  }
  return result;
}

function tenLoai(type) {
  if (type === "post") {
    return "Bài viết";
  }
  return "Tài liệu";
}

// Đếm số báo cáo chưa xử lý của một nội dung
function demBaoCaoChuaXuLy(itemId) {
  let count = 0;
  for (let i = 0; i < db.reports.length; i++) {
    if (db.reports[i].targetId === itemId && db.reports[i].status === "open") {
      count++;
    }
  }
  return count;
}

// Tính mức ưu tiên: 3 = Cao, 2 = Trung bình, 1 = Thấp
function tinhMucUuTien(item) {
  if (demBaoCaoChuaXuLy(item.id) > 0) {
    return 3;
  }
  // Thời gian trong JS tính bằng mili giây (1 giây = 1000 mili giây)
  const now = new Date().getTime();                       // bây giờ
  const created = new Date(item.createdAt).getTime();     // lúc đăng
  const oneDay = 1000 * 60 * 60 * 24;                     // số mili giây của 1 ngày
  const waitDays = (now - created) / oneDay;              // đã chờ bao nhiêu ngày
  if (waitDays >= 2) {
    return 2;
  }
  return 1;
}

function nhanUuTien(level) {
  if (level === 3) {
    return '<span class="badge badge-high">Ưu tiên cao</span>';
  }
  if (level === 2) {
    return '<span class="badge badge-medium">Ưu tiên trung bình</span>';
  }
  return '<span class="badge badge-low">Ưu tiên thấp</span>';
}

// Đóng mọi báo cáo đang mở của một nội dung, ghi lại kết quả
function dongBaoCao(itemId, result) {
  for (let i = 0; i < db.reports.length; i++) {
    if (db.reports[i].targetId === itemId && db.reports[i].status === "open") {
      db.reports[i].status = "done";
      db.reports[i].result = result;
    }
  }
}

// Phần chi tiết nội dung (dùng cho cả hàng chờ và báo cáo)
function taoChiTietNoiDung(entry) {
  const item = entry.item;
  let html = "<h3>" + xuLyKyTuDacBiet(entry.title) + "</h3>";
  html += '<p class="muted">' + tenLoai(entry.type) + " · Tác giả: <b>" + xuLyKyTuDacBiet(layTenNguoiDung(item.authorId))
    + "</b> · " + dinhDangNgay(item.createdAt) + " · Chủ đề: " + xuLyKyTuDacBiet(entry.topic) + "</p>";
  html += '<p class="post-content">' + xuLyKyTuDacBiet(entry.text) + "</p>";
  if (entry.type === "post") {
    html += taoAnhVideo(item.media);
  } else {
    html += '<p>Link: <a href="' + xuLyKyTuDacBiet(item.link) + '" target="_blank">' + xuLyKyTuDacBiet(item.link) + "</a></p>";
  }
  return html;
}

// ---------- TAB 1: HÀNG CHỜ DUYỆT ----------
function renderHangCho() {
  const all = layTatCaNoiDung();
  const pending = [];
  for (let i = 0; i < all.length; i++) {
    if (all[i].item.status === "pending") {
      pending.push(all[i]);
    }
  }

  // Ưu tiên cao xếp trước; cùng mức thì nội dung gửi lâu hơn xếp trước
  pending.sort(function (a, b) {
    const diff = tinhMucUuTien(b.item) - tinhMucUuTien(a.item);
    if (diff !== 0) {
      return diff;
    }
    return new Date(a.item.createdAt) - new Date(b.item.createdAt);
  });

  document.getElementById("queue-count").textContent = pending.length;

  let html = "";
  for (let i = 0; i < pending.length; i++) {
    const entry = pending[i];
    const item = entry.item;
    html += '<article class="card">';
    html += '<div class="badges">' + nhanUuTien(tinhMucUuTien(item)) + nhanPhamVi(item.scope)
      + '<span class="badge">' + demBaoCaoChuaXuLy(item.id) + " báo cáo</span></div>";
    html += taoChiTietNoiDung(entry);
    html += '<div class="actions">';
    html += '<button class="btn btn-small" onclick="duyetNoiDung(\'' + entry.type + '\', \'' + item.id + '\')">✔ Duyệt</button>';
    html += '<button class="btn btn-small btn-outline" onclick="yeuCauSua(\'' + entry.type + '\', \'' + item.id + '\')">✏️ Yêu cầu chỉnh sửa</button>';
    html += '<button class="btn btn-small btn-danger" onclick="loaiBoNoiDung(\'' + entry.type + '\', \'' + item.id + '\')">✖ Loại bỏ</button>';
    html += "</div></article>";
  }
  if (html === "") {
    html = '<p class="empty">Không có nội dung nào chờ duyệt. 🎉</p>';
  }
  document.getElementById("queue-list").innerHTML = html;

  // Bảng nội dung đang chờ tác giả sửa
  let tableHtml = "";
  for (let i = 0; i < all.length; i++) {
    if (all[i].item.status === "needs-edit") {
      tableHtml += "<tr><td>" + tenLoai(all[i].type) + "</td><td>" + xuLyKyTuDacBiet(all[i].title) + "</td><td>"
        + xuLyKyTuDacBiet(layTenNguoiDung(all[i].item.authorId)) + "</td><td>" + xuLyKyTuDacBiet(all[i].item.modNote) + "</td></tr>";
    }
  }
  if (tableHtml === "") {
    tableHtml = '<tr><td colspan="4">Không có.</td></tr>';
  }
  document.getElementById("needs-edit-table").innerHTML = tableHtml;
}

// Tên ngắn của nội dung để ghi vào thông báo
function tenNoiDung(type, item) {
  if (type === "post") {
    return "Bài viết \"" + item.title + "\"";
  }
  return "Tài liệu \"" + item.name + "\"";
}

function duyetNoiDung(type, id) {
  const item = timNoiDung(type, id);
  item.status = "approved";
  item.modNote = "";
  themThongBao(item.authorId, tenNoiDung(type, item) + " của bạn đã được duyệt.", "profile.html");
  luuDuLieu();
  renderTrang();
  hienThongBao("Đã duyệt nội dung.", "success");
}

function yeuCauSua(type, id) {
  const note = prompt("Ghi chú cho tác giả: cần sửa những gì?");
  if (note === null) {
    return;
  }
  if (note.trim().length < 5) {
    hienThongBao("Ghi chú cần ít nhất 5 ký tự.", "error");
    return;
  }
  const item = timNoiDung(type, id);
  item.status = "needs-edit";
  item.modNote = note.trim();
  dongBaoCao(id, "Yêu cầu tác giả chỉnh sửa");
  themThongBao(item.authorId, tenNoiDung(type, item) + " cần chỉnh sửa: " + item.modNote, "profile.html");
  luuDuLieu();
  renderTrang();
  hienThongBao("Đã gửi yêu cầu chỉnh sửa cho tác giả.", "success");
}

function loaiBoNoiDung(type, id) {
  if (!confirm("Loại bỏ nội dung này khỏi StudyHub?")) {
    return;
  }
  // Gửi thông báo trước khi xóa (xóa rồi thì không còn tên bài để ghi)
  const item = timNoiDung(type, id);
  themThongBao(item.authorId, tenNoiDung(type, item) + " của bạn đã bị người kiểm duyệt gỡ bỏ.", "profile.html");
  goNoiDung(type, id); // hàm trong cards.js, tự đóng báo cáo liên quan và lưu dữ liệu
  renderTrang();
  hienThongBao("Đã loại bỏ nội dung.", "success");
}

// ---------- TAB 2: BÁO CÁO ----------
function renderBaoCao() {
  let html = "";
  let openCount = 0;

  for (let i = 0; i < db.reports.length; i++) {
    const report = db.reports[i];
    if (report.status !== "open") {
      continue;
    }
    const item = timNoiDung(report.type, report.targetId);
    if (item === null) {
      // Nội dung đã bị xóa trước đó -> tự đóng báo cáo
      report.status = "done";
      report.result = "Nội dung không còn tồn tại";
      luuDuLieu();
      continue;
    }
    openCount++;

    // Bài viết và tài liệu đặt tên thuộc tính khác nhau nên phải xét từng loại
    const entry = { type: report.type, item: item };
    if (report.type === "post") {
      entry.title = item.title;
      entry.text = item.content;
      entry.topic = item.topic;
    } else {
      entry.title = item.name;
      entry.text = item.description;
      entry.topic = item.subject;
    }

    html += '<article class="card report-card">';
    html += '<p class="mod-note"><b>Lý do báo cáo:</b> ' + xuLyKyTuDacBiet(report.reason) + "<br>"
      + "Người báo cáo: " + xuLyKyTuDacBiet(layTenNguoiDung(report.reporterId)) + " · " + dinhDangNgay(report.createdAt) + "</p>";
    html += '<div class="badges">' + nhanPhamVi(item.scope) + nhanTrangThai(item.status)
      + '<span class="badge">' + demBaoCaoChuaXuLy(item.id) + " báo cáo</span></div>";
    html += taoChiTietNoiDung(entry);
    html += '<div class="actions">';
    html += '<button class="btn btn-small btn-danger" onclick="loaiBoNoiDung(\'' + report.type + '\', \'' + item.id + '\')">Gỡ nội dung</button>';
    html += '<button class="btn btn-small btn-outline" onclick="yeuCauSua(\'' + report.type + '\', \'' + item.id + '\')">Yêu cầu chỉnh sửa</button>';
    html += '<button class="btn btn-small btn-outline" onclick="boQuaBaoCao(\'' + report.id + '\')">Bỏ qua (không vi phạm)</button>';
    html += "</div></article>";
  }

  document.getElementById("report-count").textContent = openCount;
  if (html === "") {
    html = '<p class="empty">Không có báo cáo nào cần xử lý.</p>';
  }
  document.getElementById("report-list").innerHTML = html;

  // Lịch sử báo cáo đã xử lý (mới nhất ở trên)
  let historyHtml = "";
  for (let i = db.reports.length - 1; i >= 0; i--) {
    const report = db.reports[i];
    if (report.status === "done") {
      historyHtml += "<tr><td>" + dinhDangNgay(report.createdAt) + "</td><td>" + xuLyKyTuDacBiet(layTenNguoiDung(report.reporterId))
        + "</td><td>" + xuLyKyTuDacBiet(report.reason) + "</td><td>" + xuLyKyTuDacBiet(report.result) + "</td></tr>";
    }
  }
  if (historyHtml === "") {
    historyHtml = '<tr><td colspan="4">Chưa có.</td></tr>';
  }
  document.getElementById("report-history").innerHTML = historyHtml;
}

function boQuaBaoCao(reportId) {
  for (let i = 0; i < db.reports.length; i++) {
    if (db.reports[i].id === reportId) {
      db.reports[i].status = "done";
      db.reports[i].result = "Bỏ qua - nội dung không vi phạm";
    }
  }
  luuDuLieu();
  renderTrang();
  hienThongBao("Đã bỏ qua báo cáo.", "success");
}

// ---------- TAB 3: THỐNG KÊ ----------
function renderThongKe() {
  const all = layTatCaNoiDung();

  // Các con số tổng quan
  let postCount = 0;
  let docCount = 0;
  let pendingCount = 0;
  for (let i = 0; i < all.length; i++) {
    if (all[i].type === "post") {
      postCount++;
    } else {
      docCount++;
    }
    if (all[i].item.status === "pending") {
      pendingCount++;
    }
  }
  let openReports = 0;
  for (let i = 0; i < db.reports.length; i++) {
    if (db.reports[i].status === "open") {
      openReports++;
    }
  }
  document.getElementById("stat-users").textContent = db.users.length;
  document.getElementById("stat-posts").textContent = postCount;
  document.getElementById("stat-docs").textContent = docCount;
  document.getElementById("stat-comments").textContent = db.comments.length;
  document.getElementById("stat-pending").textContent = pendingCount;
  document.getElementById("stat-reports").textContent = openReports;

  // Bảng chủ đề được quan tâm
  const topics = []; // { name, count, comments, likes }
  for (let i = 0; i < all.length; i++) {
    let found = null;
    for (let j = 0; j < topics.length; j++) {
      if (topics[j].name === all[i].topic) {
        found = topics[j];
      }
    }
    if (found === null) {
      found = { name: all[i].topic, count: 0, comments: 0, likes: 0 };
      topics.push(found);
    }
    found.count++;
    found.likes += all[i].item.likes.length;
    if (all[i].type === "post") {
      found.comments += layBinhLuan(all[i].item.id).length;
    }
  }
  // Sắp xếp: nhiều nội dung hơn đứng trước, bằng nhau thì xét tổng bình luận + thích
  topics.sort(function (a, b) {
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return (b.comments + b.likes) - (a.comments + a.likes);
  });
  let topicHtml = "";
  for (let i = 0; i < topics.length && i < 8; i++) {
    topicHtml += "<tr><td>" + (i + 1) + "</td><td>" + xuLyKyTuDacBiet(topics[i].name) + "</td><td>" + topics[i].count
      + "</td><td>" + topics[i].comments + "</td><td>" + topics[i].likes + "</td></tr>";
  }
  document.getElementById("topic-table").innerHTML = topicHtml;

  // Top 5 nội dung hữu ích (đã duyệt), điểm = thích - không thích
  const approved = [];
  for (let i = 0; i < all.length; i++) {
    if (all[i].item.status === "approved") {
      approved.push(all[i]);
    }
  }
  approved.sort(function (a, b) {
    return (b.item.likes.length - b.item.dislikes.length) - (a.item.likes.length - a.item.dislikes.length);
  });
  let helpfulHtml = "";
  for (let i = 0; i < approved.length && i < 5; i++) {
    const score = approved[i].item.likes.length - approved[i].item.dislikes.length;
    helpfulHtml += "<tr><td>" + (i + 1) + "</td><td>" + xuLyKyTuDacBiet(approved[i].title) + "</td><td>"
      + tenLoai(approved[i].type) + "</td><td>" + score + "</td></tr>";
  }
  document.getElementById("helpful-table").innerHTML = helpfulHtml;

  // Top 5 bài viết có nhiều bình luận nhất
  const posts = [];
  for (let i = 0; i < approved.length; i++) {
    if (approved[i].type === "post") {
      posts.push(approved[i]);
    }
  }
  posts.sort(function (a, b) {
    return layBinhLuan(b.item.id).length - layBinhLuan(a.item.id).length;
  });
  let discussedHtml = "";
  for (let i = 0; i < posts.length && i < 5; i++) {
    discussedHtml += "<tr><td>" + (i + 1) + "</td><td>" + xuLyKyTuDacBiet(posts[i].title) + "</td><td>"
      + layBinhLuan(posts[i].item.id).length + "</td></tr>";
  }
  document.getElementById("discussed-table").innerHTML = discussedHtml;
}

// ---------- VẼ LẠI TRANG ----------
function renderTrang() {
  if (me === null || !laKiemDuyetVien(me)) {
    return;
  }
  renderHangCho();
  renderBaoCao();
  renderThongKe();
}

renderTrang();
