// Id của bình luận đang được trả lời (để hiện ô trả lời bên dưới nó)
let replyingCommentId = "";

// ---------- 1. TÌM BÀI VIẾT / TÀI LIỆU ----------

function timBaiViet(postId) {
  for (let i = 0; i < db.posts.length; i++) {
    if (db.posts[i].id === postId) {
      return db.posts[i];
    }
  }
  return null;
}

function timTaiLieu(docId) {
  for (let i = 0; i < db.documents.length; i++) {
    if (db.documents[i].id === docId) {
      return db.documents[i];
    }
  }
  return null;
}

// type = "post" thì tìm bài viết, type = "document" thì tìm tài liệu
function timNoiDung(type, id) {
  if (type === "post") {
    return timBaiViet(id);
  }
  return timTaiLieu(id);
}

// Lấy danh sách bình luận của một bài viết
function layBinhLuan(postId) {
  const result = [];
  for (let i = 0; i < db.comments.length; i++) {
    if (db.comments[i].postId === postId) {
      result.push(db.comments[i]);
    }
  }
  return result;
}

// ---------- 2. THẺ BÀI VIẾT ----------

function taoTheBaiViet(post) {
  const user = layNguoiDangNhap();
  const isOwner = user !== null && user.id === post.authorId;
  const comments = layBinhLuan(post.id);

  // Kiểm tra người dùng đã thích / không thích / lưu bài này chưa
  let liked = false;
  let disliked = false;
  let saved = false;
  if (user !== null) {
    liked = post.likes.includes(user.id);
    disliked = post.dislikes.includes(user.id);
    saved = user.savedPosts.includes(post.id);
  }

  let html = '<article class="card post-card">';

  // Phần đầu: tác giả, thời gian, phạm vi, trạng thái
  html += '<div class="card-head">';
  html += '<div class="author">' + taoAnhDaiDien(post.authorId) + "<div>";
  html += "<strong>" + xuLyKyTuDacBiet(layTenNguoiDung(post.authorId)) + "</strong>";
  html += '<span class="muted">' + dinhDangNgay(post.createdAt) + "</span>";
  html += "</div></div>";
  html += '<div class="badges">' + nhanPhamVi(post.scope);
  if (isOwner || laKiemDuyetVien(user)) {
    html += nhanTrangThai(post.status);
  }
  html += "</div></div>";

  // Nội dung bài viết
  html += '<span class="topic">' + xuLyKyTuDacBiet(post.topic) + "</span>";
  html += "<h3>" + xuLyKyTuDacBiet(post.title) + "</h3>";
  html += '<p class="post-content">' + xuLyKyTuDacBiet(post.content) + "</p>";
  html += taoAnhVideo(post.media);

  // Ghi chú của người kiểm duyệt (chỉ tác giả thấy)
  if (isOwner && post.modNote !== "") {
    html += '<p class="mod-note"><b>Kiểm duyệt yêu cầu sửa:</b> ' + xuLyKyTuDacBiet(post.modNote) + "</p>";
  }

  // Các nút tương tác
  html += '<div class="actions">';
  html += '<button class="' + lopNut(liked) + '" onclick="bayToCamXuc(\'post\', \'' + post.id + '\', \'like\')">👍 Thích (' + post.likes.length + ")</button>";
  html += '<button class="' + lopNut(disliked) + '" onclick="bayToCamXuc(\'post\', \'' + post.id + '\', \'dislike\')">👎 Không thích (' + post.dislikes.length + ")</button>";
  html += '<button class="' + lopNut(saved) + '" onclick="luuNoiDung(\'post\', \'' + post.id + '\')">' + chuNutLuu(saved) + "</button>";
  if (isOwner) {
    html += '<a class="action" href="index.html?edit=' + post.id + '">✏️ Sửa</a>';
    html += '<button class="action action-danger" onclick="xoaNoiDung(\'post\', \'' + post.id + '\')">🗑 Xóa</button>';
  } else {
    html += '<button class="action" onclick="baoCaoNoiDung(\'post\', \'' + post.id + '\')">🚩 Báo cáo</button>';
  }
  html += "</div>";

  // Phần bình luận
  html += '<div class="comments">';
  html += "<h4>Bình luận (" + comments.length + ")</h4>";
  html += taoDanhSachBinhLuan(post.id, comments);
  if (user === null) {
    html += '<p class="muted"><a href="login.html">Đăng nhập</a> để bình luận.</p>';
  } else {
    html += taoFormBinhLuan(post.id, "");
  }
  html += "</div>";

  html += "</article>";
  return html;
}

