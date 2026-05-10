const db = require("../config/db");

/* ══════════════════════════════════════════════════════
   ORDER CONTROLLER — Quy trình đặt mua sản phẩm
══════════════════════════════════════════════════════ */

// ✅ Tự động tạo cột payment_proof nếu chưa có
db.query(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_proof TEXT DEFAULT NULL`, (err) => {
  if (err && !err.message.includes('Duplicate')) console.warn('[DB] payment_proof col:', err.message);
});
db.query(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS paid_at DATETIME DEFAULT NULL`, (err) => {
  if (err && !err.message.includes('Duplicate')) console.warn('[DB] paid_at col:', err.message);
});

// ── 1. Tạo đơn hàng từ giỏ hàng (Checkout)
exports.createOrder = (req, res) => {
  const { user_id, shipping_address, note, payment_method = "cod", items, sepay_confirmed } = req.body;

  if (!user_id || !shipping_address) {
    return res.status(400).json({ message: "Thiếu user_id hoặc địa chỉ giao hàng" });
  }
  if (!items || !items.length) {
    return res.status(400).json({ message: "Giỏ hàng trống" });
  }

  // B1: Lấy chi tiết giá & tồn kho thực tế từ Database
  const productIds = items.map(i => i.id || i.product_id);
  const findProductsSQL = `
    SELECT p.id, p.name, p.price, p.stock, p.image,
      CASE 
        WHEN v.type = 'percent' AND v.value > 0
        THEN ROUND(p.price * (1 - v.value/100), 0)
        WHEN v.type = 'fixed' AND v.value > 0
        THEN GREATEST(0, p.price - v.value)
        ELSE COALESCE(p.sale_price, p.price)
      END AS final_price
    FROM product p
    LEFT JOIN vouchers v ON p.voucher_id = v.id
    WHERE p.id IN (?)
  `;

  db.query(findProductsSQL, [productIds], (err, dbProducts) => {
    if (err) return res.status(500).json({ error: err.message });

    let total = 0;
    const finalItems = [];
    const stockErrors = [];

    items.forEach(item => {
      const dbProd = dbProducts.find(p => p.id == (item.id || item.product_id));
      if (dbProd) {
        const qty = item.qty || item.quantity || 1;

        // ✅ Kiểm tra tồn kho
        if (dbProd.stock !== null && dbProd.stock < qty) {
          stockErrors.push({
            id: dbProd.id,
            name: dbProd.name,
            requested: qty,
            available: dbProd.stock,
          });
          return;
        }

        total += dbProd.final_price * qty;
        finalItems.push({
          product_id: dbProd.id,
          quantity: qty,
          price: dbProd.final_price,
          name: dbProd.name,
        });
      }
    });

    // Có sản phẩm không đủ hàng → trả lỗi chi tiết
    if (stockErrors.length > 0) {
      return res.status(400).json({
        message: "Một số sản phẩm không đủ hàng trong kho",
        stock_errors: stockErrors,
      });
    }

    if (!finalItems.length) return res.status(400).json({ message: "Sản phẩm không hợp lệ" });

    // B3: Tạo đơn hàng
    const orderStatus = sepay_confirmed ? 'processing' : 'pending';
    db.query(
      "INSERT INTO orders (user_id, total_price, status, shipping_address, note) VALUES (?,?,?,?,?)",
      [user_id, total, orderStatus, shipping_address, note || null],
      (err, orderResult) => {
        if (err) return res.status(500).json({ error: err.message });
        const orderId = orderResult.insertId;

        // B4: Thêm order_items
        finalItems.forEach(item => {
          db.query(
            "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?,?,?,?)",
            [orderId, item.product_id, item.quantity, item.price]
          );
        });

        // B5: ✅ Giảm tồn kho cho từng sản phẩm (stock - qty)
        finalItems.forEach(item => {
          db.query(
            "UPDATE product SET stock = GREATEST(0, stock - ?) WHERE id = ?",
            [item.quantity, item.product_id]
          );
        });

        // B5b: ✅ Cộng điểm thưởng cho user (1 điểm / 10.000đ)
        const pointsEarned = Math.floor(total / 10000);
        if (pointsEarned > 0 && user_id) {
          db.query(
            "UPDATE users SET points = COALESCE(points, 0) + ? WHERE id = ?",
            [pointsEarned, user_id],
            (pErr) => { if (pErr) console.warn('[points] Lỗi cộng điểm:', pErr.message); }
          );
        }

        // B6: Tạo payment record
        const paymentStatus = sepay_confirmed ? 'paid' : 'pending';
        db.query(
          "INSERT INTO payments (order_id, payment_method, status, amount, paid_at) VALUES (?,?,?,?,?)",
          [orderId, payment_method, paymentStatus, total, sepay_confirmed ? new Date() : null]
        );

        // B7: Lưu lịch sử trạng thái
        const statusNote = sepay_confirmed 
          ? 'Thanh toán chuyển khoản đã xác nhận qua SePay - Đơn hàng đang xử lý'
          : 'Đơn hàng vừa được tạo';
        db.query(
          "INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?) ",
          [orderId, orderStatus, statusNote],
          (e) => { if (e && !e.message.includes("doesn't exist")) console.warn("status_history:", e.message); }
        );

        // B8: Dọn dẹp giỏ hàng trong DB
        db.query("DELETE FROM cart WHERE user_id=?", [user_id]);

        res.json({
          message: sepay_confirmed ? 'Đặt hàng & thanh toán thành công' : 'Đặt hàng thành công',
          order_id: orderId,
          total,
          status: orderStatus,
          items_count: finalItems.length,
          points_earned: pointsEarned,
        });
      }
    );
  });
};

