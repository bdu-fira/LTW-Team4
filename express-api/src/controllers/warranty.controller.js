const db = require('../config/db');

/* ══════════════════════════════════════════════
   WARRANTY CONTROLLER
   ══════════════════════════════════════════════ */

/* ─── Helper: promisify db.query ─── */
const q = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.query(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)))
  );

/* ══ USER APIs ══ */

/** GET /api/warranty  — danh sách bảo hành của user đang đăng nhập */
exports.getMyWarranties = async (req, res) => {
  try {
    const rows = await q(
      `SELECT w.*, p.name as product_name, p.image as product_image,
              b.name as brand_name
       FROM warranties w
       JOIN product p ON w.product_id = p.id
       LEFT JOIN brand b ON p.brand_id = b.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** GET /api/warranty/:id — chi tiết 1 bảo hành */
exports.getWarrantyDetail = async (req, res) => {
  try {
    const [warranty] = await q(
      `SELECT w.*, p.name as product_name, p.image as product_image,
              b.name as brand_name
       FROM warranties w
       JOIN product p ON w.product_id = p.id
       LEFT JOIN brand b ON p.brand_id = b.id
       WHERE w.id = ? AND w.user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!warranty) return res.status(404).json({ message: 'Không tìm thấy bảo hành' });

    const requests = await q(
      `SELECT * FROM warranty_requests WHERE warranty_id = ? ORDER BY created_at DESC`,
      [warranty.id]
    );
    res.json({ data: { ...warranty, requests } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** POST /api/warranty/register — đăng ký bảo hành */
exports.registerWarranty = async (req, res) => {
  const { order_id, product_id, serial_number, purchase_date, warranty_months = 12 } = req.body;
  if (!product_id || !purchase_date) {
    return res.status(400).json({ message: 'Thiếu thông tin bảo hành' });
  }
  try {
    // Kiểm tra user đã mua sản phẩm này chưa
    const [orderItem] = await q(
      `SELECT oi.id FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE o.user_id = ? AND oi.product_id = ? ${order_id ? 'AND o.id = ?' : ''}
       LIMIT 1`,
      order_id ? [req.user.id, product_id, order_id] : [req.user.id, product_id]
    );
    if (!orderItem) {
      return res.status(403).json({ message: 'Bạn chưa mua sản phẩm này' });
    }

    // Kiểm tra chưa đăng ký bảo hành cho đơn này
    if (order_id) {
      const [existing] = await q(
        `SELECT id FROM warranties WHERE user_id = ? AND product_id = ? AND order_id = ?`,
        [req.user.id, product_id, order_id]
      );
      if (existing) return res.status(409).json({ message: 'Sản phẩm này đã được đăng ký bảo hành' });
    }

    const purchase = new Date(purchase_date);
    const warrantyEnd = new Date(purchase);
    warrantyEnd.setMonth(warrantyEnd.getMonth() + Number(warranty_months));

    const result = await q(
      `INSERT INTO warranties (user_id, product_id, order_id, serial_number, purchase_date, warranty_end_date, warranty_months, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [req.user.id, product_id, order_id || null, serial_number || null, purchase_date, warrantyEnd.toISOString().slice(0, 10), warranty_months]
    );
    res.status(201).json({ message: 'Đăng ký bảo hành thành công!', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** POST /api/warranty/:id/request — gửi yêu cầu bảo hành/sửa chữa */
exports.submitRequest = async (req, res) => {
  const { issue_description, photos = [] } = req.body;
  if (!issue_description) return res.status(400).json({ message: 'Vui lòng mô tả vấn đề' });

  try {
    const [warranty] = await q(
      `SELECT * FROM warranties WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!warranty) return res.status(404).json({ message: 'Không tìm thấy bảo hành' });
    if (warranty.status === 'expired') return res.status(400).json({ message: 'Bảo hành đã hết hạn' });

    const result = await q(
      `INSERT INTO warranty_requests (warranty_id, user_id, issue_description, photos, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [warranty.id, req.user.id, issue_description, JSON.stringify(photos)]
    );

    // Cập nhật status warranty → claimed
    await q(`UPDATE warranties SET status = 'claimed' WHERE id = ?`, [warranty.id]);

    res.status(201).json({ message: 'Gửi yêu cầu bảo hành thành công!', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ══ ADMIN APIs ══ */

/** GET /api/admin/warranties — tất cả bảo hành */
exports.adminGetAll = async (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = `SELECT w.*, p.name as product_name, u.name as user_name, u.email as user_email
               FROM warranties w
               JOIN product p ON w.product_id = p.id
               JOIN users u ON w.user_id = u.id
               WHERE 1=1`;
    const params = [];
    if (status) { sql += ' AND w.status = ?'; params.push(status); }
    if (search) { sql += ' AND (u.name LIKE ? OR u.email LIKE ? OR p.name LIKE ? OR w.serial_number LIKE ?)'; params.push(...Array(4).fill(`%${search}%`)); }
    sql += ' ORDER BY w.created_at DESC';
    const rows = await q(sql, params);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** GET /api/admin/warranties/requests — tất cả yêu cầu bảo hành */
exports.adminGetRequests = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `SELECT wr.*, w.serial_number, w.warranty_end_date,
                      p.name as product_name, u.name as user_name, u.phone as user_phone
               FROM warranty_requests wr
               JOIN warranties w ON wr.warranty_id = w.id
               JOIN product p ON w.product_id = p.id
               JOIN users u ON wr.user_id = u.id
               WHERE 1=1`;
    const params = [];
    if (status) { sql += ' AND wr.status = ?'; params.push(status); }
    sql += ' ORDER BY wr.created_at DESC';
    const rows = await q(sql, params);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** PUT /api/admin/warranties/requests/:id — xử lý yêu cầu */
exports.adminUpdateRequest = async (req, res) => {
  const { status, admin_note } = req.body;
  const allowed = ['pending', 'processing', 'resolved', 'rejected'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Trạng thái không hợp lệ' });

  try {
    await q(
      `UPDATE warranty_requests SET status = ?, admin_note = ?, updated_at = NOW() WHERE id = ?`,
      [status, admin_note || null, req.params.id]
    );

    // Nếu resolved → cập nhật warranty về active, nếu rejected → về active
    if (status === 'resolved' || status === 'rejected') {
      const [wr] = await q(`SELECT warranty_id FROM warranty_requests WHERE id = ?`, [req.params.id]);
      if (wr) await q(`UPDATE warranties SET status = 'active' WHERE id = ?`, [wr.warranty_id]);
    }

    res.json({ message: 'Cập nhật thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** PUT /api/admin/warranties/:id — cập nhật trạng thái bảo hành */
exports.adminUpdateWarranty = async (req, res) => {
  const { status } = req.body;
  try {
    await q(`UPDATE warranties SET status = ? WHERE id = ?`, [status, req.params.id]);
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
