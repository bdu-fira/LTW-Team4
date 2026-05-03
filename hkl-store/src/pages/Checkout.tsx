import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowLeft, Package, ShieldCheck, Truck } from 'lucide-react';
import { useApp } from '../App';
import { PROVINCES, formatPrice } from '../types';
import AddressSelect from '../components/AddressSelect';

/* ── Step indicator (reusable) ── */
export function CheckoutSteps({ current }: { current: number }) {
  const steps = ['Thông tin', 'Thanh toán', 'Hoàn tất'];
  return (
    <div style={{ display: 'flex', marginBottom: 24, gap: 4 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{
            height: 4, borderRadius: 2, marginBottom: 6,
            background: i <= current ? 'var(--primary)' : 'var(--border)',
            transition: 'background 0.4s',
          }} />
          <span style={{
            fontSize: 12, fontWeight: i <= current ? 700 : 400,
            color: i <= current ? 'var(--primary)' : 'var(--text3)',
          }}>{s}</span>
        </div>
      ))}
    </div>
  );
}

export default function Checkout() {
  const { cart, cartTotal, cartCount, notify, user } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', phone: '', email: '', address: '', province: '', note: '',
  });

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const applySavedAddress = (addr: any) => {
    update('name', addr.name);
    update('phone', addr.phone);
    update('address', addr.location);
    const prov = PROVINCES.find(p => addr.location.toLowerCase().includes(p.toLowerCase()));
    if (prov) update('province', prov);
  };

  // Auto-fill default address
  React.useEffect(() => {
    if (user?.addresses?.length && !form.name && !form.phone) {
      const def = user.addresses.find(a => a.isDefault) || user.addresses[0];
      applySavedAddress(def);
    }
  }, [user]);

  const handleNext = () => {
    if (!form.name || !form.phone || !form.address || !form.province) {
      notify('Vui lòng nhập đầy đủ thông tin giao hàng!', 'error');
      return;
    }
    sessionStorage.setItem('checkout_info', JSON.stringify(form));
    navigate('/payment');
  };

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '20px 16px 40px' }}>
      <CheckoutSteps current={0} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <button onClick={() => navigate('/cart')} style={{
          background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 10,
          width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--text)', flexShrink: 0,
        }}><ArrowLeft size={17} /></button>
        <h1 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Thông tin giao hàng</h1>
      </div>

      {/* Form card */}
      <div className="card animate-slideUp" style={{ padding: '20px 16px' }}>
        
        {user?.addresses && user.addresses.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}>
              📋 Địa chỉ đã lưu — chọn để điền tự động
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: 8 }}>
              {user.addresses.map(a => (
                <div key={a.id} onClick={() => applySavedAddress(a)}
                  style={{
                    border: `1.5px solid ${a.isDefault ? 'var(--primary)' : 'var(--border)'}`,
                    padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                    background: a.isDefault ? 'var(--primary-bg)' : 'var(--card2)',
                    transition: 'all .15s', position: 'relative',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = a.isDefault ? 'var(--primary)' : 'var(--border)')}
                >
                  {a.isDefault && <span style={{ position: 'absolute', top: 6, right: 8, fontSize: 9, fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Mặc định</span>}
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 2, paddingRight: a.isDefault ? 50 : 0 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>{a.phone}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{a.location}</div>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: 'var(--border)', margin: '14px 0' }} />
          </div>
        )}

        {/* Full-width fields */}
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Họ và tên *</label>
          <input value={form.name} onChange={e => update('name', e.target.value)}
            placeholder="Nguyễn Văn A" className="input-field" />
        </div>

        {/* 2 columns on desktop, stacked on mobile */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
          gap: 14, marginBottom: 14,
        }}>
          <div>
            <label style={labelStyle}>Số điện thoại *</label>
            <input value={form.phone} onChange={e => update('phone', e.target.value)}
              placeholder="0912 345 678" className="input-field" type="tel" />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input value={form.email} onChange={e => update('email', e.target.value)}
              placeholder="email@example.com" className="input-field" type="email" />
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>
            <MapPin size={12} style={{ display: 'inline', verticalAlign: -1 }} /> Địa chỉ giao hàng *
          </label>
          <AddressSelect
            className="input-field"
            value={form.address}
            onChange={(val, prov) => {
              update('address', val);
              if (prov) update('province', prov);
            }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Ghi chú đơn hàng</label>
          <textarea value={form.note} onChange={e => update('note', e.target.value)}
            placeholder="Ghi chú (tuỳ chọn)" rows={2}
            className="input-field" style={{ resize: 'vertical' }} />
        </div>

        {/* Order summary mini */}
        <div style={{
          background: 'var(--card2)', borderRadius: 12, padding: '14px 14px',
          marginBottom: 18,
        }}>
          <div style={{
            fontSize: 13, fontWeight: 700, marginBottom: 10,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <Package size={14} /> Đơn hàng ({cartCount} sản phẩm)
          </div>

          {cart.map(item => (
            <div key={item.id} style={{
              display: 'flex', justifyContent: 'space-between', gap: 8,
              fontSize: 13, marginBottom: 6, color: 'var(--text2)',
            }}>
              <span style={{
                flex: 1, minWidth: 0, overflow: 'hidden',
                display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                wordBreak: 'break-word', lineHeight: 1.4, paddingRight: 8
              }}>
                {item.name} <span style={{ color: 'var(--text3)' }}>×{item.qty}</span>
              </span>
              <span style={{ fontWeight: 600, color: 'var(--text)', flexShrink: 0 }}>
                {formatPrice(item.price * item.qty)}
              </span>
            </div>
          ))}

          <div style={{
            borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 10,
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Tổng cộng</span>
            <span style={{ fontWeight: 900, fontSize: 18, color: 'var(--primary)' }}>
              {formatPrice(cartTotal)}
            </span>
          </div>
        </div>

        {/* Policies */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 18,
          padding: '12px 0', borderTop: '1px solid var(--border)',
        }}>
          {[
            { icon: <Truck size={14} />, text: 'Giao hàng miễn phí' },
            { icon: <ShieldCheck size={14} />, text: 'Bảo hành chính hãng' },
          ].map((p, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 12, color: 'var(--text3)',
            }}>{p.icon} {p.text}</div>
          ))}
        </div>

        {/* CTA */}
        <button onClick={handleNext} className="btn-primary" style={{
          width: '100%', padding: 14, fontSize: 15, borderRadius: 12,
        }}>
          Tiếp tục → Thanh toán
        </button>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'block', color: 'var(--text)',
};