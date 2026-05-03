const db = require("../config/db");

// ───────────────────────────────────────────────────────────
// Typing indicator (in-memory, TTL-based)
// ───────────────────────────────────────────────────────────
// key: `${conversationId}:${role}` -> { isTyping: boolean, ts: number }
const typingState = new Map();
const TYPING_TTL_MS = 7000;

function setTyping(conversationId, role, isTyping) {
  const key = `${conversationId}:${role}`;
  typingState.set(key, { isTyping: !!isTyping, ts: Date.now() });
}

function getTyping(conversationId, role) {
  const key = `${conversationId}:${role}`;
  const v = typingState.get(key);
  if (!v) return false;
  if (!v.isTyping) return false;
  return Date.now() - v.ts <= TYPING_TTL_MS;
}

function isSupportOrAdmin(req) {
  const r = (req.user?.role || "").toLowerCase();
  return r === "admin" || r === "support";
}

function mustBeParticipantOrSupport(req, res, conversationRow) {
  if (isSupportOrAdmin(req)) return true;
  const userId = req.user?.id;
  if (!userId) return false;
  return Number(conversationRow.user_id) === Number(userId);
}

function canClose(req, conversationRow) {
  if (isSupportOrAdmin(req)) return true;
  const userId = req.user?.id;
  return userId && Number(conversationRow.user_id) === Number(userId);
}

// GET /api/chat/conversations/:id (participant hoặc support/admin)
exports.getConversation = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  const { id } = req.params;
  db.query("SELECT * FROM chat_conversations WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy cuộc hội thoại" });
    const conv = rows[0];
    if (!mustBeParticipantOrSupport(req, res, conv)) return res.status(403).json({ message: "Không có quyền truy cập" });
    res.json(conv);
  });
};

// GET /api/chat/conversations/me
exports.getMyConversation = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });

  // Support/admin không dùng endpoint này để tạo conversation
  if (isSupportOrAdmin(req)) {
    return res.status(400).json({ message: "Endpoint này dành cho khách hàng" });
  }

  db.query(
    "SELECT id, user_id, status, assigned_support_id, updated_at FROM chat_conversations WHERE user_id=? AND status IN ('pending','active') ORDER BY updated_at DESC LIMIT 1",
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (rows.length > 0) return res.json(rows[0]);
      return res.status(404).json({ message: "Chưa có phiên chat" });
    }
  );
};

// POST /api/chat/conversations/me/request (user)
exports.requestMyConversation = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  if (isSupportOrAdmin(req)) return res.status(400).json({ message: "Endpoint này dành cho khách hàng" });

  // Nếu đang có pending/active thì trả về luôn, không tạo mới
  db.query(
    "SELECT id, user_id, status, assigned_support_id, updated_at FROM chat_conversations WHERE user_id=? AND status IN ('pending','active') ORDER BY updated_at DESC LIMIT 1",
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      if (rows.length > 0) return res.json(rows[0]);

      db.query(
        "INSERT INTO chat_conversations (user_id, status) VALUES (?, 'pending')",
        [userId],
        (err2, result) => {
          if (err2) return res.status(500).json({ message: "Lỗi server" });
          res.status(201).json({ id: result.insertId, user_id: userId, status: "pending" });
        }
      );
    }
  );
};

// GET /api/chat/conversations (support/admin)
exports.listConversations = (req, res) => {
  if (!isSupportOrAdmin(req)) return res.status(403).json({ message: "Không có quyền truy cập" });
  const { status = "all", assigned } = req.query;

  let where = "WHERE 1=1";
  const params = [];
  if (status && status !== "all") {
    where += " AND c.status = ?";
    params.push(status);
  }
  if (assigned === "me") {
    where += " AND c.assigned_support_id = ?";
    params.push(req.user.id);
  }

  const sql = `
    SELECT c.id, c.user_id, c.status, c.assigned_support_id, c.updated_at, c.created_at,
           u.name as user_name, u.email as user_email,
           (SELECT m.text FROM chat_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message
    FROM chat_conversations c
    LEFT JOIN users u ON u.id = c.user_id
    ${where}
    ORDER BY c.updated_at DESC
    LIMIT 200
  `;
  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json(rows || []);
  });
};

// GET /api/chat/conversations/:id/messages
exports.listMessages = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  const { id } = req.params;

  db.query("SELECT * FROM chat_conversations WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy cuộc hội thoại" });
    const conv = rows[0];
    if (!mustBeParticipantOrSupport(req, res, conv)) return res.status(403).json({ message: "Không có quyền truy cập" });

    db.query(
      `SELECT m.id, m.conversation_id, m.sender_id, m.sender_role, m.text, m.created_at,
              u.name as sender_name
       FROM chat_messages m
       LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id=?
       ORDER BY m.created_at ASC
       LIMIT 500`,
      [id],
      (err2, msgs) => {
        if (err2) return res.status(500).json({ message: "Lỗi server" });
        res.json(msgs || []);
      }
    );
  });
};

