const express = require("express");
const router = express.Router();
const { verifyToken, requireRole } = require("../middlewares/auth.middleware");
const ctrl = require("../controllers/support.controller");

// Danh sách reviews để support xử lý (có product + replies)
router.get("/reviews", verifyToken, requireRole("admin", "support"), ctrl.listReviews);

// Ẩn/hiện review (support/admin)
router.put("/reviews/:id/toggle", verifyToken, requireRole("admin", "support"), ctrl.toggleReview);

// Xóa review (support/admin)
router.delete("/reviews/:id", verifyToken, requireRole("admin", "support"), ctrl.deleteReview);

module.exports = router;