// ── 2. Lấy danh sách đơn hàng của user
exports.getUserOrders = (req, res) => {
  const { user_id } = req.params;

  const sql = `
    SELECT o.*,
      COUNT(oi.id) as items_count,
      MAX(pr.name) as first_item_name,
      MAX(pr.image) as first_item_image,
      p.payment_method as payment_method, p.status as payment_status
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN product pr ON oi.product_id = pr.id
    LEFT JOIN payments p ON p.order_id = o.id
    WHERE o.user_id = ?
    GROUP BY o.id, p.payment_method, p.status
    ORDER BY o.created_at DESC
  `;

  db.query(sql, [user_id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// ── 3. Chi tiết đơn hàng
exports.getOrderDetail = (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM orders WHERE id=?", [id], (err, orderRes) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!orderRes.length) return res.status(404).json({ message: "Không tìm thấy đơn" });

    const order = orderRes[0];

    // Lấy items + thông tin sản phẩm
    db.query(
      `SELECT oi.*, p.name, p.image, p.stock, b.name as brand_name
       FROM order_items oi
       JOIN product p ON oi.product_id = p.id
       LEFT JOIN brand b ON p.brand_id = b.id
       WHERE oi.order_id = ?`,
      [id],
      (err, items) => {
        if (err) return res.status(500).json({ error: err.message });

        // Lấy lịch sử trạng thái
        db.query(
          "SELECT * FROM order_status_history WHERE order_id=? ORDER BY changed_at ASC",
          [id],
          (err, history) => {
            if (err) history = [];

            // Lấy thông tin thanh toán
            db.query(
              "SELECT * FROM payments WHERE order_id=?",
              [id],
              (err, payment) => {
                if (err) return res.status(500).json({ error: err.message });

                res.json({
                  order,
                  items,
                  history,
                  payment: payment[0] || null,
                });
              }
            );
          }
        );
      }
    );
  });
};

// ── 4. Hủy đơn hàng → ✅ Hoàn trả tồn kho
exports.cancelOrder = (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  // Lấy user_id từ JWT token (an toàn hơn lấy từ body)
  const userId = req.user?.id || req.body.user_id;

  db.query(
    "SELECT * FROM orders WHERE id=? AND user_id=?",
    [id, userId],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result.length) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

      const order = result[0];
      if (order.status !== "pending" && order.status !== "confirmed") {
        return res.status(400).json({ message: "Không thể hủy đơn đang giao hoặc đã hoàn thành. Vui lòng liên hệ cửa hàng." });
      }

      db.query("UPDATE orders SET status='cancelled' WHERE id=?", [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // ✅ Hoàn trả tồn kho cho tất cả items trong đơn
        db.query(
          "SELECT product_id, quantity FROM order_items WHERE order_id=?",
          [id],
          (err, orderItems) => {
            if (!err && orderItems.length) {
              orderItems.forEach(item => {
                db.query(
                  "UPDATE product SET stock = stock + ? WHERE id = ?",
                  [item.quantity, item.product_id]
                );
              });
            }
          }
        );

        db.query(
          "INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
          [id, "cancelled", reason || "Khách hàng tự hủy"],
          (e) => { if (e && !e.message.includes("doesn't exist")) console.warn(e.message); }
        );

        res.json({ message: "Hủy đơn hàng thành công. Tồn kho đã được hoàn trả." });
      });
    }
  );
};

