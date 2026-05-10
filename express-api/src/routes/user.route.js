const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");

// GET /api/users — admin lấy toàn bộ danh sách tài khoản
router.get("/", verifyToken, isAdmin, userController.getUsers);

// PUT /api/users/profile — user tự cập nhật thông tin cá nhân
router.put("/profile", verifyToken, userController.updateProfile);

// PUT /api/users/change-password — user tự đổi mật khẩu
router.put("/change-password", verifyToken, userController.changePassword);

// PUT /api/users/:id/status — admin kích hoạt / vô hiệu hóa tài khoản
router.put("/:id/status", verifyToken, isAdmin, userController.updateStatus);

// PUT /api/users/:id/rank — admin cập nhật hạng thành viên
router.put("/:id/rank", verifyToken, isAdmin, userController.updateRank);

// DELETE /api/users/:id — admin xóa tài khoản
router.delete("/:id", verifyToken, isAdmin, userController.deleteUser);

module.exports = router;