// Danh sách bình luận: bình luận gốc và các câu trả lời bên dưới
function taoDanhSachBinhLuan(postId, comments) {
  const user = layNguoiDangNhap();
  let html = "";

  for (let i = 0; i < comments.length; i++) {
    const comment = comments[i];
    if (comment.parentId !== "") {
      continue; // bỏ qua câu trả lời, sẽ vẽ bên dưới bình luận cha
    }
    html += '<div class="comment">';
    html += taoMotBinhLuan(comment);

    // Nút trả lời
    if (user !== null) {
      html += '<button class="link-button" onclick="hienOTraLoi(\'' + comment.id + '\')">↩ Trả lời</button>';
    }

    // Các câu trả lời của bình luận này
    html += '<div class="replies">';
    for (let j = 0; j < comments.length; j++) {
      if (comments[j].parentId === comment.id) {
        html += '<div class="comment">' + taoMotBinhLuan(comments[j]) + "</div>";
      }
    }
    // Ô nhập câu trả lời (chỉ hiện khi bấm "Trả lời")
    if (replyingCommentId === comment.id) {
      html += taoFormBinhLuan(postId, comment.id);
    }
    html += "</div>";

    html += "</div>";
  }
  return html;
}

// Nội dung của một bình luận
function taoMotBinhLuan(comment) {
  let html = '<div class="comment-head">' + taoAnhDaiDien(comment.authorId);
  html += "<strong>" + xuLyKyTuDacBiet(layTenNguoiDung(comment.authorId)) + "</strong>";
  html += '<span class="muted">' + dinhDangNgay(comment.createdAt) + "</span></div>";
  html += "<p>" + xuLyKyTuDacBiet(comment.content) + "</p>";
  html += taoAnhVideo(comment.media);
  return html;
}

// Lớp CSS của nút: nếu đang bật thì thêm chữ "active" để nút đổi màu
function lopNut(dangBat) {
  if (dangBat) {
    return "action active";
  }
  return "action";
}

// Chữ trên nút Lưu
function chuNutLuu(saved) {
  if (saved) {
    return "★ Đã lưu";
  }
  return "☆ Lưu";
}

// Form gửi bình luận (parentId = "" là bình luận mới, khác "" là trả lời)
function taoFormBinhLuan(postId, parentId) {
  // Mỗi ô nhập cần một id riêng: bình luận mới dùng id bài, câu trả lời dùng id bình luận cha
  let key = parentId;
  if (parentId === "") {
    key = postId;
  }
  let html = '<form class="comment-form" onsubmit="return guiBinhLuan(\'' + postId + '\', \'' + parentId + '\')">';
  let placeholder = "Viết câu trả lời...";
  if (parentId === "") {
    placeholder = "Viết bình luận...";
  }
  html += '<input id="comment-text-' + key + '" placeholder="' + placeholder + '" required>';
  html += '<input id="comment-media-' + key + '" type="url" placeholder="Link ảnh/video (không bắt buộc)">';
  html += '<button class="btn btn-small" type="submit">Gửi</button>';
  html += "</form>";
  return html;
}

// ---------- 3. THẺ TÀI LIỆU ----------

function taoTheTaiLieu(doc) {
  const user = layNguoiDangNhap();
  const isOwner = user !== null && user.id === doc.authorId;

  let liked = false;
  let disliked = false;
  let saved = false;
  if (user !== null) {
    liked = doc.likes.includes(user.id);
    disliked = doc.dislikes.includes(user.id);
    saved = user.savedDocs.includes(doc.id);
  }

  let html = '<article class="card doc-card">';
  html += '<div class="doc-icon">📄</div>';
  html += '<div class="doc-body">';

  html += '<div class="card-head"><h3>' + xuLyKyTuDacBiet(doc.name) + "</h3>";
  html += '<div class="badges">' + nhanPhamVi(doc.scope);
  if (isOwner || laKiemDuyetVien(user)) {
    html += nhanTrangThai(doc.status);
  }
  html += "</div></div>";

  html += "<p>" + xuLyKyTuDacBiet(doc.description) + "</p>";
  html += '<p class="muted">Môn: <b>' + xuLyKyTuDacBiet(doc.subject) + "</b> · Chia sẻ bởi "
    + xuLyKyTuDacBiet(layTenNguoiDung(doc.authorId)) + " · " + dinhDangNgay(doc.createdAt) + "</p>";

  if (isOwner && doc.modNote !== "") {
    html += '<p class="mod-note"><b>Kiểm duyệt yêu cầu sửa:</b> ' + xuLyKyTuDacBiet(doc.modNote) + "</p>";
  }

  html += '<div class="actions">';
  html += '<a class="btn btn-small" href="' + xuLyKyTuDacBiet(doc.link) + '" target="_blank">Mở tài liệu ↗</a>';
  html += '<button class="' + lopNut(liked) + '" onclick="bayToCamXuc(\'document\', \'' + doc.id + '\', \'like\')">👍 ' + doc.likes.length + "</button>";
  html += '<button class="' + lopNut(disliked) + '" onclick="bayToCamXuc(\'document\', \'' + doc.id + '\', \'dislike\')">👎 ' + doc.dislikes.length + "</button>";
  html += '<button class="' + lopNut(saved) + '" onclick="luuNoiDung(\'document\', \'' + doc.id + '\')">' + chuNutLuu(saved) + "</button>";
  if (isOwner) {
    html += '<a class="action" href="documents.html?edit=' + doc.id + '">✏️ Sửa</a>';
    html += '<button class="action action-danger" onclick="xoaNoiDung(\'document\', \'' + doc.id + '\')">🗑 Xóa</button>';
  } else {
    html += '<button class="action" onclick="baoCaoNoiDung(\'document\', \'' + doc.id + '\')">🚩 Báo cáo</button>';
  }
  html += "</div>";

  html += "</div></article>";
  return html;
}

