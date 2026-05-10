const db = require("../config/db");

// ─── GET ALL USERS (admin) ─────────────────────────────────────────────────
exports.getUsers = (req, res) => {
  db.query(
    `SELECT id, name, email, phone, role, status, rank, points, join_date, avatar, created_at
     FROM users ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) {
        console.error("Database Error in getUsers:", err);
        return res.status(500).json({ message: "Lỗi database: " + err.message });
      }
      res.json(rows);
    }
  );
};

// ─── UPDATE PROFILE (user tự cập nhật) ────────────────────────────────────
exports.updateProfile = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });

  const { name, phone, email, dob, avatar, addresses } = req.body;

  db.query(
    `UPDATE users SET
       name  = COALESCE(?, name),
       phone = COALESCE(?, phone),
       email = COALESCE(?, email),
       dob   = COALESCE(?, dob),
       avatar = COALESCE(?, avatar),
       addresses = COALESCE(?, addresses)
     WHERE id = ?`,
    [name || null, phone || null, email || null, dob || null, avatar || null, addresses ? JSON.stringify(addresses) : null, userId],
    (err) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      res.json({ message: "Cập nhật thông tin thành công" });
    }
  );
};

// ─── UPDATE STATUS (admin kích hoạt / vô hiệu hóa) ────────────────────────
exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["active", "inactive"].includes(status))
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });

  db.query("UPDATE users SET status = ? WHERE id = ?", [status, id], (err) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json({ message: "Đã cập nhật trạng thái tài khoản" });
  });
};

// ─── UPDATE RANK (admin điều chỉnh hạng) ──────────────────────────────────
exports.updateRank = (req, res) => {
  const { id } = req.params;
  const { rank } = req.body;

  if (!["HKL-Member", "HKL-MEM", "HKL-VIP"].includes(rank))
    return res.status(400).json({ message: "Hạng không hợp lệ" });

  db.query("UPDATE users SET rank = ? WHERE id = ?", [rank, id], (err) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json({ message: "Đã cập nhật hạng thành viên" });
  });
};

// ─── DELETE USER (admin) ──────────────────────────────────────────────────
exports.deleteUser = (req, res) => {
  const { id } = req.params;

  db.query("SELECT role FROM users WHERE id = ?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (rows.length === 0) return res.status(404).json({ message: "Không tìm thấy tài khoản" });
    if (rows[0].role === "admin")
      return res.status(403).json({ message: "Không thể xóa tài khoản admin" });

    db.query("DELETE FROM users WHERE id = ?", [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Lỗi server" });
      res.json({ message: "Đã xóa tài khoản" });
    });
  });
};

// ─── CHANGE PASSWORD (user tự đổi mật khẩu) ──────────────────────────────
exports.changePassword = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin" });
  if (newPassword.length < 6)
    return res.status(400).json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự" });

  const bcrypt = require("bcryptjs");

  db.query("SELECT password FROM users WHERE id = ?", [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (rows.length === 0) return res.status(404).json({ message: "Không tìm thấy tài khoản" });

    const storedPass = rows[0].password || "";
    let isMatch = false;

    if (storedPass.startsWith("$2b$") || storedPass.startsWith("$2a$")) {
      isMatch = bcrypt.compareSync(currentPassword, storedPass);
    } else {
      isMatch = storedPass === currentPassword;
    }

    if (!isMatch)
      return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });

    const hashed = bcrypt.hashSync(newPassword, 10);
    db.query("UPDATE users SET password = ? WHERE id = ?", [hashed, userId], (err2) => {
      if (err2) return res.status(500).json({ message: "Lỗi server" });
      res.json({ message: "Đổi mật khẩu thành công!" });
    });
  });
};
