// Id tài liệu đang sửa ("" nghĩa là đang chia sẻ tài liệu mới)
let editingDocId = "";

// ---------- VẼ LẠI TRANG ----------
function renderTrang() {
  const user = layNguoiDangNhap();

  if (user === null) {
    document.getElementById("guest-box").style.display = "block";
    document.getElementById("composer").style.display = "none";
  } else {
    document.getElementById("guest-box").style.display = "none";
    document.getElementById("composer").style.display = "block";
  }

  const loginOptions = document.getElementsByClassName("need-login");
  for (let i = 0; i < loginOptions.length; i++) {
    loginOptions[i].disabled = user === null;
  }

  renderBoLocMonHoc();
  renderDanhSachTaiLieu();
}

// Lấy các tài liệu mà người dùng hiện tại được phép xem
function layTaiLieuDuocXem() {
  const user = layNguoiDangNhap();
  const result = [];
  for (let i = 0; i < db.documents.length; i++) {
    if (duocXem(user, db.documents[i])) {
      result.push(db.documents[i]);
    }
  }
  return result;
}

// Tạo danh sách môn học cho ô lọc
function renderBoLocMonHoc() {
  const select = document.getElementById("subject-filter");
  const oldValue = select.value;
  const docs = layTaiLieuDuocXem();

  const subjects = [];
  for (let i = 0; i < docs.length; i++) {
    if (!subjects.includes(docs[i].subject)) {
      subjects.push(docs[i].subject);
    }
  }
  subjects.sort();

  let html = '<option value="">Tất cả môn học</option>';
  for (let i = 0; i < subjects.length; i++) {
    html += '<option value="' + xuLyKyTuDacBiet(subjects[i]) + '">' + xuLyKyTuDacBiet(subjects[i]) + "</option>";
  }
  select.innerHTML = html;
  select.value = oldValue;
}

