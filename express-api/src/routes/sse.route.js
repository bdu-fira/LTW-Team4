/**
 * ═══════════════════════════════════════════════
 *  SSE Route — GET /api/events
 * ═══════════════════════════════════════════════
 *  Client kết nối vào endpoint này để nhận real-time
 *  push events từ server mà không cần reload trang.
 *
 *  Query params:
 *    ?userId=<number>   — user ID (optional)
 *    ?role=<string>     — 'user' | 'admin' (optional)
 *    ?token=<jwt>       — JWT token để xác thực (optional)
 */
const express = require('express');
const router  = express.Router();
const { registerClient, sendToUser } = require('../sse');

router.get('/', (req, res) => {
  // ── Headers cho SSE ────────────────────────────────────────
  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection',    'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Tắt buffering cho Nginx

  // Keep alive cho proxy/load balancer
  res.flushHeaders();

  const userId = req.query.userId ? Number(req.query.userId) : null;
  const role   = req.query.role   || 'user';

  // Gửi event "connected" ngay lập tức để client biết kết nối thành công
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, userId, role, ts: Date.now() })}\n\n`);

  // Đăng ký client vào SSE manager
  registerClient(res, userId, role);
});

module.exports = router;