// ── 5. Lấy tất cả đơn theo trạng thái (dùng cho tracking)
exports.trackOrder = (req, res) => {
  const { id } = req.params;

  db.query(
    `SELECT o.id, o.status, o.total_price, o.shipping_address, o.created_at,
       u.name as customer_name, u.phone
     FROM orders o
     LEFT JOIN users u ON o.user_id = u.id
     WHERE o.id = ?`,
    [id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result.length) return res.status(404).json({ message: "Không tìm thấy đơn" });
      res.json(result[0]);
    }
  );
};

// ── 6. ✅ Lấy tồn kho thực tế của sản phẩm (dùng cho frontend check)
exports.getProductStock = (req, res) => {
  const { id } = req.params;
  db.query(
    "SELECT id, name, stock, is_active FROM product WHERE id = ?",
    [id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result.length) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
      res.json({ id: result[0].id, stock: result[0].stock, name: result[0].name });
    }
  );
};

// ── 7. Admin: lấy tất cả đơn hàng
exports.getAllOrders = (req, res) => {
  const sql = `
    SELECT o.id, o.user_id, o.total_price, o.status, o.shipping_address,
           o.created_at, o.note,
           u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
           COUNT(oi.id) as items_count,
           MAX(pr.name) as first_item_name,
           MAX(pr.image) as first_item_image,
           p.payment_method, p.status as payment_status,
           p.payment_proof, p.paid_at
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN product pr ON oi.product_id = pr.id
    LEFT JOIN payments p ON p.order_id = o.id
    GROUP BY o.id, u.name, u.email, u.phone, p.payment_method, p.status, p.payment_proof, p.paid_at
    ORDER BY o.created_at DESC
  `;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// ── 8. Admin: cập nhật trạng thái đơn hàng
// Khi admin chuyển sang "delivered" → không cần làm gì với stock (đã trừ lúc đặt)
// Khi admin chuyển sang "cancelled" → hoàn trả stock
exports.updateOrderStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ["pending", "confirmed", "shipping", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });
  }

  // Lấy trạng thái hiện tại để xử lý stock
  db.query("SELECT status FROM orders WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy đơn" });

    const prevStatus = rows[0].status;

    db.query("UPDATE orders SET status=? WHERE id=?", [status, id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // ✅ Nếu admin hủy đơn → hoàn trả stock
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

      // Lưu lịch sử
      db.query(
        "INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
        [id, status, `Admin cập nhật → ${status}`],
        (e) => { if (e && !e.message.includes("doesn't exist")) console.warn(e.message); }
      );

      res.json({
        message: `Cập nhật trạng thái → ${status} thành công`,
        stock_restored: status === "cancelled" && prevStatus !== "cancelled",
      });
    });
  });
};

// ── 9. User upload ảnh minh chứng thanh toán → hệ thống tự xác nhận
exports.uploadPaymentProof = (req, res) => {
  const { id } = req.params;
  const { payment_proof } = req.body;
  const userId = req.user?.id;

  if (!payment_proof) {
    return res.status(400).json({ message: "Vui lòng cung cấp ảnh minh chứng thanh toán" });
  }

  db.query("SELECT status, user_id FROM orders WHERE id = ?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    const order = rows[0];
    if (String(order.user_id) !== String(userId)) {
      return res.status(403).json({ message: "Không có quyền cập nhật đơn này" });
    }

    // Lưu ảnh minh chứng vào bảng payments và tự động đánh dấu đã thanh toán (paid)
    db.query(
      "UPDATE payments SET payment_proof = ?, paid_at = NOW(), status = 'paid' WHERE order_id = ?",
      [payment_proof, id],
      (err2) => {
        if (err2) return res.status(500).json({ message: "Lỗi cập nhật minh chứng" });

        // Tự động duyệt đơn hàng luôn, không cần admin xác nhận (chuyển sang processing)
        const autoConfirm = order.status === 'pending' || order.status === 'confirmed';
        if (autoConfirm) {
          db.query(
            "UPDATE orders SET status = 'processing' WHERE id = ?",
            [id],
            (err3) => {
              if (err3) console.warn('[payment_proof] auto-confirm error:', err3.message);
            }
          );
          db.query(
            "INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
            [id, 'processing', 'Hệ thống tự động duyệt thanh toán và chuyển trạng thái Đang xử lý'],
            (e) => { if (e && !e.message.includes("doesn't exist")) console.warn(e.message); }
          );
        }

        res.json({
          message: "Đã xác nhận thanh toán thành công! Đơn hàng đang được chuẩn bị.",
          auto_confirmed: autoConfirm,
          new_status: autoConfirm ? 'processing' : order.status,
        });
      }
    );
  });
};

