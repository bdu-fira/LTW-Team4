const db  = require("../config/db");
const sse = require("../sse");

/* ══════════════════════════════════════════════════════
   ADMIN CONTROLLER — Quản trị toàn hệ thống
══════════════════════════════════════════════════════ */

// ── DASHBOARD STATS ──────────────────────────────────
exports.getDashboardStats = (req, res) => {
  const stats = {};

  db.query("SELECT COUNT(*) as total FROM orders", (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    stats.total_orders = r[0].total;

    db.query("SELECT COUNT(*) as total FROM orders WHERE status='pending'", (_, r) => {
      stats.pending_orders = r?.[0]?.total || 0;

      db.query("SELECT COUNT(*) as total FROM users", (_, r) => {
        stats.total_users = r?.[0]?.total || 0;

        db.query("SELECT COUNT(*) as total FROM product WHERE is_active=1", (_, r) => {
          stats.total_products = r?.[0]?.total || 0;

          db.query(
            "SELECT COALESCE(SUM(total_price),0) as revenue FROM orders WHERE status='delivered'",
            (_, r) => {
              stats.total_revenue = r?.[0]?.revenue || 0;

              db.query(
                "SELECT COUNT(*) as total FROM orders WHERE DATE(created_at) = CURDATE()",
                (_, r) => {
                  stats.orders_today = r?.[0]?.total || 0;

                  // ✅ Đếm theo từng status
                  db.query(
                    `SELECT status, COUNT(*) as cnt FROM orders GROUP BY status`,
                    (_, statusRows) => {
                      (statusRows || []).forEach((row) => {
                        stats[`${row.status}_count`] = row.cnt;
                      });

                      // Doanh thu theo tháng (12 tháng)
                      db.query(
                        `SELECT MONTH(created_at) as month, YEAR(created_at) as year,
                           SUM(total_price) as revenue, COUNT(*) as count
                         FROM orders WHERE status != 'cancelled'
                           AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                         GROUP BY YEAR(created_at), MONTH(created_at)
                         ORDER BY year, month`,
                        (_, monthlyData) => {
                          stats.monthly_revenue = monthlyData || [];
                          res.json(stats);
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        });
      });
    });
  });
};

// ── PRODUCT MANAGEMENT ───────────────────────────────

// Lấy tất cả sản phẩm (có phân trang + filter)
exports.getProducts = (req, res) => {
  const { page = 1, limit = 50, keyword, category, brand } = req.query;
  const offset = (page - 1) * limit;

  let where = "WHERE 1=1";
  const params = [];

  if (keyword) { where += " AND p.name LIKE ?"; params.push(`%${keyword}%`); }
  if (category) { where += " AND p.category_id = ?"; params.push(category); }
  if (brand) { where += " AND p.brand_id = ?"; params.push(brand); }

  const sql = `
    SELECT p.id, p.name, p.price, p.sale_price, p.image,
           p.stock, p.views, p.is_active, p.created_at,
           b.name as brand_name, c.name as category_name
    FROM product p
    LEFT JOIN brand b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    ${where}
    ORDER BY p.id DESC
    LIMIT ? OFFSET ?
  `;
  params.push(parseInt(limit), parseInt(offset));

  const countSQL = `SELECT COUNT(*) as total FROM product p ${where}`;
  const countParams = params.slice(0, params.length - 2); // bỏ limit+offset

  db.query(countSQL, countParams, (err, countRes) => {
    if (err) return res.status(500).json({ error: err.message });
    const total = countRes[0].total;

    db.query(sql, params, (err, products) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        data: products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          total_pages: Math.ceil(total / limit),
        },
      });
    });
  });
};

// ✅ Lấy chi tiết 1 sản phẩm (admin — bao gồm cả is_active, specs, images)
exports.getProductById = (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT p.*, b.name AS brand_name, b.id AS brand_id,
           c.name AS category_name, c.id AS category_id
    FROM product p
    LEFT JOIN brand b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
  `;
  db.query(sql, [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });
    const p = rows[0];
    // Parse JSON columns nếu có
    const tryParse = (v, fb) => { if (!v) return fb; if (typeof v === 'object') return v; try { return JSON.parse(v); } catch { return fb; } };
    res.json({
      ...p,
      specs:     tryParse(p.specs,     {}),
      images:    tryParse(p.images,    []),
      video_url: tryParse(p.video_url, []),
    });
  });
};

// ✅ Cập nhật sản phẩm — hỗ trợ đầy đủ các fields bao gồm specs & images JSON
exports.updateProduct = (req, res) => {
  const { id } = req.params;
  const { name, price, sale_price, image, images, description,
          brand_id, category_id, stock, is_active, specs, slug, video_url } = req.body;

  // Build dynamic update
  const fields = [];
  const vals = [];

  if (name !== undefined)        { fields.push('name=?');        vals.push(name); }
  if (slug !== undefined)        { fields.push('slug=?');        vals.push(slug); }
  if (price !== undefined)       { fields.push('price=?');       vals.push(Number(price)); }
  if (sale_price !== undefined)  { fields.push('sale_price=?');  vals.push(sale_price ? Number(sale_price) : null); }
  if (image !== undefined)       { fields.push('image=?');       vals.push(image); }
  if (images !== undefined)      { fields.push('images=?');      vals.push(images !== null ? JSON.stringify(images) : null); }
  if (video_url !== undefined)   { fields.push('video_url=?');   vals.push(video_url !== null ? JSON.stringify(video_url) : null); }
  if (description !== undefined) { fields.push('description=?'); vals.push(description); }
  if (brand_id !== undefined)    { fields.push('brand_id=?');    vals.push(brand_id || null); }
  if (category_id !== undefined) { fields.push('category_id=?'); vals.push(category_id || null); }
  if (stock !== undefined)       { fields.push('stock=?');       vals.push(Number(stock)); }
  if (is_active !== undefined)   { fields.push('is_active=?');   vals.push(is_active ? 1 : 0); }
  if (specs !== undefined)       { fields.push('specs=?');       vals.push(specs !== null ? JSON.stringify(specs) : null); }

  if (fields.length === 0) return res.status(400).json({ message: 'Không có gì để cập nhật' });

  vals.push(id);
  db.query(
    `UPDATE product SET ${fields.join(', ')} WHERE id=?`,
    vals,
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Cập nhật sản phẩm thành công' });

      // ✅ Broadcast real-time cho tất cả user: sản phẩm đã được cập nhật
      const changedFields = Object.fromEntries(
        Object.entries({ name, price, sale_price, image, images, stock, is_active })
          .filter(([, v]) => v !== undefined)
      );
      sse.sendToAll('product_updated', {
        productId: Number(id),
        changes: changedFields,
      });
    }
  );
};

// Xóa sản phẩm — hard delete nếu chưa có đơn hàng, soft delete nếu đã có
exports.deleteProduct = (req, res) => {
  const { id } = req.params;

  // Kiểm tra sản phẩm có nằm trong đơn hàng nào không
  db.query(
    "SELECT COUNT(*) as cnt FROM order_items WHERE product_id = ?",
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      const hasOrders = rows[0].cnt > 0;

      if (hasOrders) {
        // Sản phẩm đã có trong đơn hàng → soft delete để bảo toàn lịch sử
        db.query("UPDATE product SET is_active=0 WHERE id=?", [id], (err2) => {
          if (err2) return res.status(500).json({ error: err2.message });
          res.json({
            message: "Sản phẩm đã được ẩn (có trong lịch sử đơn hàng, không thể xóa vĩnh viễn)",
            deleted: false,
            hidden: true,
          });
          sse.sendToAll('product_updated', { productId: Number(id), changes: { is_active: 0 } });
        });
      } else {
        // Chưa có đơn hàng → xóa thật hoàn toàn
        db.query("DELETE FROM product WHERE id=?", [id], (err2) => {
          if (err2) return res.status(500).json({ error: err2.message });
          res.json({
            message: "Đã xóa sản phẩm vĩnh viễn",
            deleted: true,
            hidden: false,
          });
          sse.sendToAll('product_deleted', { productId: Number(id) });
        });
      }
    }
  );
};

// Toggle is_active sản phẩm
exports.toggleProduct = (req, res) => {
  const { id } = req.params;
  db.query("SELECT is_active FROM product WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    const newVal = rows[0].is_active ? 0 : 1;
    db.query("UPDATE product SET is_active=? WHERE id=?", [newVal, id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: newVal ? "Đã hiện sản phẩm" : "Đã ẩn sản phẩm", is_active: newVal });

      // ✅ Broadcast real-time cho tất cả user
      sse.sendToAll('product_updated', {
        productId: Number(id),
        changes: { is_active: newVal },
      });
    });
  });
};

// ── ORDER MANAGEMENT ─────────────────────────────────

// ✅ Lấy tất cả đơn hàng — fix SQL lỗi p.method
exports.getOrders = (req, res) => {
  const { status, page = 1, limit = 50, user_id } = req.query;
  const offset = (page - 1) * limit;

  let where = "WHERE 1=1";
  const params = [];

  if (status && status !== "all") { where += " AND o.status = ?"; params.push(status); }
  if (user_id) { where += " AND o.user_id = ?"; params.push(user_id); }

  const sql = `
    SELECT o.id, o.user_id, o.total_price, o.status,
           o.shipping_address, o.note, o.created_at,
           u.name as customer_name, u.email as customer_email,
           u.phone as customer_phone,
           COUNT(DISTINCT oi.id) as items_count,
           MAX(pr.name) as first_item_name,
           MAX(pr.image) as first_item_image,
           pay.payment_method, pay.status as payment_status,
           pay.payment_proof, pay.paid_at
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN product pr ON oi.product_id = pr.id
    LEFT JOIN payments pay ON pay.order_id = o.id
    ${where}
    GROUP BY o.id, u.name, u.email, u.phone, pay.payment_method, pay.status, pay.payment_proof, pay.paid_at
    ORDER BY o.created_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(parseInt(limit), parseInt(offset));

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// ✅ Cập nhật trạng thái đơn + hoàn trả stock nếu hủy
exports.updateOrderStatus = (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const validStatuses = ["pending", "confirmed", "shipping", "delivered", "cancelled"];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: "Status không hợp lệ" });
  }

  // Lấy trạng thái cũ để kiểm tra có cần hoàn stock không
  db.query("SELECT status FROM orders WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    const prevStatus = rows[0].status;

    db.query("UPDATE orders SET status=? WHERE id=?", [status, id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // ✅ Hoàn trả tồn kho nếu admin hủy đơn
      if (status === "cancelled" && prevStatus !== "cancelled") {
        db.query(
          "SELECT product_id, quantity FROM order_items WHERE order_id=?",
          [id],
          (err, items) => {
            if (!err && items.length) {
              items.forEach(item => {
                db.query(
                  "UPDATE product SET stock = stock + ? WHERE id = ?",
                  [item.quantity, item.product_id]
                );
              });
            }
          }
        );
      }

      // Nếu delivered → cập nhật payment
      if (status === "delivered") {
        db.query(
          "UPDATE payments SET status='paid', paid_at=NOW() WHERE order_id=?",
          [id]
        );
      }

      // Ghi lịch sử
      db.query(
        "INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
        [id, status, note || `Admin cập nhật: ${status}`],
        (e) => { if (e && !e.message.includes("doesn't exist")) console.warn(e.message); }
      );

      res.json({
        message: `Đơn hàng đã chuyển sang: ${status}`,
        stock_restored: status === "cancelled" && prevStatus !== "cancelled",
      });
    });
  });
};

// ── USER MANAGEMENT ──────────────────────────────────

// Lấy tất cả users
exports.getUsers = (req, res) => {
  const { page = 1, limit = 50, keyword, role } = req.query;
  const offset = (page - 1) * limit;

  let where = "WHERE 1=1";
  const params = [];

  if (keyword) { where += " AND (name LIKE ? OR email LIKE ?)"; params.push(`%${keyword}%`, `%${keyword}%`); }
  if (role) { where += " AND role = ?"; params.push(role); }

  const sql = `
    SELECT id, name, email, phone, role, is_active, created_at,
      (SELECT COUNT(*) FROM orders WHERE orders.user_id = users.id) as total_orders
    FROM users ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(parseInt(limit), parseInt(offset));

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// Khóa / mở khóa tài khoản
exports.toggleUserStatus = (req, res) => {
  const { id } = req.params;
  db.query("SELECT is_active, name FROM users WHERE id=?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result.length) return res.status(404).json({ message: "User không tồn tại" });

    const newStatus = result[0].is_active ? 0 : 1;
    const userName  = result[0].name || 'Người dùng';
    db.query("UPDATE users SET is_active=? WHERE id=?", [newStatus, id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      const responseData = {
        message: newStatus ? "Đã mở khóa tài khoản" : "Đã khóa tài khoản",
        is_active: newStatus,
      };
      res.json(responseData);

      // ✅ Push SSE real-time đến đúng user bị ảnh hưởng
      const eventName = newStatus ? 'user_unlocked' : 'user_locked';
      sse.sendToUser(id, eventName, {
        userId: Number(id),
        is_active: newStatus,
        message: newStatus
          ? 'Tài khoản của bạn đã được mở khóa. Bạn có thể tiếp tục mua sắm.'
          : 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ HKL Store để được hỗ trợ.',
      });

      // Cũng broadcast đến admin để cập nhật UI
      sse.broadcast('admin_user_status_changed', {
        userId: Number(id),
        userName,
        is_active: newStatus,
      }, { role: 'admin' });
    });
  });
};

// ✅ Cập nhật role user (admin/support/user)
exports.setUserRole = (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};
  const newRole = String(role || "").toLowerCase();
  const allowed = ["user", "support", "admin"];
  if (!allowed.includes(newRole)) {
    return res.status(400).json({ message: "Role không hợp lệ (user/support/admin)" });
  }

  // Không cho tự hạ admin cuối cùng (an toàn tối thiểu)
  if (newRole !== "admin") {
    db.query("SELECT COUNT(*) as cnt FROM users WHERE role='admin'", (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      const adminCount = rows?.[0]?.cnt || 0;
      db.query("SELECT role FROM users WHERE id=?", [id], (err2, urows) => {
        if (err2) return res.status(500).json({ error: err2.message });
        if (!urows.length) return res.status(404).json({ message: "User không tồn tại" });
        const curRole = (urows[0].role || "user").toLowerCase();
        if (curRole === "admin" && adminCount <= 1) {
          return res.status(403).json({ message: "Không thể đổi role của admin cuối cùng" });
        }
        db.query("UPDATE users SET role=? WHERE id=?", [newRole, id], (err3) => {
          if (err3) return res.status(500).json({ error: err3.message });
          res.json({ message: "✅ Đã cập nhật role", role: newRole, userId: Number(id) });
        });
      });
    });
    return;
  }

  db.query("UPDATE users SET role=? WHERE id=?", [newRole, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "✅ Đã cập nhật role", role: newRole, userId: Number(id) });
  });
};

// ✅ Xóa tài khoản (chỉ xóa user thường, không xóa admin)
exports.deleteUser = (req, res) => {
  const { id } = req.params;
  db.query("SELECT role FROM users WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ message: "User không tồn tại" });
    if (rows[0].role === "admin") return res.status(403).json({ message: "Không thể xóa tài khoản admin" });

    db.query("DELETE FROM users WHERE id=?", [id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Đã xóa tài khoản" });
    });
  });
};

// ── REVIEWS MANAGEMENT ───────────────────────────────

// ✅ Lấy tất cả reviews (kể cả ẩn)
exports.getReviews = (req, res) => {
  // Auto-add column nếu chưa có
  db.query(`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_hidden TINYINT DEFAULT 0`, () => {
    const sql = `
      SELECT r.id, r.product_id, r.user_id, r.rating, r.comment,
             r.helpful_count, r.created_at, r.is_hidden,
             u.name as user_name, p.name as product_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN product p ON r.product_id = p.id
      ORDER BY r.created_at DESC
      LIMIT 300
    `;
    db.query(sql, (err, result) => {
      if (err) {
        if (err.code === 'ER_NO_SUCH_TABLE') return res.json([]);
        return res.status(500).json({ error: err.message });
      }
      res.json(result);
    });
  });
};

// ✅ Toggle ẩn/hiện review (ghi vào DB)
exports.toggleReview = (req, res) => {
  const { id } = req.params;
  // Auto-add column nếu chưa có (idempotent)
  db.query(`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_hidden TINYINT DEFAULT 0`, () => {
    db.query('SELECT is_hidden, user_id, product_id FROM reviews WHERE id=?', [id], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!rows.length) return res.status(404).json({ message: 'Review không tồn tại' });
      const newVal   = rows[0].is_hidden ? 0 : 1;
      const userId   = rows[0].user_id;
      const productId = rows[0].product_id;
      db.query('UPDATE reviews SET is_hidden=? WHERE id=?', [newVal, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: newVal ? 'Đã ẩn bình luận' : 'Đã hiện bình luận', is_hidden: newVal });

        // ✅ Push real-time: user tác giả biết review bị ẩn/hiện
        const eventName = newVal ? 'review_hidden' : 'review_shown';
        sse.sendToUser(userId, eventName, {
          reviewId: Number(id),
          productId,
          is_hidden: newVal,
          message: newVal
            ? 'Một đánh giá của bạn đã bị ẩn bởi quản trị viên.'
            : 'Đánh giá của bạn đã được hiện lại.',
        });

        // Broadcast cho tất cả user xem trang chi tiết sản phẩm đó
        sse.sendToAll('product_reviews_updated', { productId });
      });
    });
  });
};

// ✅ Xóa review
exports.deleteReview = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM reviews WHERE id=?", [id], (err) => {
    if (err) {
      if (err.code === "ER_NO_SUCH_TABLE") return res.json({ message: "Đã xóa" });
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Đã xóa đánh giá" });
  });
};

// ── BRAND & CATEGORY ─────────────────────────────────

// Ensure tables have correct columns
db.query(`ALTER TABLE brand ADD COLUMN IF NOT EXISTS image VARCHAR(255)`, (e) => { if(e && !e.message.includes("Duplicate")) console.warn(e.message) });
db.query(`ALTER TABLE categories ADD COLUMN IF NOT EXISTS image VARCHAR(255)`, (e) => { if(e && !e.message.includes("Duplicate")) console.warn(e.message) });

exports.getBrands = (req, res) => {
  db.query(
    `SELECT b.*, COUNT(p.id) as product_count
     FROM brand b LEFT JOIN product p ON p.brand_id = b.id
     GROUP BY b.id ORDER BY b.name`,
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result);
    }
  );
};

exports.createBrand = (req, res) => {
  const { name, image } = req.body;
  if (!name) return res.status(400).json({ message: "Thiếu tên thương hiệu" });
  db.query("INSERT INTO brand (name, image) VALUES (?, ?)", [name, image || null], (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Đã thêm thương hiệu", id: r.insertId });
  });
};

exports.updateBrand = (req, res) => {
  const { id } = req.params;
  const { name, image } = req.body;
  db.query("UPDATE brand SET name=?, image=? WHERE id=?", [name, image || null, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Đã cập nhật thương hiệu" });
  });
};

exports.deleteBrand = (req, res) => {
  const { id } = req.params;
  // Set brand_id = null for products of this brand before deleting
  db.query("UPDATE product SET brand_id = NULL WHERE brand_id = ?", [id], () => {
    db.query("DELETE FROM brand WHERE id=?", [id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Đã xóa thương hiệu" });
    });
  });
};


exports.getCategories = (req, res) => {
  db.query(
    `SELECT c.*, COUNT(p.id) as product_count
     FROM categories c LEFT JOIN product p ON p.category_id = c.id
     GROUP BY c.id ORDER BY c.name`,
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result);
    }
  );
};

exports.createCategory = (req, res) => {
  const { name, image } = req.body;
  if (!name) return res.status(400).json({ message: "Thiếu tên danh mục" });
  db.query("INSERT INTO categories (name, image) VALUES (?, ?)", [name, image || null], (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Đã thêm danh mục", id: r.insertId });
  });
};

exports.updateCategory = (req, res) => {
  const { id } = req.params;
  const { name, image } = req.body;
  db.query("UPDATE categories SET name=?, image=? WHERE id=?", [name, image || null, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Đã cập nhật danh mục" });
  });
};

exports.deleteCategory = (req, res) => {
  const { id } = req.params;
  // Set category_id = null for products before deleting
  db.query("UPDATE product SET category_id = NULL WHERE category_id = ?", [id], () => {
    db.query("DELETE FROM categories WHERE id=?", [id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Đã xóa danh mục" });
    });
  });
};

// ── VOUCHERS ─────────────────────────────────────────

exports.getVouchers = (req, res) => {
  db.query("SELECT * FROM vouchers ORDER BY created_at DESC", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

exports.createVoucher = (req, res) => {
  const { code, type, value, min_order, max_discount, max_uses, expires_at } = req.body;
  if (!code) return res.status(400).json({ message: "Thiếu mã voucher" });

  db.query(
    "INSERT INTO vouchers (code, type, value, min_order, max_discount, max_uses, expires_at) VALUES (?,?,?,?,?,?,?)",
    [code.toUpperCase(), type || 'percent', value || 0, min_order || 0, max_discount || 0, max_uses || 100, expires_at || null],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Tạo voucher thành công", id: result.insertId });
    }
  );
};

// ── FLASH SALE MANAGEMENT ─────────────────────────────

// Đảm bảo cột is_flash_sale tồn tại
db.query(`ALTER TABLE product ADD COLUMN IF NOT EXISTS is_flash_sale TINYINT DEFAULT 0`, (err) => {
  if (err && !err.message.includes('Duplicate')) console.warn('Flash sale col:', err.message);
});

// GET /api/admin/flash-sale — Lấy danh sách sản phẩm đang trong Flash Sale
exports.getFlashSale = (req, res) => {
  const sql = `
    SELECT p.id, p.name, p.price, p.sale_price, p.image, p.stock, p.is_flash_sale,
           b.name as brand_name, c.name as category_name
    FROM product p
    LEFT JOIN brand b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
    ORDER BY p.is_flash_sale DESC, p.id DESC
    LIMIT 100
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

// POST /api/admin/flash-sale — Admin chọn sản phẩm vào Flash Sale (tối đa 5)
exports.setFlashSale = (req, res) => {
  const { product_ids } = req.body; // array of ids
  if (!Array.isArray(product_ids)) return res.status(400).json({ message: "product_ids phải là mảng" });
  if (product_ids.length > 5) return res.status(400).json({ message: "Tối đa 5 sản phẩm Flash Sale" });

  // Reset tất cả → 0, rồi set những id được chọn → 1
  db.query(`UPDATE product SET is_flash_sale = 0`, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    if (product_ids.length === 0) return res.json({ message: "Đã xóa toàn bộ Flash Sale" });

    db.query(
      `UPDATE product SET is_flash_sale = 1 WHERE id IN (?)`,
      [product_ids],
      (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });
        res.json({ message: `Đã đặt ${product_ids.length} sản phẩm vào Flash Sale`, ids: product_ids });
      }
    );
  });
};

