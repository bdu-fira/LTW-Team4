const jwt = require("jsonwebtoken");
const db = require("../config/db");

const SECRET_KEY = process.env.JWT_SECRET || "SECRET_KEY";

exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({ message: "Chưa đăng nhập" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    // Luôn lấy role hiện tại từ DB để tránh token cũ (ví dụ mới set support)
    const userId = decoded?.id;
    if (!userId) return res.status(401).json({ message: "Token không hợp lệ" });

    db.query(
      "SELECT id, role, is_active, name, email FROM users WHERE id = ?",
      [userId],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "Lỗi server" });
        if (!rows?.length) return res.status(401).json({ message: "Tài khoản không tồn tại" });

        const u = rows[0];
        if (u.is_active === 0) {
          return res.status(403).json({
            message: "Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ HKL Store để được hỗ trợ.",
            code: "ACCOUNT_LOCKED",
          });
        }

        req.user = {
          ...decoded,
          id: u.id,
          role: u.role,
          name: u.name || decoded.name,
          email: u.email || decoded.email,
        };
        next();
      }
    );
  } catch (err) {
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
  }
};

exports.isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin")
    return res.status(403).json({ message: "Bạn không có quyền admin" });
  next();
};

/**
 * Require one of allowed roles (e.g. 'admin', 'support').
 * Must be used AFTER verifyToken.
 */
exports.requireRole = (...roles) => (req, res, next) => {
  const r = req.user?.role;
  if (!r) return res.status(401).json({ message: "Chưa đăng nhập" });
  if (!roles.includes(r)) {
    return res.status(403).json({ message: "Không có quyền truy cập" });
  }
  next();
};