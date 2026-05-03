import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { MessageCircle, Send, X, Headphones, Sparkles, Trash2, ChevronRight, Bot, User, Smartphone, Laptop, Tag, RefreshCcw, Truck } from 'lucide-react';
import { useApp } from '../App';
import { chatApi, chatbotApi } from './api';

/* ─── Types ─── */
type Conversation = { id: number | string };
type ChatMessage = {
  id: number | string;
  sender_role: 'user' | 'support' | 'admin';
  sender_name?: string;
  text: string;
  created_at?: string;
};

type BotMessage = {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  created_at: string;
  isError?: boolean;
};




const QUICK_REPLIES = [
  { icon: Smartphone, label: 'iPhone mới nhất' },
  { icon: Laptop, label: 'Laptop gaming tốt' },
  { icon: Headphones, label: 'Tai nghe chống ồn' },
  { icon: Tag, label: 'Ưu đãi hôm nay' },
  { icon: RefreshCcw, label: 'Chính sách đổi trả' },
  { icon: Truck, label: 'Thông tin giao hàng' },
];

/* ─── Storage helpers ─── */
const BOT_STORAGE_KEY = 'hkl_chatbot_v3';

function loadBotMessages(): BotMessage[] {
  try {
    const raw = localStorage.getItem(BOT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((m: unknown) => m && typeof (m as BotMessage).text === 'string');
  } catch {
    return [];
  }
}

function saveBotMessages(list: BotMessage[]) {
  try {
    localStorage.setItem(BOT_STORAGE_KEY, JSON.stringify(list.slice(-100)));
  } catch {
    // ignore
  }
}

/* ─── Simple markdown → text renderer ─── */
function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:rgba(0,0,0,.1);padding:1px 4px;border-radius:4px">$1</code>')
    .replace(/\n/g, '<br/>');
}

