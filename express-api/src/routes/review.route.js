const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/auth.middleware");
const ctrl = require("../controllers/review.controller");

// GET /api/reviews/product/:productId — lấy tất cả review của 1 sản phẩm
router.get("/product/:productId", ctrl.getByProduct);

// POST /api/reviews — tạo review mới (cần đăng nhập)
router.post("/", verifyToken, ctrl.create);

// DELETE /api/reviews/:id — xóa review (admin hoặc chủ review)
router.delete("/:id", verifyToken, ctrl.remove);

// POST /api/reviews/:id/replies — support/admin trả lời bình luận
router.post("/:id/replies", verifyToken, ctrl.reply);

// GET /api/reviews — tất cả reviews (admin)
router.get("/", ctrl.getAll);

module.exports = router;