// ---------- 4. CÁC HÀNH ĐỘNG KHI BẤM NÚT ----------

// Thích / Không thích (bấm lần nữa để bỏ)
function bayToCamXuc(type, id, reaction) {
  const user = layNguoiDangNhap();
  if (user === null) {
    hienThongBao("Hãy đăng nhập để bày tỏ cảm xúc.", "error");
    return;
  }
  const item = timNoiDung(type, id);

  // Kiểm tra xem trước đó đã chọn cái này chưa
  let wasChosen;
  if (reaction === "like") {
    wasChosen = item.likes.includes(user.id);
  } else {
    wasChosen = item.dislikes.includes(user.id);
  }

  // Xóa người dùng khỏi cả 2 danh sách thích và không thích
  item.likes = xoaKhoiMang(item.likes, user.id);
  item.dislikes = xoaKhoiMang(item.dislikes, user.id);

  // Nếu trước đó chưa chọn thì thêm vào danh sách vừa chọn
  if (!wasChosen) {
    if (reaction === "like") {
      item.likes.push(user.id);
    } else {
      item.dislikes.push(user.id);
    }
  }

  luuDuLieu();
  renderTrang();
}

// Trả về danh sách mới đã bỏ đi phần tử "value"
function xoaKhoiMang(list, value) {
  const result = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i] !== value) {
      result.push(list[i]);
    }
  }
  return result;
}

// Lưu / Bỏ lưu bài viết hoặc tài liệu
function luuNoiDung(type, id) {
  const user = layNguoiDangNhap();
  if (user === null) {
    hienThongBao("Hãy đăng nhập để lưu nội dung.", "error");
    return;
  }

  let message;
  if (type === "post") {
    if (user.savedPosts.includes(id)) {
      user.savedPosts = xoaKhoiMang(user.savedPosts, id);
      message = "Đã bỏ lưu bài viết.";
    } else {
      user.savedPosts.push(id);
      message = "Đã lưu bài viết.";
    }
  } else {
    if (user.savedDocs.includes(id)) {
      user.savedDocs = xoaKhoiMang(user.savedDocs, id);
      message = "Đã bỏ lưu tài liệu.";
    } else {
      user.savedDocs.push(id);
      message = "Đã lưu tài liệu.";
    }
  }

  luuDuLieu();
  renderTrang();
  hienThongBao(message, "success");
}

// Báo cáo nội dung không phù hợp
function baoCaoNoiDung(type, id) {
  const user = layNguoiDangNhap();
  if (user === null) {
    hienThongBao("Hãy đăng nhập để báo cáo nội dung.", "error");
    return;
  }

  // Mỗi người chỉ báo cáo 1 nội dung 1 lần (khi báo cáo cũ chưa xử lý)
  for (let i = 0; i < db.reports.length; i++) {
    const report = db.reports[i];
    if (report.targetId === id && report.reporterId === user.id && report.status === "open") {
      hienThongBao("Bạn đã báo cáo nội dung này rồi.", "error");
      return;
    }
  }

  const reason = prompt("Lý do báo cáo nội dung này là gì?");
  if (reason === null) {
    return; // người dùng bấm Hủy
  }
  if (reason.trim().length < 5) {
    hienThongBao("Vui lòng ghi lý do cụ thể hơn (ít nhất 5 ký tự).", "error");
    return;
  }

  db.reports.push({
    id: taoId("r"),
    type: type,
    targetId: id,
    reporterId: user.id,
    reason: reason.trim(),
    status: "open",
    createdAt: new Date().toISOString()
  });
  luuDuLieu();
  hienThongBao("Đã gửi báo cáo. Người kiểm duyệt sẽ xem xét.", "success");
}