// Vẽ danh sách tài liệu sau khi tìm kiếm, lọc, sắp xếp
function renderDanhSachTaiLieu() {
  const user = layNguoiDangNhap();
  const keyword = document.getElementById("search-input").value.trim().toLowerCase();
  const subject = document.getElementById("subject-filter").value;
  const type = document.getElementById("type-filter").value;
  const sort = document.getElementById("sort-select").value;

  const allDocs = layTaiLieuDuocXem();
  const docs = [];

  for (let i = 0; i < allDocs.length; i++) {
    const doc = allDocs[i];
    const text = (doc.name + " " + doc.description + " " + doc.subject).toLowerCase();

    if (keyword !== "" && !text.includes(keyword)) {
      continue;
    }
    if (subject !== "" && doc.subject !== subject) {
      continue;
    }
    if (type === "helpful" && doc.likes.length <= doc.dislikes.length) {
      continue;
    }
    if (type === "mine" && (user === null || doc.authorId !== user.id)) {
      continue;
    }
    if (type === "friends" && !laBanBe(user, doc.authorId)) {
      continue;
    }
    if (type === "saved" && (user === null || !user.savedDocs.includes(doc.id))) {
      continue;
    }
    docs.push(doc);
  }

  docs.sort(function (a, b) {
    if (sort === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
    if (sort === "likes") {
      return b.likes.length - a.likes.length;
    }
    if (sort === "name") {
      // So sánh tên theo bảng chữ cái: tên nhỏ hơn thì đứng trước
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      if (nameA < nameB) {
        return -1;
      }
      if (nameA > nameB) {
        return 1;
      }
      return 0;
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  document.getElementById("result-count").textContent = "Tìm thấy " + docs.length + " tài liệu";
  const list = document.getElementById("doc-list");
  if (docs.length === 0) {
    list.innerHTML = '<p class="empty">Không có tài liệu nào phù hợp.</p>';
    return;
  }
  let html = "";
  for (let i = 0; i < docs.length; i++) {
    html += taoTheTaiLieu(docs[i]);
  }
  list.innerHTML = html;
}

// ---------- CHIA SẺ / SỬA TÀI LIỆU ----------

function layPhamViDaChon() {
  const radios = document.getElementsByName("doc-scope");
  for (let i = 0; i < radios.length; i++) {
    if (radios[i].checked) {
      return radios[i].value;
    }
  }
  return "public";
}

function chonPhamVi(scope) {
  const radios = document.getElementsByName("doc-scope");
  for (let i = 0; i < radios.length; i++) {
    radios[i].checked = radios[i].value === scope;
  }
}

function guiTaiLieu() {
  const user = layNguoiDangNhap();
  if (user === null) {
    return false;
  }

  const name = document.getElementById("doc-name").value.trim();
  const subject = document.getElementById("doc-subject").value.trim();
  const link = document.getElementById("doc-link").value.trim();
  const description = document.getElementById("doc-description").value.trim();
  const scope = layPhamViDaChon();

  if (name.length < 3) {
    hienThongBao("Tên tài liệu cần ít nhất 3 ký tự.", "error");
    return false;
  }
  if (subject === "") {
    hienThongBao("Vui lòng nhập môn học.", "error");
    return false;
  }
  if (!laLinkHopLe(link)) {
    hienThongBao("Link tài liệu phải bắt đầu bằng http:// hoặc https://", "error");
    return false;
  }
  if (description.length < 10) {
    hienThongBao("Mô tả cần ít nhất 10 ký tự.", "error");
    return false;
  }

  let status = "pending";
  if (laKiemDuyetVien(user) || scope === "onlyme") {
    status = "approved";
  }

  if (editingDocId === "") {
    db.documents.push({
      id: taoId("d"),
      authorId: user.id,
      name: name,
      link: link,
      subject: subject,
      description: description,
      scope: scope,
      status: status,
      modNote: "",
      likes: [],
      dislikes: [],
      createdAt: new Date().toISOString()
    });
    luuDuLieu();
    document.getElementById("doc-form").reset();
    renderTrang();
    if (status === "pending") {
      hienThongBao("Đã gửi tài liệu, vui lòng chờ kiểm duyệt.", "success");
    } else {
      hienThongBao("Đã chia sẻ tài liệu.", "success");
    }
  } else {
    const doc = timTaiLieu(editingDocId);
    doc.name = name;
    doc.link = link;
    doc.subject = subject;
    doc.description = description;
    doc.scope = scope;
    doc.status = status;
    doc.modNote = "";
    doc.updatedAt = new Date().toISOString();
    luuDuLieu();
    if (status === "pending") {
      luuThongBaoChuyenTrang("Đã lưu, tài liệu đang chờ duyệt lại.");
    } else {
      luuThongBaoChuyenTrang("Đã lưu thay đổi.");
    }
    location.href = "documents.html";
  }

  // Trả về false để form không gửi đi và trang không bị tải lại
  return false;
}

// Mở form ở chế độ sửa (documents.html?edit=d1)
function batDauSua(docId) {
  const user = layNguoiDangNhap();
  const doc = timTaiLieu(docId);
  if (doc === null || user === null || doc.authorId !== user.id) {
    hienThongBao("Bạn chỉ có thể sửa tài liệu của mình.", "error");
    return;
  }

  editingDocId = docId;
  document.getElementById("form-title").textContent = "Sửa tài liệu";
  document.getElementById("submit-doc").textContent = "Lưu thay đổi";
  document.getElementById("cancel-edit").style.display = "inline-block";

  document.getElementById("doc-name").value = doc.name;
  document.getElementById("doc-subject").value = doc.subject;
  document.getElementById("doc-link").value = doc.link;
  document.getElementById("doc-description").value = doc.description;
  chonPhamVi(doc.scope);

  if (doc.modNote !== "") {
    const note = document.getElementById("edit-note");
    note.textContent = "Kiểm duyệt yêu cầu sửa: " + doc.modNote;
    note.style.display = "block";
  }
  document.getElementById("composer").scrollIntoView();
}

function huySua() {
  location.href = "documents.html";
}

// ---------- CHẠY KHI MỞ TRANG ----------
// Khi bấm nút gửi form thì chạy hàm guiTaiLieu
document.getElementById("doc-form").onsubmit = guiTaiLieu;
renderTrang();

// location.search là phần sau dấu ? của địa chỉ trang, ví dụ "?edit=p1".
// Nếu có chữ "edit=" thì cắt lấy phần phía sau, đó chính là id cần sửa.
if (location.search.includes("edit=")) {
  const editId = location.search.split("edit=")[1];
  batDauSua(editId);
}