// POST /api/chat/conversations/:id/messages
exports.sendMessage = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  const { id } = req.params;
  const { text } = req.body || {};
  if (!text || !String(text).trim()) return res.status(400).json({ message: "Thiếu nội dung" });

  db.query("SELECT * FROM chat_conversations WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy cuộc hội thoại" });
    const conv = rows[0];
    if (conv.status !== "active") return res.status(400).json({ message: "Chưa được hỗ trợ. Vui lòng chờ xác nhận." });
    if (!mustBeParticipantOrSupport(req, res, conv)) return res.status(403).json({ message: "Không có quyền truy cập" });

    const senderRole = isSupportOrAdmin(req) ? (req.user.role === "admin" ? "admin" : "support") : "user";
    // Khi gửi tin nhắn xong thì tắt typing cho role đó
    setTyping(id, senderRole, false);

    db.query(
      "INSERT INTO chat_messages (conversation_id, sender_id, sender_role, text) VALUES (?,?,?,?)",
      [id, userId, senderRole, String(text).trim()],
      (err2, result) => {
        if (err2) return res.status(500).json({ message: "Lỗi server" });
        db.query("UPDATE chat_conversations SET updated_at=NOW() WHERE id=?", [id]);
        res.status(201).json({ id: result.insertId, conversation_id: Number(id), sender_role: senderRole });
      }
    );
  });
};

// GET /api/chat/conversations/:id/typing
exports.getTyping = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  const { id } = req.params;

  db.query("SELECT * FROM chat_conversations WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy cuộc hội thoại" });
    const conv = rows[0];
    if (!mustBeParticipantOrSupport(req, res, conv)) return res.status(403).json({ message: "Không có quyền truy cập" });
    if (conv.status !== "active") return res.json({ other_role: "user", other_is_typing: false, ttl_ms: TYPING_TTL_MS });

    const otherRole = isSupportOrAdmin(req) ? "user" : "support";
    res.json({
      other_role: otherRole,
      other_is_typing: getTyping(id, otherRole),
      ttl_ms: TYPING_TTL_MS,
    });
  });
};

// POST /api/chat/conversations/:id/typing
exports.postTyping = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  const { id } = req.params;
  const { is_typing } = req.body || {};

  db.query("SELECT * FROM chat_conversations WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy cuộc hội thoại" });
    const conv = rows[0];
    if (!mustBeParticipantOrSupport(req, res, conv)) return res.status(403).json({ message: "Không có quyền truy cập" });
    if (conv.status !== "active") return res.json({ ok: true });

    const senderRole = isSupportOrAdmin(req) ? (req.user.role === "admin" ? "admin" : "support") : "user";
    setTyping(id, senderRole, !!is_typing);
    res.json({ ok: true });
  });
};

// PUT /api/chat/conversations/:id/assign
exports.assign = (req, res) => {
  if (!isSupportOrAdmin(req)) return res.status(403).json({ message: "Không có quyền truy cập" });
  const { id } = req.params;
  const supportId = req.user?.id;

  db.query("UPDATE chat_conversations SET assigned_support_id=?, updated_at=NOW() WHERE id=?", [supportId, id], (err) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json({ message: "Đã nhận phiên chat", assigned_support_id: supportId });
  });
};

// PUT /api/chat/conversations/:id/accept (support/admin)
exports.accept = (req, res) => {
  if (!isSupportOrAdmin(req)) return res.status(403).json({ message: "Không có quyền truy cập" });
  const { id } = req.params;
  const supportId = req.user?.id;
  db.query(
    "UPDATE chat_conversations SET assigned_support_id=?, status='active', updated_at=NOW() WHERE id=?",
    [supportId, id],
    (err) => {
      if (err) return res.status(500).json({ message: "Lỗi server" });
      res.json({ message: "✅ Đã xác nhận hỗ trợ", assigned_support_id: supportId, status: "active" });
    }
  );
};

// PUT /api/chat/conversations/:id/close
exports.close = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Chưa đăng nhập" });
  const { id } = req.params;
  db.query("SELECT * FROM chat_conversations WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    if (!rows.length) return res.status(404).json({ message: "Không tìm thấy cuộc hội thoại" });
    const conv = rows[0];
    if (!canClose(req, conv)) return res.status(403).json({ message: "Không có quyền truy cập" });
    db.query("UPDATE chat_conversations SET status='closed', updated_at=NOW() WHERE id=?", [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Lỗi server" });
      res.json({ message: "Đã ngừng hỗ trợ", status: "closed" });
    });
  });
};

