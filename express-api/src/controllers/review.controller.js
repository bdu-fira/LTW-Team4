const db = require("../config/db");
const { requireRole } = require("../middlewares/auth.middleware");

// ─── Tạo bảng reviews nếu chưa có ────────────────────────────────────────────
const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS reviews (
    id          INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
    product_id  INT          NOT NULL,
    user_id     INT          NOT NULL,
    rating      TINYINT      NOT NULL DEFAULT 5,
    comment     TEXT,
    helpful_count INT        NOT NULL DEFAULT 0,
    is_hidden   TINYINT      NOT NULL DEFAULT 0,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES product(id)  ON DELETE CASCADE,
    FOREIGN KEY (user_id)    REFERENCES users(id)     ON DELETE CASCADE
  )
`;
db.query(CREATE_TABLE, (err) => {
  if (err) console.error("❌ Tạo bảng reviews thất bại:", err.message);
  else     console.log("✅ Bảng reviews sẵn sàng");
});

// ─── Tạo bảng review_replies nếu chưa có ─────────────────────────────────────
const CREATE_REPLIES = `
  CREATE TABLE IF NOT EXISTS review_replies (
    id         INT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    review_id  INT       NOT NULL,
    user_id    INT       NOT NULL,
    text       TEXT      NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)  REFERENCES users(id)   ON DELETE CASCADE
  )
`;
db.query(CREATE_REPLIES, (err) => {
  if (err) console.error("❌ Tạo bảng review_replies thất bại:", err.message);
  else     console.log("✅ Bảng review_replies sẵn sàng");
});

// ─── Đảm bảo cột is_hidden tồn tại (idempotent) ──────────────────────────────
db.query(
  `ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_hidden TINYINT NOT NULL DEFAULT 0`,
  (err) => {
    if (err && !err.message.includes('Duplicate column')) {
      console.warn('⚠ Không thể thêm cột is_hidden:', err.message);
    }
  }
);

// ─── GET /api/reviews/product/:productId ──────────────────────────────────────
// Chỉ trả về bình luận KHÔNG bị ẩn (is_hidden = 0 hoặc NULL)
exports.getByProduct = (req, res) => {
  const { productId } = req.params;
  db.query(
    `SELECT r.id, r.rating, r.comment, r.helpful_count, r.created_at,
            u.name AS user_name
     FROM reviews r
     LEFT JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ?
       AND (r.is_hidden = 0 OR r.is_hidden IS NULL)
     ORDER BY r.created_at DESC`,
    [productId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      const reviewIds = (rows || []).map(r => r.id);
      if (reviewIds.length === 0) return res.json([]);

      // Lấy replies theo batch và attach vào từng review
      db.query(
        `SELECT rr.id, rr.review_id, rr.text, rr.created_at,
                u.name as user_name, u.role as role
         FROM review_replies rr
         LEFT JOIN users u ON u.id = rr.user_id
         WHERE rr.review_id IN (?)
         ORDER BY rr.created_at ASC`,
        [reviewIds],
        (err2, repRows) => {
          if (err2) {
            // Nếu chưa có bảng (hoặc lỗi) → vẫn trả review bình thường
            return res.json(rows.map(r => ({ ...r, replies: [] })));
          }
          const byReview = new Map();
          (repRows || []).forEach(x => {
            const k = x.review_id;
            if (!byReview.has(k)) byReview.set(k, []);
            byReview.get(k).push({
              id: x.id,
              text: x.text,
              created_at: x.created_at,
              user_name: x.user_name || "Hỗ trợ",
              role: x.role || "support",
            });
          });
          res.json(rows.map(r => ({ ...r, replies: byReview.get(r.id) || [] })));
        }
      );
    }
  );
};

// ─── GET /api/reviews (admin) ─────────────────────────────────────────────────
exports.getAll = (req, res) => {
  db.query(
    `SELECT r.id, r.rating, r.comment, r.helpful_count, r.created_at,
            u.name AS user_name, p.name AS product_name
     FROM reviews r
     LEFT JOIN users   u ON u.id = r.user_id
     LEFT JOIN product p ON p.id = r.product_id
     ORDER BY r.created_at DESC`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      res.json(rows);
    }
  );
};

// ─── POST /api/reviews ────────────────────────────────────────────────────────
exports.create = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });

  const { product_id, rating, comment } = req.body;
  if (!product_id || !rating)
    return res.status(400).json({ message: "Thiếu product_id hoặc rating" });

  if (rating < 1 || rating > 5)
    return res.status(400).json({ message: "Rating phải từ 1–5" });

  // Kiểm tra đã review sản phẩm này chưa
  db.query(
    "SELECT id FROM reviews WHERE product_id = ? AND user_id = ?",
    [product_id, userId],
    (err, existing) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (existing.length > 0)
        return res.status(400).json({ message: "Bạn đã đánh giá sản phẩm này rồi" });

      db.query(
        "INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)",
        [product_id, userId, rating, comment || ""],
        (err2, result) => {
          if (err2) return res.status(500).json({ message: "Lỗi server" });
          res.status(201).json({ message: "Đánh giá thành công", id: result.insertId });
        }
      );
    }
  );
};

// ─── DELETE /api/reviews/:id ──────────────────────────────────────────────────
exports.remove = (req, res) => {
  const userId = req.user?.id;
  const role   = req.user?.role;
  const { id } = req.params;

  const whereClause = role === "admin" ? "WHERE id = ?" : "WHERE id = ? AND user_id = ?";
  const params = role === "admin" ? [id] : [id, userId];

  db.query(`DELETE FROM reviews ${whereClause}`, params, (err, result) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Không tìm thấy review hoặc không có quyền" });
    res.json({ message: "Đã xóa đánh giá" });
  });
};

// ─── POST /api/reviews/:id/replies — support/admin trả lời ────────────────────
exports.reply = (req, res) => {
  // reuse middleware behavior inline (route already has verifyToken)
  requireRole("admin", "support")(req, res, () => {
    const userId = req.user?.id;
    const role = req.user?.role;
    const { id } = req.params;
    const { text } = req.body || {};

    if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
    if (!text || !String(text).trim()) return res.status(400).json({ message: "Thiếu nội dung trả lời" });

    // ensure review exists
    db.query("SELECT id, product_id FROM reviews WHERE id=?", [id], (err, rows) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (!rows.length) return res.status(404).json({ message: "Review không tồn tại" });

      db.query(
        "INSERT INTO review_replies (review_id, user_id, text) VALUES (?,?,?)",
        [id, userId, String(text).trim()],
        (err2, result) => {
          if (err2) return res.status(500).json({ message: "Lỗi server" });
          res.status(201).json({
            message: "Đã trả lời bình luận",
            id: result.insertId,
            review_id: Number(id),
            role,
          });
        }
      );
    });
  });
};
