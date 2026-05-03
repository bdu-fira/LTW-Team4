const db = require("../config/db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const SECRET_KEY = process.env.JWT_SECRET || "SECRET_KEY";

// ─── Email transporter ────────────────────────────────────────────────────────
const createTransporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

// ─── Helper: tạo JWT (thêm name và email vào payload) ────────────────────────
const generateToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    SECRET_KEY,
    { expiresIn: "1d" }
  );

// ─── REGISTER ─────────────────────────────────────────────────────────────────
exports.register = (req, res) => {
  const { email, password, name, role } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email và mật khẩu không được trống" });

  db.query("SELECT id FROM users WHERE email = ?", [email], (err, result) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (result.length > 0)
      return res.status(400).json({ message: "Email đã tồn tại" });

    // ✅ Hash password trước khi lưu
    const hashedPassword = bcrypt.hashSync(password, 10);

    db.query(
      "INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)",
      [email, hashedPassword, name || null, role || "user"],
      (err) => {
        if (err) return res.status(500).json({ message: "Lỗi server" });
        res.status(201).json({ message: "Đăng ký thành công" });
      }
    );
  });
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email và mật khẩu không được trống" });

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (result.length === 0)
        return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });

      const user = result[0];

      // ✅ Kiểm tra tài khoản có bị khóa không
      if (user.is_active === 0) {
        return res.status(403).json({
          message: "Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ HKL Store để được hỗ trợ.",
          code: "ACCOUNT_LOCKED",
        });
      }

      // ✅ Hỗ trợ cả bcrypt hash và plain text (cho user cũ)
      const storedPass = user.password || "";
      let passwordMatch = false;

      if (storedPass.startsWith("$2b$") || storedPass.startsWith("$2a$")) {
        passwordMatch = bcrypt.compareSync(password, storedPass);
      } else {
        passwordMatch = storedPass === password;
        if (passwordMatch) {
          const newHash = bcrypt.hashSync(password, 10);
          db.query("UPDATE users SET password=? WHERE id=?", [newHash, user.id]);
        }
      }

      if (!passwordMatch)
        return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });

      const token = generateToken(user);

      res.json({
        message: "Đăng nhập thành công",
        token,
        role: user.role,
        user: {
          id: user.id, email: user.email, name: user.name, role: user.role,
          phone: user.phone || "", avatar: user.avatar || null, dob: user.dob || null,
          rank: user.rank || (user.role === "admin" ? "HKL-VIP" : "HKL-Member"),
          points: user.points || 0,
          addresses: user.addresses ? JSON.parse(user.addresses || "[]") : [],
        },
      });
    }
  );
};

// ─── GET PROFILE ──────────────────────────────────────────────────────────────
exports.getProfile = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });

  db.query(
    "SELECT id, email, name, phone, role, avatar, dob, rank, points, join_date, is_active, addresses FROM users WHERE id = ?",
    [userId],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (result.length === 0) return res.status(404).json({ message: "Không tìm thấy user" });

      const user = result[0];

      // ✅ Nếu token vẫn hợp lệ nhưng tài khoản bị khóa — báo lỗi
      if (user.is_active === 0) {
        return res.status(403).json({
          message: "Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ HKL Store để được hỗ trợ.",
          code: "ACCOUNT_LOCKED",
        });
      }

      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone || "",
        role: user.role,
        avatar: user.avatar || null,
        dob: user.dob || null,
        rank: user.rank || (user.role === "admin" ? "HKL-VIP" : "HKL-Member"),
        points: user.points || 0,
        joinDate: user.join_date ? new Date(user.join_date).toLocaleDateString("vi-VN") : null,
        addresses: user.addresses ? JSON.parse(user.addresses || "[]") : [],
      });
    }
  );
};

// ─── OAUTH CALLBACK ───────────────────────────────────────────────────────────
exports.oauthCallback = (req, res) => {
  try {
    const token = generateToken(req.user);
    const { role } = req.user;
    res.redirect(
      `${process.env.FRONTEND_URL}/oauth-success?token=${token}&role=${role}`
    );
  } catch (err) {
    console.error("OAuth callback error:", err);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
  }
};

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
exports.forgotPassword = (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Vui lòng nhập email" });

  db.query("SELECT id FROM users WHERE email = ?", [email], (err, result) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });

    // Không tiết lộ email có tồn tại hay không
    if (result.length === 0) {
      return res.json({ message: "Nếu email tồn tại, bạn sẽ nhận được link đặt lại mật khẩu trong vài phút." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 30 * 60 * 1000); // 30 phút

    db.query(
      "UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?",
      [token, expires, email],
      async (err) => {
        if (err) return res.status(500).json({ message: "Lỗi server" });

        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

        const htmlContent = `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
            <div style="background:linear-gradient(135deg,#f97316,#ef4444);padding:32px 24px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;font-weight:900;">HKL STORE</h1>
              <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Đặt lại mật khẩu của bạn</p>
            </div>
            <div style="padding:32px 24px;">
              <p style="color:#374151;font-size:15px;line-height:1.6;">Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>${email}</strong>.</p>
              <p style="color:#374151;font-size:15px;line-height:1.6;">Click nút bên dưới để đặt lại mật khẩu. Link này sẽ hết hạn sau <strong>30 phút</strong>.</p>
              <div style="text-align:center;margin:32px 0;">
                <a href="${resetLink}" style="background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;display:inline-block;">Đặt lại mật khẩu</a>
              </div>
              <p style="color:#9ca3af;font-size:13px;">Nếu bạn không yêu cầu điều này, hãy bỏ qua email này. Mật khẩu của bạn sẽ không thay đổi.</p>
              <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0;" />
              <p style="color:#d1d5db;font-size:12px;text-align:center;">© 2026 HKL Store · Hệ thống bán lẻ công nghệ</p>
            </div>
          </div>
        `;

        try {
          const transporter = createTransporter();
          await transporter.sendMail({
            from: `"HKL Store" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Đặt lại mật khẩu HKL Store",
            html: htmlContent,
          });
          res.json({ message: "Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra hộp thư (kể cả Spam)." });
        } catch (emailErr) {
          console.error("Email error:", emailErr);
          res.status(500).json({ message: "Không thể gửi email. Vui lòng thử lại sau." });
        }
      }
    );
  });
};

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
exports.resetPassword = (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).json({ message: "Thiếu thông tin" });
  if (password.length < 6) return res.status(400).json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });

  db.query(
    "SELECT id, email FROM users WHERE reset_token = ? AND reset_token_expires > NOW()",
    [token],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (result.length === 0)
        return res.status(400).json({ message: "Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn" });

      const hashedNew = bcrypt.hashSync(password, 10);
      db.query(
        "UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE reset_token = ?",
        [hashedNew, token],
        (err) => {
          if (err) return res.status(500).json({ message: "Lỗi server" });
          res.json({ message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay." });
        }
      );
    }
  );
};