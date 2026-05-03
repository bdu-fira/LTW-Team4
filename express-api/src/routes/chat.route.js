const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/auth.middleware");
const ctrl = require("../controllers/chat.controller");

// Khách hàng: lấy (hoặc tạo) conversation của chính mình
router.get("/conversations/me", verifyToken, ctrl.getMyConversation);
router.post("/conversations/me/request", verifyToken, ctrl.requestMyConversation);

// Support/Admin: danh sách cuộc hội thoại
router.get("/conversations", verifyToken, ctrl.listConversations);

// Conversation detail (participant hoặc support/admin)
router.get("/conversations/:id", verifyToken, ctrl.getConversation);

// Messages (participant hoặc support/admin)
router.get("/conversations/:id/messages", verifyToken, ctrl.listMessages);
router.post("/conversations/:id/messages", verifyToken, ctrl.sendMessage);

// Typing indicator (participant hoặc support/admin)
router.get("/conversations/:id/typing", verifyToken, ctrl.getTyping);
router.post("/conversations/:id/typing", verifyToken, ctrl.postTyping);

// Support/Admin actions
router.put("/conversations/:id/assign", verifyToken, ctrl.assign);
router.put("/conversations/:id/accept", verifyToken, ctrl.accept);
router.put("/conversations/:id/close", verifyToken, ctrl.close);

module.exports = router;

