// =============================================================
// FILE friends.js - TRANG BẠN BÈ (friends.html)
// -------------------------------------------------------------
// Chức năng: gửi lời mời, chấp nhận, từ chối, thu hồi lời mời,
// hủy kết bạn, tìm người dùng khác.
// Lời mời được lưu trong db.friendRequests: { fromId, toId }
// Khi chấp nhận: thêm id của nhau vào mảng friends của cả 2 người.
// =============================================================

// Trang này bắt buộc đăng nhập
const me = batBuocDangNhap();

// ---------- VẼ LẠI TRANG ----------
function renderTrang() {
  if (me === null) {
    return;
  }
  renderLoiMoiDen();
  renderLoiMoiDaGui();
  renderBanBe();
  renderGoiYKetBan();
}

// Một dòng hiển thị người dùng, "buttons" là các nút bên phải
function taoDongNguoiDung(person, buttons) {
  let html = '<div class="person">';
  html += taoAnhDaiDien(person.id);
  html += '<div class="person-info"><strong>' + xuLyKyTuDacBiet(person.fullName) + "</strong>";
  html += '<span class="muted">@' + xuLyKyTuDacBiet(person.username) + " · " + xuLyKyTuDacBiet(person.bio) + "</span></div>";
  html += '<div class="person-buttons">' + buttons + "</div>";
  html += "</div>";
  return html;
}

// Lời mời người khác gửi cho mình
function renderLoiMoiDen() {
  let html = "";
  let count = 0;
  for (let i = 0; i < db.friendRequests.length; i++) {
    const request = db.friendRequests[i];
    if (request.toId === me.id) {
      const sender = timNguoiDung(request.fromId);
      html += taoDongNguoiDung(sender,
        '<button class="btn btn-small" onclick="chapNhanLoiMoi(\'' + request.id + '\')">Chấp nhận</button>' +
        '<button class="btn btn-small btn-outline" onclick="tuChoiLoiMoi(\'' + request.id + '\')">Từ chối</button>');
      count++;
    }
  }
  document.getElementById("incoming-count").textContent = count;
  document.getElementById("incoming-list").innerHTML = count === 0 ? '<p class="muted">Không có lời mời mới.</p>' : html;
}

// Lời mời mình đã gửi
function renderLoiMoiDaGui() {
  let html = "";
  let count = 0;
  for (let i = 0; i < db.friendRequests.length; i++) {
    const request = db.friendRequests[i];
    if (request.fromId === me.id) {
      const receiver = timNguoiDung(request.toId);
      html += taoDongNguoiDung(receiver,
        '<button class="btn btn-small btn-outline" onclick="thuHoiLoiMoi(\'' + request.id + '\')">Thu hồi</button>');
      count++;
    }
  }
  document.getElementById("outgoing-count").textContent = count;
  document.getElementById("outgoing-list").innerHTML = count === 0 ? '<p class="muted">Bạn chưa gửi lời mời nào.</p>' : html;
}

// Danh sách bạn bè, kèm số bài và tài liệu bạn ấy chia sẻ mà mình xem được
function renderBanBe() {
  let html = "";
  for (let i = 0; i < me.friends.length; i++) {
    const friend = timNguoiDung(me.friends[i]);
    if (friend === null) {
      continue;
    }
    let postCount = 0;
    for (let j = 0; j < db.posts.length; j++) {
      if (db.posts[j].authorId === friend.id && duocXem(me, db.posts[j])) {
        postCount++;
      }
    }
    let docCount = 0;
    for (let j = 0; j < db.documents.length; j++) {
      if (db.documents[j].authorId === friend.id && duocXem(me, db.documents[j])) {
        docCount++;
      }
    }
    html += taoDongNguoiDung(friend,
      '<span class="muted">' + postCount + " bài · " + docCount + " tài liệu</span>" +
      '<button class="btn btn-small btn-danger" onclick="huyKetBan(\'' + friend.id + '\')">Hủy kết bạn</button>');
  }
  document.getElementById("friend-count").textContent = me.friends.length;
  document.getElementById("friend-list").innerHTML = html === "" ? '<p class="muted">Bạn chưa có bạn bè nào.</p>' : html;
}

// Kiểm tra giữa 2 người đã có lời mời đang chờ chưa (theo cả 2 chiều)
function coLoiMoi(userA, userB) {
  for (let i = 0; i < db.friendRequests.length; i++) {
    const request = db.friendRequests[i];
    if ((request.fromId === userA && request.toId === userB) || (request.fromId === userB && request.toId === userA)) {
      return true;
    }
  }
  return false;
}

