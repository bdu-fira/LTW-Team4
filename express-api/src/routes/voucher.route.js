const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/auth.middleware");
const vc = require("../controllers/voucherController");

// Public: lấy ds voucher hiện hành
router.get("/",          vc.getPublicVouchers);

// Public: validate mã giảm giá khi checkout (không cần đăng nhập)
router.post("/validate", vc.validateVoucher);

// Public: lấy reward catalog (trang đổi điểm, không cần đăng nhập để xem)
router.get("/rewards",   vc.getRewardCatalog);

// Cần đăng nhập: đổi điểm lấy phần thưởng
router.post("/redeem",   verifyToken, vc.redeemReward);

module.exports = router;
