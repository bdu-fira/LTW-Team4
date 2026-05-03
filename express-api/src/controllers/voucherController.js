const db = require("../config/db");

/* ══════════════════════════════════════════════════════
   VOUCHER CONTROLLER — Mã giảm giá & Đổi điểm thưởng
══════════════════════════════════════════════════════ */

// ── Tạo bảng nếu chưa có (auto-migrate) ──────────────
const INIT_SQL = `
CREATE TABLE IF NOT EXISTS vouchers (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(50) UNIQUE NOT NULL,
  type          ENUM('percent','fixed','freeship') DEFAULT 'percent',
  value         INT DEFAULT 0,
  min_order     INT DEFAULT 0,
  max_discount  INT DEFAULT 0,
  max_uses      INT DEFAULT 100,
  used_count    INT DEFAULT 0,
  expires_at    DATE NULL,
  is_active     TINYINT DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reward_catalog (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(50) UNIQUE NOT NULL,
  title         VARCHAR(100) NOT NULL,
  description   VARCHAR(255),
  expires_at    DATE NULL,
  point_cost    INT DEFAULT 0,
  color         VARCHAR(30) DEFAULT '#d70018',
  icon          VARCHAR(10) DEFAULT '🎁',
  is_active     TINYINT DEFAULT 1,
  voucher_id    INT NULL,
  FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS user_vouchers (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  voucher_id    INT NOT NULL,
  redeemed_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_used       TINYINT DEFAULT 0,
  UNIQUE KEY uq_user_voucher (user_id, voucher_id)
);
`;

// Chạy init khi module load
INIT_SQL.split(";").filter(s => s.trim()).forEach(sql => {
  db.query(sql, err => {
    if (err && !err.message.includes("already exists")) {
      console.warn("[voucher init]", err.message);
    }
  });
});

// Seed dữ liệu mặc định nếu chưa có
const seedVouchers = () => {
  db.query("SELECT COUNT(*) as cnt FROM vouchers", (err, rows) => {
    if (err || rows[0].cnt > 0) return;
    const seeds = [
      ["GIAM10", "percent", 10, 0, 500000, 1000],
      ["GIAM50K", "fixed", 50000, 500000, 50000, 500],
      ["HKL100K", "fixed", 100000, 1000000, 100000, 300],
      ["FREESHIP", "freeship", 30000, 200000, 30000, 999],
      ["STUDENT", "percent", 5, 0, 200000, 500],
      ["GIAM200K", "fixed", 200000, 2000000, 200000, 200],
      ["VIP5", "percent", 5, 0, 300000, 100],
    ];
    seeds.forEach(([code, type, value, min, max, uses]) => {
      db.query(
        "INSERT IGNORE INTO vouchers (code, type, value, min_order, max_discount, max_uses) VALUES (?,?,?,?,?,?)",
        [code, type, value, min, max, uses]
      );
    });
  });

  db.query("SELECT COUNT(*) as cnt FROM reward_catalog", (err, rows) => {
    if (err || rows[0].cnt > 0) return;
    // Lấy voucher IDs để liên kết
    db.query("SELECT id, code FROM vouchers", (err, vouchers) => {
      if (err) return;
      const vMap = Object.fromEntries(vouchers.map(v => [v.code, v.id]));
      const rewards = [
        ["REWARD10",   "Giảm 10% đơn hàng",      "Áp dụng cho tất cả sản phẩm",       "30/06/2026", 500,  "#d70018", "🎯", vMap["GIAM10"]],
        ["REWARD50K",  "Giảm 50.000đ",            "Đơn tối thiểu 500.000đ",             "30/06/2026", 300,  "#10b981", "💰", vMap["GIAM50K"]],
        ["REWARD100K", "Giảm 100.000đ",           "Đơn tối thiểu 1.000.000đ",           "30/06/2026", 600,  "#2563eb", "💳", vMap["HKL100K"]],
        ["SHIP_FREE",  "Miễn phí vận chuyển",     "Đơn tối thiểu 200.000đ",             "15/07/2026", 150,  "#6366f1", "🚀", vMap["FREESHIP"]],
        ["REWARD200K", "Giảm 200.000đ",           "Đơn tối thiểu 2.000.000đ",           "31/07/2026", 1100, "#d97706", "🎁", vMap["GIAM200K"]],
        ["VIP5",       "Giảm thêm 5% (VIP)",      "Dành riêng cho thành viên VIP",      "31/12/2026", 800,  "#7c3aed", "👑", vMap["VIP5"]],
      ];
      rewards.forEach(([code, title, desc, exp, cost, color, icon, vid]) => {
        db.query(
          "INSERT IGNORE INTO reward_catalog (code, title, description, expires_at, point_cost, color, icon, voucher_id) VALUES (?,?,?,?,?,?,?,?)",
          [code, title, desc, exp, cost, color, icon, vid || null]
        );
      });
    });
  });
};
setTimeout(seedVouchers, 1000);

