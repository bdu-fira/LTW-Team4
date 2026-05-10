const express = require("express");
const router = express.Router();
const order = require("../controllers/orderController");
const { verifyToken } = require("../middlewares/auth.middleware");

// POST /api/orders        — Tạo đơn từ giỏ hàng (checkout)
router.post("/", verifyToken, order.createOrder);

// ── SePay webhook & check (PHẢI đặt TRƯỚC /:id) ──
router.post('/sepay-webhook', order.sepayWebhook);
router.get('/check-payment/:ref', order.checkPayment);

// GET /api/orders/all     — Admin: lấy tất cả đơn
router.get("/all", verifyToken, order.getAllOrders);

// GET /api/orders/user/:user_id — Lấy đơn của user
router.get("/user/:user_id", verifyToken, order.getUserOrders);

// GET /api/orders/:id     — Chi tiết đơn hàng (wildcard — phải đặt SAU các route cụ thể)
router.get("/:id", order.getOrderDetail);

// GET /api/orders/:id/track — Tracking đơn (public)
router.get("/:id/track", order.trackOrder);

// PUT /api/orders/:id/status — Admin: đổi trạng thái
router.put("/:id/status", verifyToken, order.updateOrderStatus);

// PUT /api/orders/:id/cancel — User tự hủy đơn
router.put("/:id/cancel", verifyToken, order.cancelOrder);

// PUT /api/orders/:id/confirm-delivery — Khách xác nhận nhận hàng + upload ảnh
router.put("/:id/confirm-delivery", verifyToken, order.confirmDelivery);

// PUT /api/orders/:id/payment-proof — User upload ảnh minh chứng thanh toán
router.put("/:id/payment-proof", verifyToken, order.uploadPaymentProof);

module.exports = router;