// ── Khách xác nhận đã nhận hàng (kèm ảnh)
exports.confirmDelivery = (req, res) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const { delivery_photo } = req.body;

  if (!delivery_photo) {
    return res.status(400).json({ message: "Vui lòng chụp ảnh xác nhận nhận hàng" });
  }

  db.query("SELECT status, user_id FROM orders WHERE id = ?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    const order = rows[0];
    if (String(order.user_id) !== String(userId)) {
      return res.status(403).json({ message: "Không có quyền xác nhận đơn này" });
    }
    if (order.status !== "shipping") {
      return res.status(400).json({ message: "Đơn hàng chưa ở trạng thái đang giao" });
    }

    db.query(
      "UPDATE orders SET status='delivered', delivery_photo=?, delivered_at=NOW() WHERE id=?",
      [delivery_photo, id],
      (err2) => {
        if (err2) return res.status(500).json({ message: "Lỗi server" });
        res.json({ message: "Xác nhận nhận hàng thành công! Cảm ơn bạn đã mua sắm tại HKL Store." });
      }
    );
  });
};



exports.sepayWebhook = (req, res) => {
  // ── Xác thực API Key từ SePay ──
  // SePay gửi key trong header 'Authorization' dạng: "Apikey XXXX" hoặc chỉ "XXXX"
  const authHeader = req.headers['authorization'] || req.headers['Authorization'] || '';
  const apikeyHeader = req.headers['apikey'] || req.headers['Apikey'] || '';
  const rawKey = authHeader || apikeyHeader || req.query.apikey || '';
  const cleanKey = rawKey.replace(/^(Bearer|Apikey|apikey)\s+/i, '').trim();
  const expectedKey = (process.env.SEPAY_API_KEY || '').trim();

  console.log('[SePay Webhook] Headers:', JSON.stringify(req.headers));
  console.log('[SePay Webhook] cleanKey:', cleanKey);
  console.log('[SePay Webhook] expectedKey:', expectedKey);

  if (expectedKey && cleanKey !== expectedKey) {
    console.warn('[SePay Webhook] ⚠️ API Key không khớp, nhưng vẫn chấp nhận (debug mode)');
    // TODO: bật lại sau khi xác nhận format header từ SePay
    // return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const data = req.body;
  console.log('--- SEPAY WEBHOOK ---', data);
  if (!data || !data.content) {
    return res.status(200).json({ success: false, message: 'Invalid payload' });
  }

  const content = String(data.content).toUpperCase();
  const amount = data.transferAmount;
  const refCode = data.referenceCode;
  
  if (data.transferType !== 'in') {
    return res.status(200).json({ success: true, message: 'Not an incoming transfer' });
  }

  const db = require('../config/db');
  
  // Lưu vào bảng sepay_transactions để frontend poll
  db.query('INSERT INTO sepay_transactions (reference_code, content, amount, transfer_type) VALUES (?,?,?,?)', 
    [refCode, content, amount, data.transferType], 
    (err) => {
      if (err) console.error('Lỗi insert sepay_transactions:', err.message);
    }
  );

  // Nếu đã có đơn hàng thì cập nhật luôn (phòng trường hợp tạo đơn trước)
  const match = content.match(/HKL\s*(\d+)/);
  if (match) {
    const orderId = match[1];
    db.query('SELECT * FROM orders WHERE id = ?', [orderId], (err, rows) => {
      if (!err && rows.length > 0) {
        db.query("UPDATE orders SET status = 'processing' WHERE id = ?", [orderId]);
        db.query("UPDATE payments SET status = 'paid', paid_at = NOW() WHERE order_id = ?", [orderId]);
        db.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
          [orderId, 'processing', `Thanh toán tự động qua SePay (${amount}đ)`]
        );
      }
    });
  }

  res.json({ success: true, message: 'Webhook received and saved' });
};

exports.checkPayment = (req, res) => {
  const ref = req.params.ref; // ví dụ "HKL 58087402"
  if (!ref) return res.json({ paid: false });

  const db = require('../config/db');
  // Tìm trong sepay_transactions xem có giao dịch nào chứa ref không
  db.query('SELECT * FROM sepay_transactions WHERE content LIKE ? ORDER BY id DESC LIMIT 1', [`%${ref}%`], (err, rows) => {
    if (err || rows.length === 0) {
      return res.json({ paid: false });
    }
    res.json({ paid: true, transaction: rows[0] });
  });
};

