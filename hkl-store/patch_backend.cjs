const fs = require('fs');

const routePath = '../express-api/src/routes/order.route.js';
let routeCode = fs.readFileSync(routePath, 'utf8');
if (!routeCode.includes('sepayWebhook')) {
  routeCode = routeCode.replace('module.exports = router;', 'router.post(\'/sepay-webhook\', order.sepayWebhook);\n\nmodule.exports = router;');
  fs.writeFileSync(routePath, routeCode);
}

const controllerPath = '../express-api/src/controllers/orderController.js';
let ctrlCode = fs.readFileSync(controllerPath, 'utf8');
if (!ctrlCode.includes('sepayWebhook')) {
  ctrlCode += `

exports.sepayWebhook = (req, res) => {
  const data = req.body;
  console.log('--- SEPAY WEBHOOK ---', data);
  if (!data || !data.content) {
    return res.status(200).json({ success: false, message: 'Invalid payload' });
  }

  const content = String(data.content).toUpperCase();
  const match = content.match(/HKL\\s*(\\d+)/);
  if (!match) {
    return res.status(200).json({ success: true, message: 'Not an order transaction' });
  }

  const orderId = match[1];

  if (data.transferType !== 'in') {
    return res.status(200).json({ success: true, message: 'Not an incoming transfer' });
  }

  const db = require('../config/db');
  db.query('SELECT * FROM orders WHERE id = ?', [orderId], (err, rows) => {
    if (err || !rows.length) return res.status(200).json({ success: true, message: 'Order not found' });
    
    db.query("UPDATE orders SET status = 'processing' WHERE id = ?", [orderId]);
    db.query("UPDATE payments SET status = 'paid', paid_at = NOW() WHERE order_id = ?", [orderId]);
    db.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?,?,?)",
      [orderId, 'processing', \`Thanh toán tự động qua SePay (\${data.transferAmount}đ)\`]
    );

    res.json({ success: true, message: 'Order updated successfully' });
  });
};
`;
  fs.writeFileSync(controllerPath, ctrlCode);
}
console.log('Backend patched successfully');