// GET /api/products/flash-sale — Public: lấy sản phẩm Flash Sale để hiện trang chủ
exports.getPublicFlashSale = (req, res) => {
  const sql = `
    SELECT p.id, p.name, p.price, p.sale_price, p.image, p.stock,
           p.specs, p.images, p.description, p.views,
           b.name as brand_name, c.name as category_name,
           COALESCE(AVG(r.rating),0) as avg_rating,
           COUNT(DISTINCT r.id) as review_count
    FROM product p
    LEFT JOIN brand b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN reviews r ON r.product_id = p.id AND (r.is_hidden = 0 OR r.is_hidden IS NULL)
    WHERE p.is_active = 1 AND p.is_flash_sale = 1
    GROUP BY p.id
    ORDER BY p.id ASC
    LIMIT 5
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
};

/* ══════════════════════════════════════════════════════
   FILTER CONFIG (JSON FILE STORE)
══════════════════════════════════════════════════════ */
const fs = require('fs');
const path = require('path');
const filterConfigPath = path.join(__dirname, '../../filter_config.json');

const DEFAULT_FILTER_CONFIG = {
  ram: ['4GB','6GB','8GB','12GB','16GB','32GB','64GB'],
  storage: ['64GB','128GB','256GB','512GB','1TB','2TB'],
  cpu: ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'Apple M1', 'Apple M2', 'Apple M3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'Snapdragon 8 Gen 2', 'Snapdragon 8 Gen 3'],
  gpu: ['NVIDIA RTX 3050', 'NVIDIA RTX 4050', 'NVIDIA RTX 4060', 'AMD Radeon', 'Apple GPU', 'Onboard'],
  needs: [
    { id:'gaming',  icon:'🎮', label:'Gaming',           desc:'RAM ≥ 8GB, hiệu năng cao'        },
    { id:'photo',   icon:'📸', label:'Chụp ảnh',         desc:'Camera chuyên nghiệp'             },
    { id:'student', icon:'🎓', label:'Học sinh / SV',    desc:'Ưu đãi sinh viên đặc biệt'       },
    { id:'work',    icon:'💼', label:'Văn phòng',         desc:'Năng suất, màn lớn, pin bền'     },
    { id:'travel',  icon:'✈️', label:'Du lịch / Phượt',  desc:'Nhỏ gọn, pin trâu, bền bỉ'      },
    { id:'creator', icon:'🎬', label:'Sáng tạo',          desc:'Màn chuẩn màu, video 4K'        }
  ],
  features: [
    { id:'5g',        icon:'📶', label:'5G'               },
    { id:'fascharge', icon:'⚡', label:'Sạc nhanh'        },
    { id:'oled',      icon:'✨', label:'OLED / AMOLED'    },
    { id:'bigbat',    icon:'🔋', label:'Pin ≥ 5000mAh'   },
    { id:'sale',      icon:'🔥', label:'Đang giảm giá'   },
    { id:'instock',   icon:'✅', label:'Còn hàng'         }
  ]
};

exports.getFilterConfig = (req, res) => {
  try {
    if (!fs.existsSync(filterConfigPath)) {
      return res.json(DEFAULT_FILTER_CONFIG);
    }
    const data = fs.readFileSync(filterConfigPath, 'utf8');
    res.json(JSON.parse(data));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFilterConfig = (req, res) => {
  try {
    fs.writeFileSync(filterConfigPath, JSON.stringify(req.body, null, 2));
    res.json({ message: "Cập nhật cấu hình bộ lọc thành công!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ══════════════════════════════════════════════════════
   VOUCHERS
══════════════════════════════════════════════════════ */
exports.getVouchers = (req, res) => {
  db.query("SELECT * FROM vouchers ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.createVoucher = (req, res) => {
  const { code, type, value, min_order, max_discount, max_uses, expires_at } = req.body;
  if (!code || !type || value === undefined) return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });

  db.query(
    "INSERT INTO vouchers (code, type, value, min_order, max_discount, max_uses, expires_at) VALUES (?,?,?,?,?,?,?)",
    [code.toUpperCase(), type, value, min_order || 0, max_discount || 0, max_uses || 100, expires_at || null],
    (err, result) => {
      if (err) {
        if (err.message.includes("Duplicate")) return res.status(400).json({ message: "Mã voucher đã tồn tại" });
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Tạo voucher thành công", id: result.insertId });
    }
  );
};

exports.updateVoucher = (req, res) => {
  const { id } = req.params;
  const { code, type, value, min_order, max_discount, max_uses, expires_at, is_active } = req.body;
  
  db.query(
    "UPDATE vouchers SET code=?, type=?, value=?, min_order=?, max_discount=?, max_uses=?, expires_at=?, is_active=? WHERE id=?",
    [code.toUpperCase(), type, value, min_order || 0, max_discount || 0, max_uses || 100, expires_at || null, is_active === false ? 0 : 1, id],
    (err) => {
      if (err) {
        if (err.message.includes("Duplicate")) return res.status(400).json({ message: "Mã voucher đã tồn tại" });
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Cập nhật voucher thành công" });
    }
  );
};

exports.deleteVoucher = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM vouchers WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Xóa voucher thành công" });
  });
};
