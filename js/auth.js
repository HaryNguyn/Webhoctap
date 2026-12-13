// Cả 2 trang dùng chung file này. File kiểm tra xem trang đang có
// form nào (login-form hay register-form) để gắn sự kiện tương ứng.
// Đăng nhập thành công = lưu id người dùng vào localStorage (LOGIN_KEY).

// Nếu đã đăng nhập rồi thì không cần vào trang này nữa
if (layNguoiDangNhap() !== null) {
  location.href = "index.html";
}

// Hiện lỗi ngay trên form
function hienLoi(message) {
  document.getElementById("error-message").textContent = message;
}

// ---------- ĐĂNG NHẬP ----------
function dangNhap() {
  const username = document.getElementById("login-username").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  if (username === "" || password === "") {
    hienLoi("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
    return false;
  }

  // Tìm người dùng có tên đăng nhập và mật khẩu khớp
  for (let i = 0; i < db.users.length; i++) {
    const user = db.users[i];
    if (user.username === username && user.password === password) {
      localStorage.setItem(LOGIN_KEY, user.id);
      luuThongBaoChuyenTrang("Xin chào " + user.fullName + "!");
      location.href = "index.html";
      return false;
    }
  }
  hienLoi("Tên đăng nhập hoặc mật khẩu không đúng.");

  // Trả về false để form không gửi đi và trang không bị tải lại
  return false;
}

// Hiện / ẩn mật khẩu bằng cách đổi type của ô nhập
function anHienMatKhau() {
  const input = document.getElementById("login-password");
  if (input.type === "password") {
    input.type = "text";
  } else {
    input.type = "password";
  }
}

// Tên đăng nhập hợp lệ: dài 3-20 ký tự, chỉ gồm chữ a-z, số 0-9 và dấu _
function laTenDangNhapHopLe(username) {
  if (username.length < 3 || username.length > 20) {
    return false;
  }
  const allowed = "abcdefghijklmnopqrstuvwxyz0123456789_";
  // Duyệt từng ký tự, gặp ký tự không nằm trong danh sách cho phép thì sai
  for (let i = 0; i < username.length; i++) {
    if (!allowed.includes(username[i])) {
      return false;
    }
  }
  return true;
}

// ---------- ĐĂNG KÝ ----------
function dangKy() {
  const username = document.getElementById("reg-username").value.trim().toLowerCase();
  const fullName = document.getElementById("reg-fullname").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirmPassword = document.getElementById("reg-confirm").value;
  const agree = document.getElementById("agree").checked;

  if (!laTenDangNhapHopLe(username)) {
    hienLoi("Tên đăng nhập dài 3-20 ký tự, chỉ gồm chữ không dấu, số và dấu _.");
    return false;
  }
  if (fullName.length < 2) {
    hienLoi("Vui lòng nhập họ và tên.");
    return false;
  }
  if (!email.includes("@") || !email.includes(".")) {
    hienLoi("Email không hợp lệ.");
    return false;
  }
  if (password.length < 6) {
    hienLoi("Mật khẩu cần ít nhất 6 ký tự.");
    return false;
  }
  if (password !== confirmPassword) {
    hienLoi("Nhập lại mật khẩu không khớp.");
    return false;
  }
  if (!agree) {
    hienLoi("Bạn cần đồng ý với quy tắc cộng đồng.");
    return false;
  }

  // Kiểm tra trùng tên đăng nhập hoặc email
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].username === username) {
      hienLoi("Tên đăng nhập đã có người sử dụng.");
      return false;
    }
    if (db.users[i].email.toLowerCase() === email.toLowerCase()) {
      hienLoi("Email đã có người sử dụng.");
      return false;
    }
  }

  // Tạo tài khoản mới (người đăng ký luôn là "user", không phải mod)
  const newUser = {
    id: taoId("u"),
    username: username,
    password: password,
    fullName: fullName,
    email: email,
    bio: "",
    role: "user",
    friends: [],
    savedPosts: [],
    savedDocs: [],
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  luuDuLieu();

  // Đăng ký xong thì đăng nhập luôn
  localStorage.setItem(LOGIN_KEY, newUser.id);
  luuThongBaoChuyenTrang("Đăng ký thành công! Chào mừng " + fullName + ".");
  location.href = "index.html";

  // Trả về false để form không gửi đi và trang không bị tải lại
  return false;
}

// ---------- GẮN SỰ KIỆN CHO FORM CÓ TRÊN TRANG ----------
// Cú pháp: phanTu.onsubmit = tenHam;  (khi bấm nút gửi form thì chạy hàm đó)
const loginForm = document.getElementById("login-form");
if (loginForm !== null) {
  loginForm.onsubmit = dangNhap;
}

const registerForm = document.getElementById("register-form");
if (registerForm !== null) {
  registerForm.onsubmit = dangKy;
}
