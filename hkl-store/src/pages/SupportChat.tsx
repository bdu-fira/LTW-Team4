import { useEffect, useMemo, useRef, useState } from 'react';
import { chatApi } from '../components/api';
import { useApp } from '../App';
import { MessageSquare, RefreshCw, Send, User, Headphones, CheckCircle2, XCircle } from 'lucide-react';

type Conversation = {
  id: number | string;
  user_name?: string;
  user_email?: string;
  status?: 'pending' | 'active' | 'closed' | string;
  assigned_to?: string | null;
  last_message?: string;
  updated_at?: string;
};

type ChatMessage = {
  id: number | string;
  sender_role: 'user' | 'support' | 'admin';
  sender_name?: string;
  text: string;
  created_at?: string;
};

export default function SupportChat() {
  const { notify } = useApp();
  const [loadingList, setLoadingList] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<number | string | null>(null);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const typingOffTimerRef = useRef<number | null>(null);

  const activeConv = useMemo(
    () => conversations.find(c => String(c.id) === String(activeId)) || null,
    [conversations, activeId]
  );

  const fetchConversations = async () => {
    setLoadingList(true);
    const { data, error } = await chatApi.listConversations({ status: 'all' });
    setLoadingList(false);
    if (error) {
      notify(error, 'error');
      return;
    }
    const list = (data as any)?.data || data;
    if (Array.isArray(list)) {
      setConversations(list);
      if (list.length > 0 && activeId == null) setActiveId(list[0].id);
    }
  };

  const fetchMessages = async (conversationId: number | string) => {
    setLoadingMsgs(true);
    const { data, error } = await chatApi.listMessages(conversationId);
    setLoadingMsgs(false);
    if (error) {
      notify(error, 'error');
      return;
    }
    const list = (data as any)?.data || data;
    if (Array.isArray(list)) setMessages(list);
  };

  useEffect(() => {
    fetchConversations();
    const t = setInterval(fetchConversations, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeId == null) return;
    fetchMessages(activeId);
    // Poll nhanh để tin nhắn qua liền ở phía đối phương
    const t = setInterval(() => fetchMessages(activeId), 1200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    if (activeId == null) return;
    const tick = async () => {
      const { data } = await chatApi.getTyping(activeId);
      setOtherTyping(!!(data as any)?.other_is_typing);
    };
    tick();
    const t = setInterval(tick, 1200);
    return () => clearInterval(t);
  }, [activeId]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, activeId]);

  const acceptConv = async () => {
    if (activeId == null) return;
    const { error } = await chatApi.accept(activeId);
    if (error) notify(error, 'error');
    else notify('✅ Đã xác nhận hỗ trợ');
    fetchConversations();
  };

  const closeConv = async () => {
    if (activeId == null) return;
    const { error } = await chatApi.close(activeId);
    if (error) notify(error, 'error');
    else notify('✅ Đã ngừng hỗ trợ');
    fetchConversations();
  };

  const send = async () => {
    const t = text.trim();
    if (!t || activeId == null) return;
    if ((activeConv?.status || 'pending') !== 'active') {
      notify('Chưa xác nhận hỗ trợ. Hãy bấm "Xác nhận" để bắt đầu chat.', 'warning');
      return;
    }
    setText('');
    chatApi.setTyping(activeId, false);
    const optimistic: ChatMessage = {
      id: `tmp-${Date.now()}`,
      sender_role: 'support',
      text: t,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    const { error } = await chatApi.sendMessage(activeId, { text: t });
    if (error) {
      notify('Gửi thất bại: ' + error, 'error');
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
      setText(t);
    } else {
      fetchMessages(activeId);
      fetchConversations();
      setTimeout(() => fetchMessages(activeId), 250);
    }
  };

  const onTyping = (val: string) => {
    setText(val);
    if (activeId == null) return;
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      chatApi.setTyping(activeId, true);
    }, 200);
    if (typingOffTimerRef.current) window.clearTimeout(typingOffTimerRef.current);
    typingOffTimerRef.current = window.setTimeout(() => {
      chatApi.setTyping(activeId, false);
    }, 1400);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 14,
          background: 'linear-gradient(135deg,#3b82f6,#22c55e)',
          display: 'grid', placeItems: 'center', color: '#fff',
        }}>
          <MessageSquare size={20} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)' }}>Chat hỗ trợ</div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>Danh sách chat khách hàng (đồng bộ từ backend/database)</div>
        </div>
        <button onClick={fetchConversations} disabled={loadingList} style={{
          padding: '8px 12px', borderRadius: 12, border: '1px solid var(--border)',
          background: 'var(--card)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, fontWeight: 700, color: 'var(--text2)',
        }}>
          <RefreshCw size={14} style={{ animation: loadingList ? 'spin 1s linear infinite' : 'none' }} />
          Tải lại
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: 14,
        alignItems: 'stretch',
      }}>
        {/* Left list */}
        <div className="card" style={{ padding: 10, overflow: 'hidden' }}>
          <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, padding: '8px 10px' }}>
            Phiên chat đang mở ({conversations.length})
          </div>
          <div style={{ borderTop: '1px solid var(--border)', margin: '6px 0' }} />
          {loadingList ? (
            <div style={{ padding: 18, color: 'var(--text3)' }}>Đang tải...</div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: 18, color: 'var(--text3)' }}>Chưa có khách nào chat.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 6 }}>
              {conversations.map(c => {
                const active = String(c.id) === String(activeId);
                return (
                  <button
                    key={String(c.id)}
                    onClick={() => setActiveId(c.id)}
                    style={{
                      textAlign: 'left',
                      borderRadius: 14,
                      border: `1px solid ${active ? 'rgba(59,130,246,.45)' : 'var(--border)'}`,
                      background: active ? 'rgba(59,130,246,.10)' : 'var(--card)',
                      padding: '10px 12px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: 12,
                          background: 'linear-gradient(135deg,var(--primary),#f97316)',
                          color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900,
                          flexShrink: 0,
                        }}>
                          <User size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.user_name || 'Khách hàng'}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.last_message || c.user_email || `#${c.id}`}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                        <span style={{
                          fontSize: 10, fontWeight: 800,
                          padding: '2px 8px', borderRadius: 999,
                          background: (c.status || 'open') === 'closed' ? 'rgba(239,68,68,.10)' : 'rgba(34,197,94,.10)',
                          color: (c.status || 'open') === 'closed' ? '#ef4444' : '#22c55e',
                          border: `1px solid ${(c.status || 'open') === 'closed' ? 'rgba(239,68,68,.25)' : 'rgba(34,197,94,.25)'}`,
                        }}>
                          {(c.status || 'open') === 'closed' ? 'Đã đóng' : 'Đang mở'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right chat */}
        <div className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 520 }}>
          {/* header */}
          <div style={{
            padding: '12px 14px',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'linear-gradient(135deg, rgba(59,130,246,.10), rgba(34,197,94,.06))',
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 14,
              background: 'linear-gradient(135deg,#3b82f6,#22c55e)',
              display: 'grid', placeItems: 'center', color: '#fff',
            }}>
              <Headphones size={18} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeConv?.user_name || (activeId != null ? `Phiên #${activeId}` : 'Chọn phiên chat')}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                {activeConv?.user_email || '—'} · {(activeConv?.status || 'pending') === 'pending' ? '⏳ Chờ xác nhận' : (activeConv?.status === 'active' ? '🟢 Đang hỗ trợ' : '🔴 Đã dừng')}
              </div>
            </div>
            <button onClick={acceptConv} disabled={activeId == null || (activeConv?.status === 'active')} style={{
              padding: '8px 12px', borderRadius: 12, border: '1px solid rgba(34,197,94,.35)',
              background: 'rgba(34,197,94,.10)', color: '#22c55e',
              cursor: (activeId == null || activeConv?.status === 'active') ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 900,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <CheckCircle2 size={14} /> Xác nhận
            </button>
            <button onClick={closeConv} disabled={activeId == null} style={{
              padding: '8px 12px', borderRadius: 12, border: '1px solid rgba(239,68,68,.35)',
              background: 'rgba(239,68,68,.10)', color: '#ef4444',
              cursor: activeId == null ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 900,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <XCircle size={14} /> Ngừng
            </button>
          </div>

          {/* messages */}
          <div ref={listRef} style={{ padding: 14, overflow: 'auto', flex: 1, background: 'var(--bg)' }}>
            {activeId == null ? (
              <div style={{ color: 'var(--text3)', padding: 20 }}>Chọn 1 phiên chat ở bên trái.</div>
            ) : loadingMsgs ? (
              <div style={{ color: 'var(--text3)', padding: 20 }}>Đang tải tin nhắn…</div>
            ) : messages.length === 0 ? (
              <div style={{ color: 'var(--text3)', padding: 20 }}>Chưa có tin nhắn.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.map(m => {
                  const mine = m.sender_role === 'support' || m.sender_role === 'admin';
                  return (
                    <div key={String(m.id)} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: 520,
                        padding: '10px 12px',
                        borderRadius: 14,
                        border: `1px solid ${mine ? 'rgba(59,130,246,.25)' : 'var(--border)'}`,
                        background: mine ? 'rgba(59,130,246,.10)' : 'var(--card)',
                        color: 'var(--text)',
                      }}>
                        <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, fontWeight: 700 }}>
                          {mine ? 'Hỗ trợ' : (m.sender_name || 'Khách')}
                        </div>
                        <div style={{ fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{m.text}</div>
                      </div>
                    </div>
                  );
                })}
                {otherTyping && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{
                      maxWidth: 520,
                      padding: '10px 12px',
                      borderRadius: 14,
                      border: '1px solid var(--border)',
                      background: 'var(--card)',
                      color: 'var(--text)',
                    }}>
                      <TypingDots />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* input */}
          <div style={{ padding: 12, borderTop: '1px solid var(--border)', background: 'var(--card)' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                value={text}
                onChange={e => onTyping(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder={activeId == null ? 'Chọn phiên chat để trả lời…' : (activeConv?.status === 'active' ? 'Nhập tin nhắn...' : 'Chờ xác nhận để chat...')}
                disabled={activeId == null || (activeConv?.status !== 'active')}
                className="input-field"
                style={{ flex: 1, borderRadius: 12 }}
              />
              <button onClick={send} disabled={activeId == null} className="btn-primary" style={{
                padding: '0 18px', borderRadius: 12, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8,
                opacity: (activeId == null || activeConv?.status !== 'active') ? 0.6 : 1,
              }}>
                <Send size={16} /> Gửi
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', height: 16 }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: 'rgba(107,114,128,0.75)',
            display: 'inline-block',
            animation: `typingDot 1.1s ${i * 0.15}s infinite ease-in-out`,
          }}
        />
      ))}
      <style>{`
        @keyframes typingDot {
          0%, 80%, 100% { transform: translateY(0); opacity: .55; }
          40% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

