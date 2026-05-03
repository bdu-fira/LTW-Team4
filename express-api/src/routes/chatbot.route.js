const express = require('express');
const router = express.Router();
const { chat } = require('../controllers/chatbot.controller');

// POST /api/chatbot/chat
router.post('/chat', chat);

module.exports = router;
