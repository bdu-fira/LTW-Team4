import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, ShieldCheck, Truck, Tag, ShoppingCart } from 'lucide-react';
import { useApp } from '../App';
import { formatPrice } from '../types';

export default function Cart() {
  const { cart, removeFromCart, updateCartQty, cartTotal, cartCount, user, setLoginOpen } = useApp();
  const navigate = useNavigate();

  /* ── Empty state ── */
  if (cart.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 16px' }}>
        <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingCart size={40} color="var(--primary)" />
          </div>
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Giỏ hàng trống</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>
          Hãy thêm sản phẩm yêu thích vào giỏ hàng
        </div>
        <button onClick={() => navigate('/category')} className="btn-primary" style={{ padding: '12px 28px' }}>
          <ShoppingBag size={16} /> Tiếp tục mua sắm
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '20px 16px 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <button onClick={() => navigate(-1)} style={{
          background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 10,
          width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--text)', flexShrink: 0,
        }}><ArrowLeft size={18} /></button>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
          Giỏ hàng <span style={{ color: 'var(--text2)', fontWeight: 500, fontSize: 15 }}>({cartCount} sản phẩm)</span>
        </h1>
      </div>

      {/* 
        Main layout: 
        - Desktop: 2 columns (items | summary)
        - Mobile: stacked (items then summary)
      */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>

        {/* ═══ Cart Items ═══ */}
        <div style={{ flex: '1 1 500px', minWidth: 0 }}>
          {cart.map((item, i) => (
            <div key={item.id} className="card" style={{
              padding: 14, marginBottom: 10,
              animation: `slideUp 0.4s ease ${i * 0.05}s both`,
            }}>
              {/* Top row: image + name + delete */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                {/* Product image */}
                <div onClick={() => navigate(`/product/${item.id}`)} style={{
                  width: 72, height: 72, flexShrink: 0, borderRadius: 12,
                  background: 'var(--card2)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', overflow: 'hidden',
                }}>
                  <img src={item.image} alt={item.name}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 6 }}
                    onError={e => {
                      (e.target as HTMLImageElement).src =
                        'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect fill="%23f4f4f5" width="80" height="80" rx="8"/><text x="40" y="44" text-anchor="middle" fill="%23a1a1aa" font-size="10">No img</text></svg>';
                    }}
                  />
                </div>

                {/* Name + price */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="line-clamp-2"
                    onClick={() => navigate(`/product/${item.id}`)}
                    style={{
                      fontSize: 14, fontWeight: 600, lineHeight: 1.4,
                      cursor: 'pointer', marginBottom: 4,
                    }}>
                    {item.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: 15 }}>
                      {formatPrice(item.price)}
                    </span>
                    {item.oldPrice && (
                      <span style={{
                        textDecoration: 'line-through', fontSize: 12,
                        color: 'var(--text3)',
                      }}>
                        {formatPrice(item.oldPrice)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Delete button */}
                <button onClick={() => removeFromCart(item.id)}
                  title="Xóa sản phẩm"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text3)', padding: 4, flexShrink: 0,
                    borderRadius: 8, transition: 'color 0.15s', alignSelf: 'flex-start',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text3)')}>
                  <Trash2 size={17} />
                </button>
              </div>

              {/* Bottom row: quantity + subtotal */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                paddingTop: 10, borderTop: '1px solid var(--border)',
              }}>
                {/* Quantity control */}
                <div style={{
                  display: 'inline-flex', alignItems: 'center',
                  border: '1.5px solid var(--border)', borderRadius: 10, overflow: 'hidden',
                }}>
                  <button onClick={() => updateCartQty(item.id, item.qty - 1)} style={{
                    width: 34, height: 34, background: 'var(--card2)', border: 'none',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--text)', fontSize: 16,
                  }}><Minus size={14} /></button>
                  <span style={{
                    width: 38, textAlign: 'center', fontSize: 14, fontWeight: 700,
                    userSelect: 'none',
                  }}>{item.qty}</span>
                  <button onClick={() => updateCartQty(item.id, item.qty + 1)} style={{
                    width: 34, height: 34, background: 'var(--card2)', border: 'none',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--text)', fontSize: 16,
                  }}><Plus size={14} /></button>
                </div>

                {/* Subtotal */}
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Thành tiền</div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--primary)' }}>
                    {formatPrice(item.price * item.qty)}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Continue shopping - mobile visible */}
          <button onClick={() => navigate('/category')} style={{
            width: '100%', padding: 12, background: 'none',
            border: '1.5px solid var(--border)', borderRadius: 12, cursor: 'pointer',
            fontSize: 13, fontWeight: 500, color: 'var(--text2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            transition: 'all 0.2s', marginTop: 4,
          }}>
            <ArrowLeft size={14} /> Tiếp tục mua sắm
          </button>
        </div>

        {/* ═══ Order Summary ═══ */}
        <div style={{
          flex: '0 0 340px',
          minWidth: 280,
          width: '100%',
          maxWidth: '100%',
          position: 'sticky',
          top: 100,
          /* On small screens this won't be sticky since flex-wrap stacks it */
        }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, margin: '0 0 16px' }}>
              Tóm tắt đơn hàng
            </h3>

            {/* Item lines */}
            <div style={{ marginBottom: 12 }}>
              {cart.map(item => (
                <div key={item.id} style={{
                  display: 'flex', justifyContent: 'space-between', gap: 8,
                  fontSize: 13, marginBottom: 6, color: 'var(--text2)',
                }}>
                  <span className="line-clamp-1" style={{ flex: 1 }}>
                    {item.name} <span style={{ color: 'var(--text3)' }}>×{item.qty}</span>
                  </span>
                  <span style={{ fontWeight: 600, color: 'var(--text)', flexShrink: 0 }}>
                    {formatPrice(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: 'var(--text2)' }}>Tạm tính</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(cartTotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: 'var(--text2)' }}>Phí vận chuyển</span>
                <span style={{ fontWeight: 600, color: 'var(--green)' }}>Miễn phí</span>
              </div>
            </div>

            <div style={{
              borderTop: '2px solid var(--border)', paddingTop: 14, marginTop: 8,
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            }}>
              <span style={{ fontWeight: 700, fontSize: 15 }}>Tổng cộng</span>
              <span style={{ fontWeight: 900, fontSize: 22, color: 'var(--primary)' }}>
                {formatPrice(cartTotal)}
              </span>
            </div>

            {/* CTA */}
            <button onClick={() => {
              if (!user) { setLoginOpen(true); return; }
              navigate('/checkout');
            }} className="btn-primary" style={{
              width: '100%', padding: 15, fontSize: 15, borderRadius: 14, marginTop: 18,
            }}>
              Tiến hành thanh toán
            </button>

            {/* Trust badges */}
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 16,
              paddingTop: 14, borderTop: '1px solid var(--border)',
            }}>
              {[
                { icon: <Truck size={13} />, text: 'Giao hàng miễn phí' },
                { icon: <ShieldCheck size={13} />, text: 'Bảo hành chính hãng' },
                { icon: <Tag size={13} />, text: 'Giá tốt nhất' },
              ].map((b, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap',
                }}>
                  {b.icon} {b.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 
        Responsive CSS — using a <style> tag for media queries 
        that can't be done with inline styles 
      */}
      <style>{`
        @media (max-width: 860px) {
          /* Stack layout on tablet/mobile */
          .cart-layout { flex-direction: column !important; }
        }
      `}</style>
    </div>
  );
}