// ── 1. Lấy danh sách voucher public (user dùng khi thanh toán) ──
exports.getPublicVouchers = (req, res) => {
  db.query(
    `SELECT id, code, type, value, min_order, max_discount, expires_at
     FROM vouchers
     WHERE is_active=1 AND (expires_at IS NULL OR expires_at >= CURDATE())
     ORDER BY value DESC`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
};

// ── 2. Validate coupon code khi thanh toán ──
exports.validateVoucher = (req, res) => {
  const { code, order_total } = req.body;
  if (!code) return res.status(400).json({ message: "Thiếu mã voucher" });

  db.query(
    `SELECT * FROM vouchers WHERE code=? AND is_active=1 AND (expires_at IS NULL OR expires_at >= CURDATE())`,
    [code.toUpperCase().trim()],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!rows.length) return res.status(404).json({ message: "Mã giảm giá không hợp lệ hoặc đã hết hạn!" });

      const v = rows[0];
      // Check lượt dùng
      if (v.used_count >= v.max_uses) {
        return res.status(400).json({ message: "Mã giảm giá đã hết lượt sử dụng!" });
      }
      // Check đơn tối thiểu
      const total = Number(order_total) || 0;
      if (total < v.min_order) {
        return res.status(400).json({
          message: `Đơn hàng tối thiểu ${Number(v.min_order).toLocaleString('vi-VN')}đ để dùng mã này!`
        });
      }

      // Tính discount
      let discount = 0;
      if (v.type === "percent") {
        discount = Math.round(total * v.value / 100);
        if (v.max_discount > 0) discount = Math.min(discount, v.max_discount);
      } else if (v.type === "fixed" || v.type === "freeship") {
        discount = v.value;
      }

      res.json({
        valid: true,
        code: v.code,
        type: v.type,
        value: v.value,
        discount,
        message: `✓ Áp dụng thành công — giảm ${discount.toLocaleString('vi-VN')}đ`,
      });
    }
  );
};

// ── 3. Lấy reward catalog (dùng cho trang đổi điểm) ──
exports.getRewardCatalog = (req, res) => {
  db.query(
    `SELECT r.*, v.code as voucher_code, v.type as voucher_type, v.value as voucher_value
     FROM reward_catalog r
     LEFT JOIN vouchers v ON r.voucher_id = v.id
     WHERE r.is_active = 1
     ORDER BY r.point_cost ASC`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
};

// ── 4. Đổi điểm lấy voucher ──
exports.redeemReward = (req, res) => {
  const userId = req.user?.id;
  const { reward_id } = req.body;
  if (!userId || !reward_id) return res.status(400).json({ message: "Thiếu thông tin" });

  // Lấy reward + user points
  db.query("SELECT * FROM reward_catalog WHERE id=? AND is_active=1", [reward_id], (err, rewards) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rewards.length) return res.status(404).json({ message: "Phần thưởng không tồn tại" });

    const reward = rewards[0];

    db.query("SELECT points FROM users WHERE id=?", [userId], (err, users) => {
      if (err) return res.status(500).json({ error: err.message });
      const userPoints = users[0]?.points || 0;

      if (userPoints < reward.point_cost) {
        return res.status(400).json({ message: `Không đủ điểm! Cần ${reward.point_cost}, bạn có ${userPoints}` });
      }

      // Trừ điểm + tặng voucher
      db.query("UPDATE users SET points = points - ? WHERE id=?", [reward.point_cost, userId], err => {
        if (err) return res.status(500).json({ error: err.message });

        // Tạo voucher hoặc link userVoucher
        if (reward.voucher_id) {
          db.query(
            "INSERT IGNORE INTO user_vouchers (user_id, voucher_id) VALUES (?,?)",
            [userId, reward.voucher_id],
            err => {
              if (err) return res.status(500).json({ error: err.message });
              res.json({
                message: `Đổi thành công! Bạn nhận được voucher ${reward.code}`,
                voucher_code: reward.code,
                points_spent: reward.point_cost,
              });
            }
          );
        } else {
          res.json({
            message: `Đổi thành công! Phần thưởng "${reward.title}" đã được ghi nhận`,
            points_spent: reward.point_cost,
          });
        }
      });
    });
  });
};
