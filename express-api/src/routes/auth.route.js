const express = require("express");
const router = express.Router();
const passport = require("passport");
const authController = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

// ─── Email / Password ─────────────────────────────────────────────────────────
router.post("/register", authController.register);
router.post("/login",    authController.login);

// ─── Profile (yêu cầu đăng nhập) ─────────────────────────────────────────────
router.get("/profile", verifyToken, authController.getProfile);

// ─── Quên / Đặt lại mật khẩu ─────────────────────────────────────────────────
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password",  authController.resetPassword);

// ─── Google OAuth ─────────────────────────────────────────────────────────────
// Bước 1: Chuyển hướng sang trang đăng nhập Google
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

// Bước 2: Google callback sau khi user đồng ý
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=google_failed`,
    session: false,
  }),
  authController.oauthCallback
);

// ─── Facebook OAuth ───────────────────────────────────────────────────────────
// Bước 1: Chuyển hướng sang trang đăng nhập Facebook
router.get(
  "/facebook",
  passport.authenticate("facebook", {
    scope: ["email"],
    session: false,
  })
);

// Bước 2: Facebook callback sau khi user đồng ý
router.get(
  "/facebook/callback",
  passport.authenticate("facebook", {
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=facebook_failed`,
    session: false,
  }),
  authController.oauthCallback
);

module.exports = router;