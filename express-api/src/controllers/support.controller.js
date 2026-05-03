const db = require("../config/db");
const sse = require("../sse");

// GET /api/support/reviews
// Trả danh sách reviews mới nhất kèm product + user + replies
exports.listReviews = (req, res) => {
  const { only_unreplied = "0", limit = "200" } = req.query;
  const lim = Math.min(Math.max(parseInt(limit) || 200, 1), 500);
  const onlyUnreplied = String(only_unreplied) === "1";

  const sql = `
    SELECT r.id, r.product_id, r.user_id, r.rating, r.comment, r.helpful_count, r.created_at, r.is_hidden,
           u.name as user_name,
           p.name as product_name
    FROM reviews r
    LEFT JOIN users u   ON u.id = r.user_id
    LEFT JOIN product p ON p.id = r.product_id
    ORDER BY r.created_at DESC
    LIMIT ?
  `;
  db.query(sql, [lim], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    const reviews = rows || [];
    const reviewIds = reviews.map(r => r.id);
    if (reviewIds.length === 0) return res.json([]);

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
          return res.json(reviews.map(r => ({ ...r, replies: [] })));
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
            role: (x.role || "support").toLowerCase(),
          });
        });

        const withReplies = reviews.map(r => ({ ...r, replies: byReview.get(r.id) || [] }));
        const filtered = onlyUnreplied ? withReplies.filter(r => (r.replies || []).length === 0) : withReplies;
        res.json(filtered);
      }
    );
  });
};

// PUT /api/support/reviews/:id/toggle — ẩn/hiện
exports.toggleReview = (req, res) => {
  const { id } = req.params;
  db.query(`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_hidden TINYINT DEFAULT 0`, () => {
    db.query("SELECT is_hidden, user_id, product_id FROM reviews WHERE id=?", [id], (err, rows) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (!rows.length) return res.status(404).json({ message: "Review không tồn tại" });
      const newVal = rows[0].is_hidden ? 0 : 1;
      const userId = rows[0].user_id;
      const productId = rows[0].product_id;
      db.query("UPDATE reviews SET is_hidden=? WHERE id=?", [newVal, id], (err2) => {
        if (err2) return res.status(500).json({ message: "Lỗi server" });
        res.json({ message: newVal ? "Đã ẩn bình luận" : "Đã hiện bình luận", is_hidden: newVal });

        const eventName = newVal ? "review_hidden" : "review_shown";
        sse.sendToUser(userId, eventName, {
          reviewId: Number(id),
          productId,
          is_hidden: newVal,
          message: newVal
            ? "Một đánh giá của bạn đã bị ẩn bởi bộ phận hỗ trợ."
            : "Đánh giá của bạn đã được hiện lại.",
        });

        sse.sendToAll("product_reviews_updated", { productId });
      });
    });
  });
};

// DELETE /api/support/reviews/:id — xóa
exports.deleteReview = (req, res) => {
  const { id } = req.params;
  // lấy metadata trước khi xóa để broadcast
  db.query("SELECT user_id, product_id FROM reviews WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Review không tồn tại" });
    const userId = rows[0].user_id;
    const productId = rows[0].product_id;
    db.query("DELETE FROM reviews WHERE id=?", [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Lỗi server" });
      res.json({ message: "Đã xóa bình luận" });

      // Thông báo cho tác giả (dùng event review_hidden để reuse UI cảnh báo)
      sse.sendToUser(userId, "review_hidden", {
        reviewId: Number(id),
        productId,
        is_hidden: 1,
        message: "Một đánh giá của bạn đã bị xóa bởi bộ phận hỗ trợ.",
      });

      sse.sendToAll("product_reviews_updated", { productId });
    });
  });
};

