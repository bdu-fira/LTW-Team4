/**
 * ═══════════════════════════════════════════════════════
 *  SSE Manager — Server-Sent Events cho Real-time Push
 * ═══════════════════════════════════════════════════════
 *  Cho phép server push events đến browser ngay lập tức
 *  mà không cần client reload trang.
 *
 *  Events được hỗ trợ:
 *    - user_locked    : Tài khoản user bị khóa
 *    - user_unlocked  : Tài khoản user được mở khóa
 *    - review_hidden  : Bình luận bị ẩn
 *    - review_shown   : Bình luận được hiện
 *    - product_updated: Sản phẩm được cập nhật (ảnh, giá, ...)
 *    - product_hidden : Sản phẩm bị ẩn/xóa
 *    - heartbeat      : Ping định kỳ để giữ kết nối sống
 */

/** Map: clientId → { res, userId, role } */
const clients = new Map();
let clientIdCounter = 0;

/**
 * Đăng ký client SSE mới.
 * @param {import('express').Response} res
 * @param {number|string|null} userId   — user.id (null nếu chưa login)
 * @param {string}             role     — 'user' | 'admin'
 * @returns {number} clientId
 */
function registerClient(res, userId, role) {
  const clientId = ++clientIdCounter;
  clients.set(clientId, { res, userId: userId ? Number(userId) : null, role });

  // Cleanup khi connection đóng
  res.on('close', () => {
    clients.delete(clientId);
    console.log(`[SSE] Client #${clientId} disconnected (user_id=${userId}). Total: ${clients.size}`);
  });

  console.log(`[SSE] Client #${clientId} connected (user_id=${userId}, role=${role}). Total: ${clients.size}`);
  return clientId;
}

/**
 * Gửi event đến một hoặc nhiều client.
 * @param {string}   eventName
 * @param {object}   payload
 * @param {object}   [filter]  — { userId?, role? } để lọc target
 */
function broadcast(eventName, payload, filter = {}) {
  const message = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  let sent = 0;

  for (const [id, client] of clients) {
    // Lọc theo userId nếu có
    if (filter.userId !== undefined && client.userId !== filter.userId) continue;
    // Lọc theo role nếu có
    if (filter.role !== undefined && client.role !== filter.role) continue;

    try {
      client.res.write(message);
      sent++;
    } catch (e) {
      console.warn(`[SSE] Lỗi gửi đến client #${id}:`, e.message);
      clients.delete(id);
    }
  }

  if (sent > 0) {
    console.log(`[SSE] broadcast "${eventName}" → ${sent} client(s)`);
  }
}

/**
 * Gửi event đến đúng 1 user theo userId.
 */
function sendToUser(userId, eventName, payload) {
  broadcast(eventName, payload, { userId: Number(userId) });
}

/**
 * Gửi event đến tất cả client (broadcast toàn hệ thống).
 */
function sendToAll(eventName, payload) {
  broadcast(eventName, payload);
}

/**
 * Heartbeat mỗi 20s để giữ kết nối sống & để frontend
 * phát hiện khi server down (connection bị đóng).
 */
setInterval(() => {
  const now = Date.now();
  const dead = [];
  for (const [id, client] of clients) {
    try {
      client.res.write(`: heartbeat ${now}\n\n`);
    } catch {
      dead.push(id);
    }
  }
  dead.forEach(id => clients.delete(id));
}, 20000);

module.exports = { registerClient, broadcast, sendToUser, sendToAll };
