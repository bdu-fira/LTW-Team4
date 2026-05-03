import { useEffect, useMemo, useState } from 'react';
import { supportApi, reviewApi } from '../components/api';
import { useApp } from '../App';
import { MessageSquareText, RefreshCw, Star, Send, Filter, Eye, EyeOff, Trash2, MessageSquare } from 'lucide-react';

type SupportReview = {
  id: number;
  product_id: number;
  product_name?: string;
  user_id: number;
  user_name?: string;
  rating: number;
  comment?: string;
  created_at?: string;
  is_hidden?: number;
  replies?: { id: number; text: string; created_at?: string; user_name?: string; role?: string }[];
};

function fmtDate(d?: string) {
  if (!d) return '';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
}

function Pill({
  active,
  onClick,
  icon,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
  count?: number | string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 12px',
        borderRadius: 999,
        cursor: 'pointer',
        background: active ? 'linear-gradient(135deg,#2563eb,#3b82f6)' : 'var(--card)',
        color: active ? '#fff' : 'var(--text2)',
        border: `1px solid ${active ? 'rgba(37,99,235,.55)' : 'var(--border)'}`,
        fontSize: 12,
        fontWeight: 900,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        boxShadow: active ? '0 8px 20px rgba(37,99,235,.18)' : 'none',
        transition: 'all .16s ease',
      }}
    >
      {icon}
      <span>{children}</span>
      {count !== undefined && (
        <span style={{
          marginLeft: 2,
          padding: '2px 8px',
          borderRadius: 999,
          background: active ? 'rgba(255,255,255,.18)' : 'var(--card2)',
          border: active ? '1px solid rgba(255,255,255,.22)' : '1px solid var(--border)',
          fontSize: 11,
          fontWeight: 900,
          color: active ? '#fff' : 'var(--text2)',
        }}>
          {count}
        </span>
      )}
    </button>
  );
}