// Gợi ý người dùng khác (chưa là bạn, chưa có lời mời)
function renderGoiYKetBan() {
  const keyword = document.getElementById("search-people").value.trim().toLowerCase();
  let html = "";
  for (let i = 0; i < db.users.length; i++) {
    const person = db.users[i];
    if (person.id === me.id || laBanBe(me, person.id) || coLoiMoi(me.id, person.id)) {
      continue;
    }
    const text = (person.fullName + " " + person.username).toLowerCase();
    if (keyword !== "" && !text.includes(keyword)) {
      continue;
    }
    html += taoDongNguoiDung(person,
      '<button class="btn btn-small" onclick="guiLoiMoi(\'' + person.id + '\')">Kết bạn</button>');
  }
  document.getElementById("people-list").innerHTML = html === "" ? '<p class="muted">Không tìm thấy người phù hợp.</p>' : html;
}

// ---------- CÁC HÀNH ĐỘNG ----------

// Xóa một lời mời khỏi danh sách theo id
function xoaLoiMoi(requestId) {
  const newList = [];
  for (let i = 0; i < db.friendRequests.length; i++) {
    if (db.friendRequests[i].id !== requestId) {
      newList.push(db.friendRequests[i]);
    }
  }
  db.friendRequests = newList;
}

function timLoiMoi(requestId) {
  for (let i = 0; i < db.friendRequests.length; i++) {
    if (db.friendRequests[i].id === requestId) {
      return db.friendRequests[i];
    }
  }
  return null;
}

function guiLoiMoi(personId) {
  if (laBanBe(me, personId) || coLoiMoi(me.id, personId)) {
    hienThongBao("Hai bạn đã là bạn bè hoặc đã có lời mời.", "error");
    return;
  }
  db.friendRequests.push({
    id: taoId("f"),
    fromId: me.id,
    toId: personId,
    createdAt: new Date().toISOString()
  });
  themThongBao(personId, me.fullName + " đã gửi cho bạn lời mời kết bạn.", "friends.html");
  luuDuLieu();
  renderTrang();
  hienThongBao("Đã gửi lời mời kết bạn.", "success");
}

function chapNhanLoiMoi(requestId) {
  const request = timLoiMoi(requestId);
  if (request === null) {
    return;
  }
  const sender = timNguoiDung(request.fromId);

  // Kết bạn 2 chiều: mỗi người thêm id của người kia
  if (!me.friends.includes(sender.id)) {
    me.friends.push(sender.id);
  }
  if (!sender.friends.includes(me.id)) {
    sender.friends.push(me.id);
  }

  xoaLoiMoi(requestId);
  themThongBao(sender.id, me.fullName + " đã chấp nhận lời mời kết bạn của bạn.", "friends.html");
  luuDuLieu();
  renderTrang();
  hienThongBao("Bạn và " + sender.fullName + " đã trở thành bạn bè.", "success");
}

function tuChoiLoiMoi(requestId) {
  xoaLoiMoi(requestId);
  luuDuLieu();
  renderTrang();
  hienThongBao("Đã từ chối lời mời.", "success");
}

function thuHoiLoiMoi(requestId) {
  xoaLoiMoi(requestId);
  luuDuLieu();
  renderTrang();
  hienThongBao("Đã thu hồi lời mời.", "success");
}

function huyKetBan(friendId) {
  if (!confirm("Bạn chắc chắn muốn hủy kết bạn?")) {
    return;
  }
  const friend = timNguoiDung(friendId);

  // Xóa id của nhau khỏi danh sách bạn bè của cả 2 người
  const myNewList = [];
  for (let i = 0; i < me.friends.length; i++) {
    if (me.friends[i] !== friendId) {
      myNewList.push(me.friends[i]);
    }
  }
  me.friends = myNewList;

  const friendNewList = [];
  for (let i = 0; i < friend.friends.length; i++) {
    if (friend.friends[i] !== me.id) {
      friendNewList.push(friend.friends[i]);
    }
  }
  friend.friends = friendNewList;

  luuDuLieu();
  renderTrang();
  hienThongBao("Đã hủy kết bạn.", "success");
}

// ---------- CHẠY KHI MỞ TRANG ----------
renderTrang();