// Xóa bài viết hoặc tài liệu (tác giả xóa bài của mình, mod xóa khi kiểm duyệt)
function xoaNoiDung(type, id) {
  const user = layNguoiDangNhap();
  const item = timNoiDung(type, id);
  if (item === null || user === null) {
    return;
  }
  const isOwner = user.id === item.authorId;
  if (!isOwner && !laKiemDuyetVien(user)) {
    hienThongBao("Bạn không có quyền xóa nội dung này.", "error");
    return;
  }
  if (!confirm("Bạn chắc chắn muốn xóa? Không thể khôi phục.")) {
    return;
  }

  goNoiDung(type, id);
  renderTrang();
  hienThongBao("Đã xóa nội dung.", "success");
}

// Gỡ hẳn nội dung khỏi dữ liệu cùng mọi thứ liên quan
function goNoiDung(type, id) {
  if (type === "post") {
    // Xóa bài viết
    const newPosts = [];
    for (let i = 0; i < db.posts.length; i++) {
      if (db.posts[i].id !== id) {
        newPosts.push(db.posts[i]);
      }
    }
    db.posts = newPosts;

    // Xóa các bình luận của bài viết
    const newComments = [];
    for (let i = 0; i < db.comments.length; i++) {
      if (db.comments[i].postId !== id) {
        newComments.push(db.comments[i]);
      }
    }
    db.comments = newComments;
  } else {
    const newDocs = [];
    for (let i = 0; i < db.documents.length; i++) {
      if (db.documents[i].id !== id) {
        newDocs.push(db.documents[i]);
      }
    }
    db.documents = newDocs;
  }

  // Bỏ nội dung khỏi danh sách đã lưu của mọi người
  for (let i = 0; i < db.users.length; i++) {
    db.users[i].savedPosts = xoaKhoiMang(db.users[i].savedPosts, id);
    db.users[i].savedDocs = xoaKhoiMang(db.users[i].savedDocs, id);
  }

  // Đóng các báo cáo về nội dung này
  for (let i = 0; i < db.reports.length; i++) {
    if (db.reports[i].targetId === id && db.reports[i].status === "open") {
      db.reports[i].status = "done";
      db.reports[i].result = "Đã gỡ nội dung";
    }
  }

  luuDuLieu();
}

// Hiện / ẩn ô trả lời bình luận
function hienOTraLoi(commentId) {
  if (replyingCommentId === commentId) {
    replyingCommentId = "";
  } else {
    replyingCommentId = commentId;
  }
  renderTrang();
}

// Gửi bình luận hoặc câu trả lời
function guiBinhLuan(postId, parentId) {
  const user = layNguoiDangNhap();
  if (user === null) {
    return false;
  }

  // Mỗi ô nhập cần một id riêng: bình luận mới dùng id bài, câu trả lời dùng id bình luận cha
  let key = parentId;
  if (parentId === "") {
    key = postId;
  }
  const content = document.getElementById("comment-text-" + key).value.trim();
  const media = document.getElementById("comment-media-" + key).value.trim();

  if (content === "") {
    hienThongBao("Bạn chưa nhập nội dung bình luận.", "error");
    return false;
  }
  if (media !== "" && !laLinkHopLe(media)) {
    hienThongBao("Link ảnh/video phải bắt đầu bằng http:// hoặc https://", "error");
    return false;
  }

  db.comments.push({
    id: taoId("c"),
    postId: postId,
    parentId: parentId,
    authorId: user.id,
    content: content,
    media: media,
    createdAt: new Date().toISOString()
  });

  // Gửi thông báo cho tác giả bài viết (không tự thông báo cho chính mình)
  const post = timBaiViet(postId);
  if (post.authorId !== user.id) {
    themThongBao(post.authorId, user.fullName + " đã bình luận bài viết \"" + post.title + "\".", "index.html");
  }
  // Nếu là câu trả lời: thông báo thêm cho người viết bình luận gốc
  if (parentId !== "") {
    let parentAuthorId = "";
    for (let i = 0; i < db.comments.length; i++) {
      if (db.comments[i].id === parentId) {
        parentAuthorId = db.comments[i].authorId;
      }
    }
    if (parentAuthorId !== user.id && parentAuthorId !== post.authorId) {
      themThongBao(parentAuthorId, user.fullName + " đã trả lời bình luận của bạn.", "index.html");
    }
  }
  luuDuLieu();

  replyingCommentId = "";
  renderTrang();
  if (parentId === "") {
    hienThongBao("Đã gửi bình luận.", "success");
  } else {
    hienThongBao("Đã gửi câu trả lời.", "success");
  }

  // Trả về false để form không gửi đi và trang không bị tải lại
  return false;
}
