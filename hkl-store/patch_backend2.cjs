const fs = require('fs');
const db = require('../express-api/src/config/db');

// 1. Create table sepay_transactions
db.query(`
  CREATE TABLE IF NOT EXISTS sepay_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_code VARCHAR(100),
    content VARCHAR(255),
    amount DECIMAL(15,2),
    transfer_type VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`, (err) => {
  if (err) console.error('Error creating table:', err.message);
  else console.log('Table sepay_transactions created/exists');
});

// 2. Update orderController.js
const controllerPath = '../express-api/src/controllers/orderController.js';
let ctrlCode = fs.readFileSync(controllerPath, 'utf8');

// Replace sepayWebhook
const newWebhookCode = `
exports.sepayWebhook = (req, res) => {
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
  const match = content.match(/HKL\\s*(\\d+)/);
  if (match) {
    const orderId = match[1];
    db.query('SELECT * FROM orders WHERE id = ?', [orderId], (err, rows) => {
      if (!err && rows.length > 0) {
        db.query("UPDATE orders SET status = 'processing' WHERE id = ?", [orderId]);
        db.query("UPDATE payments SET status = 'paid', paid_at = NOW() WHERE order_id = ?", [orderId]);
        db.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
          [orderId, 'processing', \`Thanh toán tự động qua SePay (\${amount}đ)\`]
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
  db.query('SELECT * FROM sepay_transactions WHERE content LIKE ? ORDER BY id DESC LIMIT 1', [\`%\${ref}%\`], (err, rows) => {
    if (err || rows.length === 0) {
      return res.json({ paid: false });
    }
    res.json({ paid: true, transaction: rows[0] });
  });
};
`;

ctrlCode = ctrlCode.replace(/exports\.sepayWebhook = \([\s\S]*?^};/m, newWebhookCode);
if (!ctrlCode.includes('exports.checkPayment')) {
  ctrlCode += `
exports.checkPayment = (req, res) => {
  const ref = req.params.ref; // ví dụ "HKL 58087402"
  if (!ref) return res.json({ paid: false });

  const db = require('../config/db');
  // Tìm trong sepay_transactions xem có giao dịch nào chứa ref không
  db.query('SELECT * FROM sepay_transactions WHERE content LIKE ? ORDER BY id DESC LIMIT 1', [\`%\${ref}%\`], (err, rows) => {
    if (err || rows.length === 0) {
      return res.json({ paid: false });
    }
    res.json({ paid: true, transaction: rows[0] });
  });
};
`;
}
fs.writeFileSync(controllerPath, ctrlCode);

// 3. Update order.route.js
const routePath = '../express-api/src/routes/order.route.js';
let routeCode = fs.readFileSync(routePath, 'utf8');
if (!routeCode.includes('checkPayment')) {
  routeCode = routeCode.replace('module.exports = router;', 'router.get(\'/check-payment/:ref\', order.checkPayment);\n\nmodule.exports = router;');
  fs.writeFileSync(routePath, routeCode);
}

console.log('Backend patched with temp checkPayment');
process.exit(0);