function ConfirmDialog({
  open,
  title,
  description,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  tone = 'danger',
  onCancel,
  onConfirm,
  busy,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'danger' | 'neutral';
  onCancel: () => void;
  onConfirm: () => void;
  busy?: boolean;
}) {
  if (!open) return null;
  const accent = tone === 'danger' ? '#ef4444' : '#2563eb';
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'grid',
        placeItems: 'center',
        padding: 12,
      }}
      onClick={onCancel}
    >
      <div
        className="card"
        style={{
          width: 'min(520px, 92vw)',
          padding: 18,
          borderRadius: 16,
          border: `1px solid ${tone === 'danger' ? 'rgba(239,68,68,.25)' : 'rgba(37,99,235,.25)'}`,
          boxShadow: '0 30px 90px rgba(0,0,0,.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 14,
            display: 'grid', placeItems: 'center',
            background: `${accent}14`,
            border: `1px solid ${accent}28`,
            color: accent,
            flexShrink: 0,
            fontWeight: 900,
            fontSize: 16,
          }}>
            {tone === 'danger' ? '!' : 'i'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 950, color: 'var(--text)', marginBottom: 6 }}>{title}</div>
            {description && <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{description}</div>}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button
            onClick={onCancel}
            disabled={busy}
            style={{
              padding: '9px 12px',
              borderRadius: 12,
              border: '1px solid var(--border)',
              background: 'var(--card2)',
              cursor: busy ? 'not-allowed' : 'pointer',
              fontWeight: 900,
              color: 'var(--text2)',
              opacity: busy ? 0.6 : 1,
            }}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            style={{
              padding: '9px 14px',
              borderRadius: 12,
              border: `1px solid ${accent}40`,
              background: `linear-gradient(135deg, ${accent}, ${tone === 'danger' ? '#f97316' : '#3b82f6'})`,
              cursor: busy ? 'not-allowed' : 'pointer',
              fontWeight: 950,
              color: '#fff',
              opacity: busy ? 0.75 : 1,
              boxShadow: `0 10px 26px ${accent}22`,
            }}
          >
            {busy ? 'Đang xử lý…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SupportReviews() {
  const { notify, user } = useApp();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'unreplied' | 'all'>('unreplied');
  const [reviews, setReviews] = useState<SupportReview[]>([]);
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState<number | null>(null);
  const [moderating, setModerating] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const canReply = user?.role === 'support' || user?.role === 'admin';

  const fetchReviews = async () => {
    setLoading(true);
    const { data, error } = await supportApi.listReviews({
      only_unreplied: tab === 'unreplied' ? '1' : '0',
      limit: '200',
    });
    setLoading(false);
    if (error) { notify(error, 'error'); return; }
    const list = (data as any)?.data || data;
    setReviews(Array.isArray(list) ? list : []);
  };

  useEffect(() => {
    fetchReviews();
    const t = setInterval(fetchReviews, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const unrepliedCount = useMemo(
    () => reviews.filter(r => (r.replies || []).length === 0).length,
    [reviews]
  );

  const submitReply = async (reviewId: number) => {
    const t = replyText.trim();
    if (!t) return;
    if (!canReply) { notify('Chỉ Support/Admin mới trả lời được', 'warning'); return; }
    setSending(reviewId);
    const { error } = await reviewApi.reply(reviewId, { text: t });
    setSending(null);
    if (error) { notify('Trả lời thất bại: ' + error, 'error'); return; }
    notify('✅ Đã trả lời (gắn mác Support)');
    setReplyingId(null);
    setReplyText('');
    fetchReviews();
  };

  const toggleHide = async (reviewId: number) => {
    setModerating(reviewId);
    const { error, data } = await supportApi.toggleReview(reviewId);
    setModerating(null);
    if (error) { notify(error, 'error'); return; }
    const isHidden = (data as any)?.is_hidden ?? null;
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, is_hidden: isHidden } : r));
    notify(isHidden ? '⚠ Đã ẩn bình luận' : '✅ Đã hiện bình luận', isHidden ? 'warning' : 'success');
  };

  const del = async (reviewId: number) => {
    setModerating(reviewId);
    const { error } = await supportApi.deleteReview(reviewId);
    setModerating(null);
    if (error) { notify(error, 'error'); return; }
    setReviews(prev => prev.filter(r => r.id !== reviewId));
    notify('🗑 Đã xóa bình luận', 'warning');
  };

  return (
    <div>
      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Xóa bình luận này?"
        description="Hành động này sẽ xóa đánh giá khỏi hệ thống và không thể khôi phục."
        confirmText="Xóa"
        cancelText="Hủy"
        tone="danger"
        busy={confirmDeleteId !== null && moderating === confirmDeleteId}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId == null) return;
          const id = confirmDeleteId;
          setConfirmDeleteId(null);
          await del(id);
        }}
      />

      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{
            width: 46, height: 46, borderRadius: 16,
            background: 'linear-gradient(135deg,#3b82f6,#22c55e)',
            display: 'grid', placeItems: 'center', color: '#fff',
            boxShadow: '0 10px 26px rgba(59,130,246,.18)',
          }}>
            <MessageSquareText size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 18, fontWeight: 950, color: 'var(--text)' }}>Trả lời bình luận</div>
              <span style={{
                fontSize: 11,
                fontWeight: 900,
                color: '#2563eb',
                background: 'rgba(37,99,235,.08)',
                border: '1px solid rgba(37,99,235,.18)',
                padding: '3px 10px',
                borderRadius: 999,
              }}>
                ✓ Gắn mác Support
              </span>
              <span style={{
                fontSize: 11,
                fontWeight: 900,
                color: 'var(--green)',
                background: 'rgba(34,197,94,.10)',
                border: '1px solid rgba(34,197,94,.18)',
                padding: '3px 10px',
                borderRadius: 999,
              }}>
                ✓ Từ Database
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>
              Duyệt, ẩn/hiện, xóa và phản hồi đánh giá sản phẩm.
            </div>
          </div>
          <button onClick={fetchReviews} disabled={loading} style={{
            padding: '9px 12px',
            borderRadius: 12,
            border: '1px solid var(--border)',
            background: 'var(--card2)',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            fontWeight: 950,
            color: 'var(--text2)',
            opacity: loading ? 0.7 : 1,
          }}>
            <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            Tải lại
          </button>
        </div>

        <div style={{
          marginTop: 12,
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          <Pill
            active={tab === 'unreplied'}
            onClick={() => setTab('unreplied')}
            icon={<Filter size={14} />}
            count={tab === 'unreplied' ? reviews.length : unrepliedCount}
          >
            Chưa trả lời
          </Pill>
          <Pill
            active={tab === 'all'}
            onClick={() => setTab('all')}
            icon={<MessageSquare size={14} />}
            count={tab === 'all' ? reviews.length : (reviews.length || 0)}
          >
            Tất cả
          </Pill>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>
              {loading ? 'Đang tải…' : `Hiển thị ${reviews.length} đánh giá`}
            </span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text3)' }}>
            <div style={{ width: 18, height: 18, border: '2px solid var(--border)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
            Đang tải đánh giá…
          </div>
        </div>
      ) : reviews.length === 0 ? (
        <div className="card" style={{ padding: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 16,
              background: 'rgba(59,130,246,.08)',
              border: '1px solid rgba(59,130,246,.18)',
              display: 'grid', placeItems: 'center',
              color: '#2563eb',
              fontWeight: 900,
            }}>
              <MessageSquareText size={18} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 950, color: 'var(--text)' }}>Không có đánh giá nào phù hợp</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Thử chuyển bộ lọc hoặc bấm “Tải lại”.</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reviews.map(r => {
            const hasReply = (r.replies || []).length > 0;
            const busy = sending === r.id;
            const isHidden = !!r.is_hidden;
            const modBusy = moderating === r.id;
            return (
              <div
                key={r.id}
                className="card"
                style={{
                  padding: 14,
                  borderRadius: 16,
                  border: `1px solid ${isHidden ? 'rgba(245,158,11,.28)' : 'var(--border)'}`,
                  boxShadow: '0 14px 40px rgba(0,0,0,.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 1, minWidth: 260 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 14,
                      background: 'linear-gradient(135deg,var(--primary),#f97316)',
                      color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900,
                      flexShrink: 0,
                    }}>
                      {(r.user_name || 'K')[0]?.toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ fontWeight: 900, fontSize: 13 }}>{r.user_name || 'Khách'}</div>
                        {r.product_name && (
                          <div style={{ fontSize: 11, color: '#2563eb', background: 'rgba(37,99,235,.08)', border: '1px solid rgba(37,99,235,.18)', padding: '2px 7px', borderRadius: 8 }}>
                            📦 {r.product_name}
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: 2 }}>
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star key={i} size={12} fill={i < (r.rating || 0) ? '#f59e0b' : 'none'} color={i < (r.rating || 0) ? '#f59e0b' : 'var(--border)'} />
                          ))}
                        </div>
                        {fmtDate(r.created_at) && (
                          <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                            {fmtDate(r.created_at)}
                          </div>
                        )}
                        <div style={{
                          marginLeft: 'auto',
                          fontSize: 10, fontWeight: 900,
                          padding: '2px 8px', borderRadius: 999,
                          background: hasReply ? 'rgba(34,197,94,.10)' : 'rgba(245,158,11,.12)',
                          color: hasReply ? '#22c55e' : '#f59e0b',
                          border: `1px solid ${hasReply ? 'rgba(34,197,94,.25)' : 'rgba(245,158,11,.25)'}`,
                        }}>
                          {hasReply ? 'Đã trả lời' : 'Chờ trả lời'}
                        </div>
                        {isHidden && (
                          <div style={{
                            fontSize: 10,
                            fontWeight: 950,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: 'rgba(245,158,11,.10)',
                            border: '1px solid rgba(245,158,11,.25)',
                            color: '#f59e0b',
                          }}>
                            Đang ẩn
                          </div>
                        )}
                      </div>
                      <div style={{ marginTop: 6, fontSize: 13, color: 'var(--text2)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                        {r.comment || '(Không có nội dung)'}
                      </div>
                    </div>
                  </div>
                  {/* moderation actions */}
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button
                      onClick={() => toggleHide(r.id)}
                      disabled={modBusy}
                      style={{
                        padding: '7px 10px',
                        borderRadius: 12,
                        border: `1px solid ${isHidden ? 'rgba(34,197,94,.28)' : 'rgba(245,158,11,.30)'}`,
                        background: isHidden ? 'rgba(34,197,94,.10)' : 'rgba(245,158,11,.10)',
                        color: isHidden ? '#22c55e' : '#f59e0b',
                        cursor: modBusy ? 'not-allowed' : 'pointer',
                        fontSize: 12,
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        opacity: modBusy ? 0.6 : 1,
                        whiteSpace: 'nowrap',
                      }}
                      title={isHidden ? 'Hiện bình luận' : 'Ẩn bình luận'}
                    >
                      {isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
                      {isHidden ? 'Hiện' : 'Ẩn'}
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(r.id)}
                      disabled={modBusy}
                      style={{
                        padding: '7px 10px',
                        borderRadius: 12,
                        border: '1px solid rgba(239,68,68,.25)',
                        background: 'rgba(239,68,68,.10)',
                        color: '#ef4444',
                        cursor: modBusy ? 'not-allowed' : 'pointer',
                        fontSize: 12,
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        opacity: modBusy ? 0.6 : 1,
                        whiteSpace: 'nowrap',
                      }}
                      title="Xóa bình luận"
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>
                </div>

                {/* existing replies */}
                {hasReply && (
                  <div style={{ marginTop: 12, paddingLeft: 50 }}>
                    <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                      Phản hồi
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {(r.replies || []).map(rep => (
                        <div key={rep.id} style={{
                          background: 'linear-gradient(180deg, rgba(59,130,246,.07), rgba(34,197,94,.04))',
                          border: '1px solid rgba(59,130,246,.20)',
                          borderRadius: 14,
                          padding: '10px 12px',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                            <div style={{ fontSize: 12, fontWeight: 900, color: '#2563eb' }}>
                              {rep.user_name || 'Hỗ trợ'} ({(rep.role || 'support').toLowerCase() === 'admin' ? 'Admin' : 'Support'})
                            </div>
                            {fmtDate(rep.created_at) && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{fmtDate(rep.created_at)}</div>}
                          </div>
                          <div style={{ marginTop: 6, fontSize: 13, color: 'var(--text2)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                            {rep.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* reply box */}
                {canReply && (
                  <div style={{ marginTop: 12, paddingLeft: 50 }}>
                    {replyingId === r.id ? (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'stretch', flexWrap: 'wrap' }}>
                        <textarea
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              submitReply(r.id);
                            }
                          }}
                          placeholder="Trả lời với mác Support..."
                          className="input-field"
                          rows={2}
                          style={{ flex: 1, borderRadius: 12, resize: 'vertical', minHeight: 44, paddingTop: 10, paddingBottom: 10 }}
                          autoFocus
                          disabled={busy || modBusy}
                        />
                        <button onClick={() => submitReply(r.id)} disabled={busy || modBusy} className="btn-primary" style={{ padding: '0 16px', borderRadius: 12, fontWeight: 900, opacity: (busy || modBusy) ? 0.7 : 1 }}>
                          <Send size={16} /> Gửi
                        </button>
                        <button onClick={() => { setReplyingId(null); setReplyText(''); }} disabled={busy || modBusy} style={{
                          padding: '10px 12px', borderRadius: 12,
                          border: '1px solid var(--border)', background: 'var(--card2)',
                          cursor: 'pointer', fontWeight: 800, color: 'var(--text2)',
                        }}>
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => { setReplyingId(r.id); setReplyText(''); }} style={{
                        padding: '8px 12px', borderRadius: 12,
                        border: '1px solid rgba(59,130,246,.25)',
                        background: 'rgba(59,130,246,.08)',
                        cursor: 'pointer', fontWeight: 900, color: '#2563eb',
                      }}>
                        Trả lời (Support)
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        textarea.input-field { line-height: 1.5; }
      `}</style>
    </div>
  );
}