/* ══════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════ */
export default function ChatWidget() {
  const { user, notify, setLoginOpen, theme } = useApp();
  const [open, setOpen] = useState(false);
  const [conv, setConv] = useState<Conversation | null>(null);
  const [convStatus, setConvStatus] = useState<'pending' | 'active' | 'closed' | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [mode, setMode] = useState<'bot' | 'support'>('bot');
  const [botMessages, setBotMessages] = useState<BotMessage[]>(() => loadBotMessages());
  const [botTyping, setBotTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const typingOffTimerRef = useRef<number | null>(null);

  // Chat history ─ gửi kèm lên backend để AI nhớ ngữ cảnh
  const historyRef = useRef<{ role: string; content: string }[]>([]);

  const canUse = useMemo(() => true, []);

  /* ─── Rule-based fallback (khi Gemini quota 429) ─── */
  const getRuleBasedReply = useCallback((userText: string): string => {
    const t = userText.toLowerCase();

    // Chào hỏi
    if (/^(xin chào|chào|hello|hi|hey|alo|good morning|good afternoon)/.test(t)) {
      return 'Xin chào! Mình là **HKL AI** 🤖 — trợ lý của HKL Store. Mình có thể giúp bạn tư vấn sản phẩm, tra giá, và giải đáp thắc mắc. Bạn cần hỗ trợ gì?';
    }

    // iPhone
    if (t.includes('iphone')) {
      if (t.includes('17') || t.includes('mới nhất')) {
        return '📱 **iPhone mới nhất tại HKL Store:**\n\n• **iPhone 17 Pro Max 1TB** — 42.291.000đ | Chip A20 Pro, iOS 26\n• **iPhone 17 Pro 256GB** — 30.591.000đ | Chip A19 Pro\n• **iPhone 16 Pro Max 256GB** — 34.490.000đ | Chip A18 Pro\n\nBạn muốn tư vấn thêm về model nào?';
      }
      return '📱 **iPhone tại HKL Store:**\n\n• iPhone 17 Pro Max 1TB — 42.291.000đ\n• iPhone 17 Pro 256GB — 30.591.000đ\n• iPhone 16 Pro Max 256GB — 34.490.000đ\n\nBạn có ngân sách khoảng bao nhiêu để mình tư vấn phù hợp hơn?';
    }

    // Samsung
    if (t.includes('samsung')) {
      return '📱 **Samsung tại HKL Store:**\n\n• **Galaxy S26 Ultra 1TB AI** — 30.591.000đ | Snap 8 Elite 2, Camera 200MP\n• **Galaxy Z Fold8 512GB** — 38.691.000đ | Màn gập cao cấp\n• **Galaxy Tab S11 Ultra** — 25.990.000đ | Tablet\n• **Galaxy Watch 7 Pro** — 8.990.000đ\n• **Galaxy Buds 3 Pro** — 4.990.000đ';
    }

    // Laptop / gaming
    if (t.includes('laptop') || t.includes('máy tính') || t.includes('notebook')) {
      if (t.includes('gaming') || t.includes('game')) {
        return '💻 **Laptop Gaming tại HKL Store:**\n\n• **MSI Titan 18 HX AI** — 85.500.000đ | RTX 5090, đỉnh nhất\n• **Lenovo Legion 9i Gen 10** — 65.000.000đ | RTX 5080, tản nước\n• **Acer Predator Helios 18** — 55.000.000đ | RTX 5080, i9\n• **Asus ROG Zephyrus G16 2025** — 48.900.000đ | RTX 5070 Ti, OLED\n\nNgân sách của bạn khoảng bao nhiêu ạ?';
      }
      return '💻 **Laptop tại HKL Store:**\n\n• **Gaming:** Từ 48.900.000đ (ROG Zephyrus) đến 85.500.000đ (MSI Titan)\n• **Doanh nhân:** HP Spectre x360 14 — 38.900.000đ\n• **Phổ thông:** Dell XPS 16 — 52.000.000đ\n\nBạn dùng laptop để làm gì để mình tư vấn đúng hơn?';
    }

    // Tai nghe
    if (t.includes('tai nghe') || t.includes('airpods') || t.includes('earphone') || t.includes('earbud') || t.includes('âm thanh')) {
      return '🎧 **Tai nghe tại HKL Store:**\n\n• **AirPods Pro Gen 3** — 6.990.000đ | Chống ồn tốt nhất\n• **Samsung Galaxy Buds 3 Pro** — 4.990.000đ\n• **Oppo Enco X3** — 3.500.000đ\n• **Nothing Ear (3)** — 3.490.000đ | Thiết kế độc lạ\n• **Realme Buds Air 6 Pro** — 1.890.000đ | Tầm trung';
    }

    // Đồng hồ
    if (t.includes('đồng hồ') || t.includes('watch') || t.includes('apple watch')) {
      return '⌚ **Đồng hồ thông minh tại HKL Store:**\n\n• **Apple Watch Ultra 3** — 23.490.000đ | Cao cấp nhất\n• **Samsung Galaxy Watch 7 Pro** — 8.990.000đ';
    }

    // Tablet / iPad
    if (t.includes('ipad') || t.includes('tablet') || t.includes('máy tính bảng')) {
      return '📱 **Tablet tại HKL Store:**\n\n• **iPad Pro M5 13 inch OLED** — 31.990.000đ | Cao cấp nhất\n• **Samsung Galaxy Tab S11 Ultra** — 25.990.000đ\n• **Xiaomi Pad 7 Pro 12.4"** — 12.900.000đ | Tầm trung';
    }

    // Voucher / giảm giá / khuyến mãi
    if (t.includes('voucher') || t.includes('mã giảm') || t.includes('khuyến mãi') || t.includes('ưu đãi') || t.includes('giảm giá')) {
      return '🏷️ **Ưu đãi HKL Store hiện tại:**\n\n• Mã voucher: **GiamGia10** — giảm 10% cho tất cả đơn hàng\n• Thành viên VIP: ưu đãi cao hơn thành viên thường\n\nNhập mã ở bước thanh toán khi đặt hàng nhé!';
    }

    // Giao hàng / vận chuyển
    if (t.includes('giao hàng') || t.includes('ship') || t.includes('vận chuyển') || t.includes('bao lâu')) {
      return '🚚 **Chính sách giao hàng HKL Store:**\n\n• Giao toàn quốc 2-5 ngày làm việc\n• Hỗ trợ COD (tiền mặt khi nhận hàng)\n• Thanh toán chuyển khoản ngân hàng\n\nBạn cần hỗ trợ thêm gì không?';
    }

    // Đổi trả / bảo hành
    if (t.includes('đổi trả') || t.includes('trả hàng') || t.includes('hoàn tiền') || t.includes('bảo hành')) {
      return '🔄 **Chính sách đổi trả & bảo hành:**\n\n• **Đổi trả:** 30 ngày kể từ ngày mua, sản phẩm nguyên vẹn, đầy đủ phụ kiện\n• **Bảo hành:** theo hãng, thường 12-24 tháng\n\nLiên hệ nhân viên hỗ trợ để được xử lý nhanh nhất!';
    }

    // Thanh toán
    if (t.includes('thanh toán') || t.includes('cod') || t.includes('chuyển khoản') || t.includes('trả góp')) {
      return '💳 **Phương thức thanh toán HKL Store:**\n\n• 💵 **COD** — Tiền mặt khi nhận hàng\n• 🏦 **Chuyển khoản** — Qua ngân hàng\n\nSau khi đặt hàng, bạn tải ảnh minh chứng chuyển khoản lên để xác nhận nhanh hơn nhé!';
    }

    // Giá
    if (t.includes('giá') || t.includes('bao nhiêu') || t.includes('price') || t.includes('cost')) {
      return '💰 Bạn muốn hỏi giá sản phẩm nào ạ? Hãy nói tên sản phẩm cụ thể để mình báo giá chính xác nhé!\n\nVí dụ: *"Giá iPhone 17 Pro Max"*, *"Laptop gaming dưới 50 triệu"*...';
    }

    // Cảm ơn
    if (t.includes('cảm ơn') || t.includes('thanks') || t.includes('thank you')) {
      return 'Không có gì! Mình luôn sẵn sàng hỗ trợ bạn 😊 Bạn cần thêm thông tin gì không?';
    }

    // Mặc định
    return `Xin lỗi, mình chưa hiểu rõ câu hỏi của bạn 🙏\n\nBạn có thể hỏi về:\n• 📱 Điện thoại (iPhone, Samsung, Xiaomi...)\n• 💻 Laptop (gaming, văn phòng)\n• 🎧 Tai nghe, đồng hồ, tablet\n• 🏷️ Voucher giảm giá\n• 🚚 Giao hàng, đổi trả, bảo hành\n\nHoặc bấm **👤 NV** để chat với nhân viên hỗ trợ!`;
  }, []);

  /* ─── AI Reply (qua backend proxy: Groq → Gemini → rule-based) ─── */
  const getAIReply = useCallback(async (userText: string): Promise<string> => {
    try {
      const { data } = await chatbotApi.chat(userText, historyRef.current, user?.id ? Number(user.id) : null);
      if (data?.reply) {
        historyRef.current = [
          ...historyRef.current,
          { role: 'user', content: userText },
          { role: 'assistant', content: data.reply },
        ].slice(-40);
        return data.reply;
      }
    } catch {
      // backend lỗi → dùng fallback offline
    }
    return getRuleBasedReply(userText);
  }, [getRuleBasedReply, user]);


  /* ─── Send bot message ─── */
  const sendBot = useCallback(async (overrideText?: string) => {
    const t = (overrideText ?? text).trim();
    if (!t || botTyping) return;
    setText('');
    setShowQuickReplies(false);

    const userMsg: BotMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: t,
      created_at: new Date().toISOString(),
    };
    setBotMessages(prev => {
      const next = [...prev, userMsg];
      saveBotMessages(next);
      return next;
    });

    setBotTyping(true);
    const reply = await getAIReply(t);
    const botMsg: BotMessage = {
      id: `b-${Date.now()}`,
      sender: 'bot',
      text: reply,
      created_at: new Date().toISOString(),
    };
    setBotMessages(prev => {
      const next = [...prev, botMsg];
      saveBotMessages(next);
      return next;
    });
    setBotTyping(false);
  }, [text, botTyping, getAIReply]);

  /* ─── Support Mode ─── */
  const loadMyConversation = async (): Promise<Conversation | null> => {
    const { data, error } = await chatApi.getMyConversation();
    if (error || !data) return null;
    const c = (data as any)?.data || data;
    if (!c?.id) return null;
    setConvStatus((c.status || 'pending') as any);
    return { id: c.id };
  };

  const requestSupport = async (): Promise<Conversation | null> => {
    const { data, error } = await chatApi.requestMyConversation();
    if (error || !data) {
      notify(error || 'Không thể tạo yêu cầu hỗ trợ', 'error');
      return null;
    }
    const c = (data as any)?.data || data;
    setConvStatus((c.status || 'pending') as any);
    return { id: c.id };
  };

  const loadMessages = async (conversationId: number | string) => {
    const { data, error } = await chatApi.listMessages(conversationId);
    if (error) return;
    const list = (data as any)?.data || data;
    if (Array.isArray(list)) setMessages(list);
  };

  const sendSupport = async () => {
    const t = text.trim();
    if (!t || !conv) return;
    if (convStatus !== 'active') {
      notify('Chưa được hỗ trợ. Vui lòng chờ nhân viên xác nhận.', 'warning');
      return;
    }
    setText('');
    chatApi.setTyping(conv.id, false);
    const optimistic: ChatMessage = {
      id: `tmp-${Date.now()}`,
      sender_role: 'user',
      sender_name: user?.name,
      text: t,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    const { error } = await chatApi.sendMessage(conv.id, { text: t });
    if (error) {
      notify('Gửi thất bại: ' + error, 'error');
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
      setText(t);
      return;
    }
    loadMessages(conv.id);
    setTimeout(() => loadMessages(conv.id), 250);
  };

  const onTyping = (val: string) => {
    setText(val);
    if (mode === 'bot') return;
    if (!conv) return;
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => { chatApi.setTyping(conv.id, true); }, 200);
    if (typingOffTimerRef.current) window.clearTimeout(typingOffTimerRef.current);
    typingOffTimerRef.current = window.setTimeout(() => { chatApi.setTyping(conv.id, false); }, 1400);
  };

  /* ─── Effects ─── */
  useEffect(() => {
    if (!open) return;
    if (mode === 'support') {
      if (!user) {
        notify('Vui lòng đăng nhập để chat với nhân viên hỗ trợ', 'warning');
        setLoginOpen(true);
        setMode('bot');
        return;
      }
      setLoading(true);
      loadMyConversation().then(c => {
        if (!c) { setConv(null); setConvStatus(null); setLoading(false); return; }
        setConv(c);
        loadMessages(c.id).finally(() => setLoading(false));
      });
      return;
    }
    setLoading(false);
    if (botMessages.length === 0) {
      const seed: BotMessage[] = [{
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: 'Xin chào! Mình là **HKL AI** 🤖 — trợ lý thông minh của HKL Store.\n\nMình có thể giúp bạn tư vấn sản phẩm, kiểm tra giá, chính sách mua hàng và nhiều hơn nữa. Bạn cần hỗ trợ gì?',
        created_at: new Date().toISOString(),
      }];
      setBotMessages(seed);
      saveBotMessages(seed);
      setShowQuickReplies(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode]);

  useEffect(() => {
    if (open) return;
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    if (typingOffTimerRef.current) window.clearTimeout(typingOffTimerRef.current);
    if (conv) chatApi.setTyping(conv.id, false).catch(() => { });
    setOtherTyping(false);
    setBotTyping(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (user) return;
    setMode('bot');
    setLoading(false);
    setOtherTyping(false);
    setText('');
    setMessages([]);
    setConv(null);
  }, [user]);

  useEffect(() => {
    if (!open || !conv || mode !== 'support') return;
    const t = setInterval(() => { if (convStatus === 'active') loadMessages(conv.id); }, 1200);
    return () => clearInterval(t);
  }, [open, conv, convStatus, mode]);

  useEffect(() => {
    if (!open || !conv || mode !== 'support') return;
    const tick = async () => {
      if (convStatus !== 'active') { setOtherTyping(false); return; }
      const { data } = await chatApi.getTyping(conv.id);
      setOtherTyping(!!(data as any)?.other_is_typing);
    };
    tick();
    const t = setInterval(tick, 1200);
    return () => clearInterval(t);
  }, [open, conv, convStatus, mode]);

  useEffect(() => {
    if (!open || !conv || mode !== 'support' || convStatus !== 'pending') return;
    const tick = async () => {
      const { data } = await chatApi.getConversation(conv.id);
      const st = (data as any)?.status;
      if (st) setConvStatus(st);
    };
    tick();
    const t = setInterval(tick, 1200);
    return () => clearInterval(t);
  }, [open, conv, convStatus, mode]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, botMessages.length, open, mode, botTyping]);

  const clearBotChat = () => {
    historyRef.current = [];
    const cleared: BotMessage[] = [{
      id: `bot-${Date.now()}`,
      sender: 'bot',
      text: 'Đã xóa lịch sử hội thoại. Mình sẵn sàng hỗ trợ bạn! 😊',
      created_at: new Date().toISOString(),
    }];
    setBotMessages(cleared);
    saveBotMessages(cleared);
    setShowQuickReplies(true);
  };

  if (!canUse) return null;

  return (
    <>
      {/* ── Floating Button ── */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          position: 'fixed',
          right: 20,
          bottom: 20,
          zIndex: 1200,
          width: 58,
          height: 58,
          borderRadius: 20,
          border: 'none',
          background: open
            ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
            : 'linear-gradient(135deg,#3b82f6,#22c55e)',
          color: '#fff',
          cursor: 'pointer',
          boxShadow: open
            ? '0 8px 32px rgba(99,102,241,.5)'
            : '0 8px 32px rgba(59,130,246,.45)',
          display: 'grid',
          placeItems: 'center',
          transition: 'all .25s cubic-bezier(.34,1.56,.64,1)',
          transform: open ? 'scale(0.95) rotate(10deg)' : 'scale(1) rotate(0deg)',
        }}
        title="Chat hỗ trợ"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* ── Panel ── */}
      {open && (
        <div style={{
          position: 'fixed',
          right: 20,
          bottom: 90,
          zIndex: 1201,
          width: 380,
          maxWidth: 'calc(100vw - 40px)',
          height: 530,
          maxHeight: 'calc(100vh - 120px)',
          background: 'var(--card)', // Will be overridden by CSS if we want, but let's keep it clean
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          border: '1px solid rgba(150,150,150,0.2)',
          borderRadius: 22,
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,.15), 0 4px 12px rgba(0,0,0,.08)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'chatSlideIn .25s cubic-bezier(.34,1.56,.64,1)',
        }}>
          <style>{`
            @keyframes chatSlideIn {
              from { opacity: 0; transform: translateY(20px) scale(0.95); }
              to   { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes typingDot {
              0%, 80%, 100% { transform: translateY(0); opacity: .5; }
              40% { transform: translateY(-5px); opacity: 1; }
            }
            @keyframes shimmer {
              0%   { background-position: -200% 0; }
              100% { background-position:  200% 0; }
            }
            .chat-quick-btn:hover {
              background: rgba(59,130,246,.15) !important;
              border-color: rgba(59,130,246,.4) !important;
              transform: translateY(-1px);
            }
          `}</style>

          {/* Header */}
          <div style={{
            padding: '13px 14px',
            borderBottom: '1px solid rgba(150,150,150,0.1)',
            background: mode === 'bot'
              ? 'linear-gradient(135deg, rgba(59,130,246,.15), rgba(139,92,246,.1))'
              : 'linear-gradient(135deg, rgba(34,197,94,.15), rgba(59,130,246,.1))',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexShrink: 0,
          }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 13,
              background: mode === 'bot'
                ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
                : 'linear-gradient(135deg,#22c55e,#3b82f6)',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(99,102,241,.35)',
            }}>
              {mode === 'bot' ? <Sparkles size={17} /> : <Headphones size={17} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--text)' }}>
                {mode === 'bot' ? 'HKL AI' : 'Nhân viên hỗ trợ'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }}>
                {mode === 'bot' ? (
                  <>
                    <span style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: '#22c55e',
                      display: 'inline-block',
                      boxShadow: '0 0 0 2px rgba(34,197,94,.3)',
                    }} />
                    Powered by Gemini AI · Luôn sẵn sàng
                  </>
                ) : loading ? 'Đang kết nối...'
                  : convStatus === 'pending' ? '⏳ Chờ nhân viên xác nhận...'
                    : convStatus === 'active' ? '🟢 Đang hỗ trợ'
                      : 'Chưa bắt đầu'}
              </div>
            </div>

            {/* Mode toggle */}
            <div style={{ display: 'flex', gap: 4 }}>
              {(['bot', 'support'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    padding: '5px 9px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: mode === m
                      ? (m === 'bot' ? 'rgba(99,102,241,.18)' : 'rgba(34,197,94,.18)')
                      : 'transparent',
                    color: mode === m ? 'var(--text)' : 'var(--text2)',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: 11,
                    transition: 'all .15s',
                  }}
                >
                  {m === 'bot' ? <span style={{display: 'flex', alignItems: 'center', gap: 4}}><Bot size={13} /> AI</span> : <span style={{display: 'flex', alignItems: 'center', gap: 4}}><User size={13} /> NV</span>}
                </button>
              ))}
            </div>

            <button onClick={() => setOpen(false)} style={{
              width: 32, height: 32, borderRadius: 11,
              border: '1px solid var(--border)',
              background: 'transparent',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--text2)',
              flexShrink: 0,
            }}>
              <X size={15} />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} style={{
            flex: 1,
            overflow: 'auto',
            padding: '16px 14px',
            background: 'transparent',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}>
            {mode === 'bot' ? (
              <>
                {botMessages.map(m => {
                  const mine = m.sender === 'user';
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
                      {!mine && (
                        <div style={{
                          width: 28, height: 28, borderRadius: 10, flexShrink: 0,
                          background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                          display: 'grid', placeItems: 'center', color: '#fff',
                        }}>
                          <Sparkles size={13} />
                        </div>
                      )}
                      <div style={{
                        maxWidth: 268,
                        padding: '9px 12px',
                        borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: mine
                          ? 'linear-gradient(135deg,rgba(59,130,246,.85),rgba(99,102,241,.85))'
                          : 'var(--card)',
                        color: mine ? '#fff' : 'var(--text)',
                        border: mine ? 'none' : '1px solid var(--border)',
                        boxShadow: mine ? '0 4px 12px rgba(59,130,246,.25)' : '0 2px 8px rgba(0,0,0,.06)',
                      }}>
                        <div
                          style={{ fontSize: 12.5, lineHeight: 1.55 }}
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(m.text) }}
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Bot typing */}
                {botTyping && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 10, flexShrink: 0,
                      background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                      display: 'grid', placeItems: 'center', color: '#fff',
                    }}>
                      <Sparkles size={13} />
                    </div>
                    <div style={{
                      padding: '10px 14px',
                      borderRadius: '18px 18px 18px 4px',
                      background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(10px)',
                    }}>
                      <TypingDots />
                    </div>
                  </div>
                )}

                {/* Quick Replies */}
                {showQuickReplies && !botTyping && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, paddingLeft: 36 }}>
                      Câu hỏi thường gặp:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingLeft: 36 }}>
                      {QUICK_REPLIES.map(qr => (
                        <button
                          key={qr.label}
                          className="chat-quick-btn"
                          onClick={() => sendBot(qr.label)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 20,
                            border: '1px solid var(--border)',
                            background: 'var(--card)',
                            color: 'var(--text2)',
                            fontSize: 11.5,
                            cursor: 'pointer',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            transition: 'all .15s',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center' }}><qr.icon size={12} /></span>
                          {qr.label}
                          <ChevronRight size={11} style={{ opacity: .6 }} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : loading ? (
              <div style={{ color: 'var(--text3)', fontSize: 13, padding: 10 }}>Đang tải…</div>
            ) : !conv ? (
              <div style={{ color: 'var(--text3)', fontSize: 13, padding: '8px 4px' }}>
                Nhấn nút bên dưới để bắt đầu yêu cầu hỗ trợ từ nhân viên.
                <div style={{ marginTop: 14 }}>
                  <button
                    onClick={async () => {
                      if (!user) {
                        notify('Vui lòng đăng nhập để chat với nhân viên hỗ trợ', 'warning');
                        setLoginOpen(true);
                        return;
                      }
                      const c = await requestSupport();
                      if (!c) return;
                      setConv(c);
                      setMessages([]);
                      setOtherTyping(false);
                    }}
                    className="btn-primary"
                    style={{ padding: '10px 16px', borderRadius: 13, fontWeight: 900, width: '100%' }}
                  >
                    Chat với nhân viên hỗ trợ
                  </button>
                </div>
              </div>
            ) : convStatus === 'pending' ? (
              <div style={{ color: 'var(--text3)', fontSize: 13, padding: '8px 4px' }}>
                ⏳ Yêu cầu đã gửi. Vui lòng chờ nhân viên xác nhận.
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button onClick={() => setMode('bot')} style={{
                    padding: '9px 12px', borderRadius: 12,
                    border: '1px solid rgba(99,102,241,.3)',
                    background: 'rgba(99,102,241,.1)',
                    color: 'var(--text)', fontWeight: 800, cursor: 'pointer', width: '100%',
                  }}>
                    🤖 Chat với AI trong lúc chờ
                  </button>
                  <button onClick={async () => {
                    if (!conv) return;
                    await chatApi.close(conv.id);
                    setConvStatus('closed');
                    notify('Đã ngừng hỗ trợ', 'warning');
                  }} style={{
                    padding: '9px 12px', borderRadius: 12,
                    border: '1px solid rgba(239,68,68,.25)',
                    background: 'rgba(239,68,68,.08)',
                    color: '#ef4444', fontWeight: 800, cursor: 'pointer',
                  }}>
                    Ngừng hỗ trợ
                  </button>
                </div>
              </div>
            ) : convStatus === 'closed' ? (
              <div style={{ color: 'var(--text3)', fontSize: 13, padding: '8px 4px' }}>
                Phiên hỗ trợ đã kết thúc. Bạn có thể tạo yêu cầu mới nếu cần.
                <div style={{ marginTop: 14 }}>
                  <button onClick={async () => {
                    const c = await requestSupport();
                    if (!c) return;
                    setConv(c);
                    setMessages([]);
                  }} className="btn-primary" style={{ padding: '10px 16px', borderRadius: 13, fontWeight: 900, width: '100%' }}>
                    Tạo yêu cầu hỗ trợ mới
                  </button>
                </div>
              </div>
            ) : (
              <>
                {messages.map(m => {
                  const mine = m.sender_role === 'user';
                  return (
                    <div key={String(m.id)} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: 268,
                        padding: '9px 12px',
                        borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: mine
                          ? 'linear-gradient(135deg,rgba(59,130,246,.85),rgba(99,102,241,.85))'
                          : 'var(--card)',
                        color: mine ? '#fff' : 'var(--text)',
                        border: mine ? 'none' : '1px solid var(--border)',
                        boxShadow: mine ? '0 4px 12px rgba(59,130,246,.25)' : '0 2px 8px rgba(0,0,0,.06)',
                      }}>
                        {!mine && (
                          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', marginBottom: 3 }}>
                            {m.sender_name || 'Nhân viên'}
                          </div>
                        )}
                        <div style={{ fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{m.text}</div>
                      </div>
                    </div>
                  );
                })}
                {otherTyping && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{
                      padding: '10px 14px', borderRadius: '16px 16px 16px 4px',
                      background: 'var(--card)', border: '1px solid var(--border)',
                    }}>
                      <TypingDots />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Input */}
          <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(150,150,150,0.1)', background: 'transparent', flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={text}
                onChange={e => onTyping(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    mode === 'bot' ? sendBot() : sendSupport();
                  }
                }}
                placeholder={
                  mode === 'bot'
                    ? 'Hỏi HKL AI bất cứ điều gì...'
                    : convStatus === 'active' ? 'Nhập tin nhắn...' : 'Chờ xác nhận để chat...'
                }
                className="input-field"
                style={{ flex: 1, borderRadius: 13, fontSize: 13 }}
                disabled={mode === 'support' ? (!conv || convStatus !== 'active') : botTyping}
              />
              <button
                onClick={() => mode === 'bot' ? sendBot() : sendSupport()}
                className="btn-primary"
                disabled={mode === 'bot' ? (!text.trim() || botTyping) : (!conv || convStatus !== 'active' || !text.trim())}
                style={{
                  padding: '0 15px',
                  borderRadius: 13,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  opacity: (mode === 'bot' ? (!text.trim() || botTyping) : (!conv || convStatus !== 'active' || !text.trim())) ? 0.55 : 1,
                  cursor: (mode === 'bot' ? (!text.trim() || botTyping) : (!conv || convStatus !== 'active' || !text.trim())) ? 'not-allowed' : 'pointer',
                  transition: 'opacity .15s',
                }}
              >
                <Send size={15} />
              </button>
            </div>

            {/* Footer actions */}
            {mode === 'bot' ? (
              <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10.5, color: 'var(--text3)' }}>

                </span>
                <button
                  onClick={clearBotChat}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    padding: '4px 8px', borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'transparent',
                    color: 'var(--text3)',
                    fontSize: 11, cursor: 'pointer',
                  }}
                >
                  <Trash2 size={11} /> Xóa chat
                </button>
              </div>
            ) : conv && convStatus === 'active' && (
              <div style={{ marginTop: 8 }}>
                <button
                  onClick={async () => {
                    await chatApi.close(conv.id);
                    setConvStatus('closed');
                    notify('Đã ngừng hỗ trợ', 'warning');
                  }}
                  style={{
                    padding: '7px 10px', borderRadius: 11, width: '100%',
                    border: '1px solid rgba(239,68,68,.25)',
                    background: 'rgba(239,68,68,.06)',
                    color: '#ef4444', fontWeight: 800, cursor: 'pointer', fontSize: 12,
                  }}
                >
                  Ngừng hỗ trợ
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Typing Indicator ─── */
function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center', height: 16 }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          style={{
            width: 7, height: 7,
            borderRadius: 999,
            background: 'rgba(99,102,241,0.7)',
            display: 'inline-block',
            animation: `typingDot 1.1s ${i * 0.18}s infinite ease-in-out`,
          }}
        />
      ))}
    </div>
  );
}
