/**
 * ═══════════════════════════════════════════════════════
 *  useRealtimeEvents — React hook cho Server-Sent Events
 * ═══════════════════════════════════════════════════════
 *  Kết nối SSE với backend để nhận push events real-time.
 *
 *  Khi backend / database tắt:
 *    → SSE connection đóng → onerror trigger
 *    → Kick NGAY tất cả (user + admin) ra khỏi trang
 *    → Dừng reconnect loop sau khi đã kick
 *    → Chỉ cho phép reconnect khi chưa có ai đăng nhập
 *      (để auto-reconnect lấy lại products khi backend lên lại)
 */

import { useEffect, useRef, useCallback } from 'react';

interface RealtimeOptions {
  userId: string | number | null;
  role: string;
  baseUrl: string;                              // URL đã resolve (http://...)
  onUserLocked:  (msg: string) => void;         // Callback khi bị khóa
  onUserUnlocked:(msg: string) => void;
  onProductUpdated: (productId: number, changes: Record<string, unknown>) => void;
  onProductReviewsUpdated: (productId: number) => void;
  onReviewHidden:(msg: string) => void;
  onBackendOffline: () => void;                 // Backend / DB mất kết nối
  onNotify:      (msg: string, type?: 'success'|'error'|'warning') => void;
}

const OFFLINE_MSG =
  '⚡ Mất kết nối với máy chủ. Bạn đã được đăng xuất để bảo vệ tài khoản. ' +
  'Vui lòng thử lại sau hoặc liên hệ HKL Store nếu vấn đề tiếp diễn.';

export function useRealtimeEvents(opts: RealtimeOptions) {
  const esRef            = useRef<EventSource | null>(null);
  const reconnectTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectDelay   = useRef(3000);   // bắt đầu 3s, tăng dần
  const manualClose      = useRef(false);  // true khi component unmount
  const mountedRef       = useRef(true);
  const kickedRef        = useRef(false);  // true sau khi đã kick (tránh gọi lại)

  const connect = useCallback(() => {
    if (!opts.baseUrl || !mountedRef.current) return;

    // Đóng kết nối cũ nếu có
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }

    // Xây URL SSE: /api/events?userId=...&role=...
    const sseBase = opts.baseUrl.replace('/api', ''); // lấy gốc
    const params = new URLSearchParams({
      ...(opts.userId ? { userId: String(opts.userId) } : {}),
      role: opts.role,
      t:    String(Date.now()),              // chống cache
    });
    const sseUrl = `${sseBase}/api/events?${params.toString()}`;

    console.info('[SSE] Kết nối →', sseUrl);
    const es = new EventSource(sseUrl);
    esRef.current = es;

    // ── Kết nối thành công ──────────────────────────────
    es.addEventListener('connected', () => {
      console.info('[SSE] ✅ Đã kết nối real-time');
      reconnectDelay.current = 3000; // reset delay
      kickedRef.current = false;     // reset kick flag khi reconnect thành công
    });

    // ── Tài khoản bị KHÓA ───────────────────────────────
    es.addEventListener('user_locked', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        opts.onUserLocked(d.message || 'Tài khoản của bạn đã bị tạm khóa.');
      } catch {}
    });

    // ── Tài khoản được MỞ KHÓA ──────────────────────────
    es.addEventListener('user_unlocked', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        opts.onUserUnlocked(d.message || 'Tài khoản của bạn đã được mở khóa.');
      } catch {}
    });

    // ── Sản phẩm được cập nhật (ảnh, giá, ...) ──────────
    es.addEventListener('product_updated', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        opts.onProductUpdated(d.productId, d.changes || {});
      } catch {}
    });

    // ── Danh sách review của sản phẩm thay đổi ──────────
    es.addEventListener('product_reviews_updated', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        opts.onProductReviewsUpdated(d.productId);
      } catch {}
    });

    // ── Review bị ẩn / hiện — thông báo cho tác giả ─────
    es.addEventListener('review_hidden', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        opts.onReviewHidden(d.message || 'Một đánh giá của bạn đã bị ẩn bởi quản trị viên.');
      } catch {}
    });

    es.addEventListener('review_shown', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        opts.onNotify(d.message || 'Đánh giá của bạn đã được hiện lại.', 'success');
      } catch {}
    });

    // ── Lỗi / mất kết nối — SSE chập chờn (ngrok hay rớt) ─────────
    es.onerror = () => {
      if (manualClose.current || !mountedRef.current) return;

      es.close();
      esRef.current = null;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);

      // Quan trọng: KHÔNG kick/logout khi SSE lỗi.
      // SSE có thể rớt vì ngrok/proxy chập chờn dù API vẫn hoạt động.
      console.warn('[SSE] ⚠️ Kết nối sse bị gián đoạn. Thử lại sau', reconnectDelay.current, 'ms...');
      reconnectTimer.current = setTimeout(() => {
        if (mountedRef.current && !manualClose.current) connect();
      }, reconnectDelay.current);
      
      // Tăng gấp đôi độ trễ cho lần thử sau
      reconnectDelay.current = Math.min(reconnectDelay.current * 1.5, 30000);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.userId, opts.role, opts.baseUrl]);

  useEffect(() => {
    mountedRef.current = true;
    manualClose.current = false;
    kickedRef.current = false;

    // Chỉ kết nối khi có baseUrl
    if (opts.baseUrl) {
      connect();
    }

    return () => {
      mountedRef.current = false;
      manualClose.current = true;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.userId, opts.role, opts.baseUrl]);
}
