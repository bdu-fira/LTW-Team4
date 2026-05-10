import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Package } from 'lucide-react';
import { useApp } from '../App';

export default function TrackOrderInput() {
  const [orderId, setOrderId] = useState('');
  const navigate = useNavigate();
  const { notify } = useApp();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) {
      notify('Vui lòng nhập mã đơn hàng!', 'error');
      return;
    }
    // Remove "HKL-" prefix if user typed it, just to be safe, then navigate
    const cleanId = orderId.toUpperCase().replace(/^HKL-/, '').trim();
    navigate(`/track/${cleanId}`);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{
        background: 'var(--card)', padding: '48px 40px', borderRadius: 32,
        border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
        textAlign: 'center', maxWidth: 460, width: '100%',
      }}>
        <div style={{
          width: 80, height: 80, background: 'rgba(59, 130, 246, 0.1)', borderRadius: 24,
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px'
        }}>
          <Package size={40} color="#3b82f6" />
        </div>
        
        <h1 style={{ fontSize: 26, fontWeight: 900, marginBottom: 12 }}>Tra cứu đơn hàng</h1>
        <p style={{ color: 'var(--text2)', marginBottom: 32, lineHeight: 1.6, fontSize: 15 }}>
          Vui lòng nhập mã đơn hàng của bạn (VD: HKL-12345) để xem tiến trình giao hàng trực tiếp.
        </p>

        <form onSubmit={handleTrack} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ position: 'relative' }}>
            <Search size={20} color="var(--text3)" style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              value={orderId} 
              onChange={e => setOrderId(e.target.value)}
              type="text" 
              placeholder="Nhập mã đơn hàng..." 
              style={{
                width: '100%', padding: '16px 20px 16px 50px', borderRadius: 16,
                border: '2px solid var(--border)', background: 'var(--bg)', color: 'var(--text)',
                fontSize: 16, fontWeight: 600, outline: 'none', transition: 'border-color 0.2s'
              }}
              onFocus={e => e.target.style.borderColor = '#3b82f6'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <button type="submit" style={{
            width: '100%', padding: '16px 0', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
            color: '#fff', borderRadius: 16, fontWeight: 800, border: 'none',
            cursor: 'pointer', fontSize: 16, transition: 'transform 0.2s, box-shadow 0.2s',
            boxShadow: '0 8px 24px rgba(37,99,235,0.3)'
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(37,99,235,0.4)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.3)'; }}
          >
            Tra Cứu Ngay
          </button>
        </form>
      </div>
    </div>
  );
}
