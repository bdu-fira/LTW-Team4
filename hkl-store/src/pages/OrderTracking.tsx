import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Truck, CheckCircle, Clock, MapPin, ChevronLeft, Phone, AlertCircle, Navigation } from 'lucide-react';
import { orderApi } from '../components/api';

export default function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Mô phỏng tiến trình giao hàng (0-100%)
  const [progress, setProgress] = useState(0);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Config theo từng trạng thái
  const getProgressConfig = (status: string, pct: number) => {
    switch (status) {
      case 'pending':    return { pct: 0,   icon: '🏪', label: 'Đơn hàng đang chờ xác nhận tại HKL Store', color: '#f59e0b' };
      case 'processing': return { pct: 8,   icon: '📦', label: 'Nhân viên đang đóng gói hàng tại kho', color: '#3b82f6' };
      case 'shipping':   return { pct,      icon: '🚗', label: pct < 40 ? 'Tài xế vừa xuất phát từ HKL Store' : pct < 75 ? 'Đang trên đường giao hàng đến bạn' : 'Gần đến nơi rồi, vui lòng chú ý điện thoại!', color: '#10b981' };
      case 'delivered':  return { pct: 100, icon: '✅', label: 'Đã giao hàng thành công tại địa chỉ của bạn', color: '#10b981' };
      case 'cancelled':  return { pct: 0,   icon: '❌', label: 'Đơn hàng đã bị huỷ', color: '#ef4444' };
      default:           return { pct: 0,   icon: '⏳', label: 'Đang xử lý đơn hàng', color: '#6b7280' };
    }
  };

  useEffect(() => {
    if (orderId) {
      const cleanId = orderId.toString().replace(/[^0-9]/g, '');
      orderApi.getOrderDetail(cleanId)
        .then(({ data, error: apiErr }) => {
          if (apiErr || !data) {
            setError(apiErr || 'Không tìm thấy thông tin đơn hàng này.');
          } else {
            const orderData = (data as any).order || data;
            setOrder(orderData);
            setError(null);
            // Khởi tạo progress ban đầu theo status
            if (orderData.status === 'shipping') {
              setProgress(20); // bắt đầu từ 20% khi đang giao
            } else if (orderData.status === 'delivered') {
              setProgress(100);
            }
          }
        })
        .catch(() => setError('Lỗi kết nối máy chủ.'))
        .finally(() => setLoading(false));
    }
  }, [orderId]);

  // Khi đang giao (shipping) → tự động tăng progress mô phỏng di chuyển
  useEffect(() => {
    if (order?.status !== 'shipping') return;
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 88) { clearInterval(progressRef.current!); return 88; }
        return prev + 1;
      });
    }, 4000); // +1% mỗi 4 giây → mô phỏng di chuyển dần
    return () => { if (progressRef.current) clearInterval(progressRef.current); };
  }, [order?.status]);


  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 48, height: 48, border: '4px solid #3b82f6',
          borderTopColor: 'transparent', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite', margin: '0 auto 16px',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', fontSize: 12, letterSpacing: 2 }}>
          Đang tải hành trình...
        </p>
      </div>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg)' }}>
      <div style={{
        background: 'var(--card)', padding: '40px 40px', borderRadius: 32,
        border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        textAlign: 'center', maxWidth: 420, width: '100%',
      }}>
        <AlertCircle size={48} style={{ color: '#ef4444', margin: '0 auto 24px' }} />
        <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 16 }}>Ối! Có lỗi rồi</h2>
        <p style={{ color: 'var(--text2)', marginBottom: 32, fontWeight: 600 }}>{error}</p>
        <button onClick={() => navigate('/')} style={{
          width: '100%', padding: '14px 0', background: '#2563eb',
          color: '#fff', borderRadius: 16, fontWeight: 900, border: 'none',
          cursor: 'pointer', textTransform: 'uppercase', fontSize: 12, letterSpacing: 2,
        }}>
          Quay về trang chủ
        </button>
      </div>
    </div>
  );

  const statusList = [
    { key: 'pending',    label: 'Xác nhận',   icon: <Package size={18} />,     active: true },
    { key: 'processing', label: 'Đóng gói',   icon: <Clock size={18} />,       active: ['processing', 'shipping', 'delivered'].includes(order?.status) },
    { key: 'shipping',   label: 'Đang giao',  icon: <Truck size={18} />,       active: ['shipping', 'delivered'].includes(order?.status) },
    { key: 'delivered',  label: 'Hoàn tất',   icon: <CheckCircle size={18} />, active: order?.status === 'delivered' },
  ];

  const cfg = getProgressConfig(order?.status, progress);
  const SHOP_ADDRESS = 'Trường Đại học Bình Dương, Bình Dương, Việt Nam';
  const address = order?.shipping_address || 'Trường Đại học Bình Dương, Bình Dương';
  // Khi đang giao: dịch điểm xuất phát sang gần đích hơn theo progress
  const mapSrc = order?.status === 'delivered'
    ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&hl=vi&output=embed`
    : `https://maps.google.com/maps?saddr=${encodeURIComponent(SHOP_ADDRESS)}&daddr=${encodeURIComponent(address)}&dirflg=d&hl=vi&output=embed`;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 40 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px 0' }}>

        {/* Back button */}
        <button onClick={() => navigate(-1)} style={{
          marginBottom: 24, display: 'flex', alignItems: 'center', gap: 6,
          color: 'var(--text3)', background: 'none', border: 'none', cursor: 'pointer',
          fontWeight: 700, fontSize: 14, transition: 'color 0.2s',
        }}
          onMouseEnter={e => (e.currentTarget.style.color = '#3b82f6')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text3)')}
        >
          <ChevronLeft size={20} /> Quay lại
        </button>

        {/* 2-Column grid layout */}
        <div className="tracking-grid" style={{
          display: 'grid',
          gap: 24,
        }}>
          {/* LEFT COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Order status card */}
            <div style={{
              background: 'var(--card)', borderRadius: 28, padding: 28,
              border: '1px solid var(--border)', boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            }}>
              <h2 style={{ fontSize: 16, fontWeight: 900, marginBottom: 24, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Trạng thái đơn hàng
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {statusList.map((s) => (
                  <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 12, display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      background: s.active ? '#2563eb' : 'var(--card)',
                      color: s.active ? '#fff' : 'var(--text3)',
                      border: s.active ? 'none' : '1.5px solid var(--border)',
                      boxShadow: s.active ? '0 4px 16px rgba(37,99,235,0.35)' : 'none',
                      flexShrink: 0,
                    }}>
                      {s.icon}
                    </div>
                    <span style={{
                      fontWeight: 700, textTransform: 'uppercase', fontSize: 12, letterSpacing: 0.8,
                      color: s.active ? 'var(--text)' : 'var(--text3)',
                      flex: 1, wordWrap: 'break-word',
                    }}>
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Driver card */}
            <div style={{
              background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
              borderRadius: 28, padding: 28, color: '#fff',
              boxShadow: '0 12px 40px rgba(37,99,235,0.4)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,0.2)',
                  border: '2px solid rgba(255,255,255,0.3)', overflow: 'hidden', flexShrink: 0,
                }}>
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                    alt="Shipper"
                    style={{ width: '100%', height: '100%' }}
                    onError={e => {
                      const img = e.target as HTMLImageElement;
                      img.style.display = 'none';
                      img.parentElement!.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:22px">🚗</div>';
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.6, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Tài xế phụ trách
                  </p>
                  <h3 style={{ fontSize: 17, fontWeight: 900, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Nguyễn Thành Trung</h3>
                </div>
                <a href="tel:090" style={{
                  padding: 10, background: 'rgba(255,255,255,0.2)', borderRadius: 12,
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.2s', textDecoration: 'none', flexShrink: 0
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
                >
                  <Phone size={18} />
                </a>
              </div>
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: 12, borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 20,
              }}>
                <div>
                  <p style={{ fontSize: 10, opacity: 0.6, textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Dự kiến</p>
                  <p style={{ fontWeight: 900, fontSize: 15, margin: 0 }}>~15 Phút</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 10, opacity: 0.6, textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Quãng đường</p>
                  <p style={{ fontWeight: 900, fontSize: 15, margin: 0 }}>3.5 km</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Map */}
          <div style={{
            background: 'var(--card)', borderRadius: 32,
            border: '1px solid var(--border)', boxShadow: '0 12px 40px rgba(0,0,0,0.1)',
            overflow: 'hidden', display: 'flex', flexDirection: 'column',
            minHeight: 500,
          }}>
            {/* Map header */}
            <div style={{
              padding: '18px 24px', borderBottom: '1px solid var(--border)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'rgba(var(--bg-rgb, 249,250,251), 0.5)',
              flexWrap: 'wrap', gap: 10
            }}>
              <div style={{ minWidth: 150 }}>
                <h3 style={{ fontWeight: 900, textTransform: 'uppercase', fontSize: 13, margin: '0 0 4px' }}>
                  Hành trình giao hàng
                </h3>
                <p style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, margin: 0 }}>🏪 HKL Store → 📍 Địa chỉ của bạn</p>
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '5px 12px', background: 'rgba(34,197,94,0.1)',
                borderRadius: 20, color: '#16a34a', flexShrink: 0
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', background: '#22c55e',
                  animation: 'pulse 2s infinite',
                }} />
                <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase' }}>Live</span>
              </div>
            </div>

            {/* Map iframe */}
            <div style={{ flex: 1, position: 'relative', minHeight: 400 }}>
              <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                src={mapSrc}
                style={{
                  display: 'block', filter: 'grayscale(0.1) contrast(1.05)',
                  position: 'absolute', inset: 0,
                }}
                title="Bản đồ giao hàng"
              />

              {/* Route overlay động: Shop → Vị trí hiện tại → Khách */}
              <div className="map-overlay" style={{
                position: 'absolute', bottom: 16, left: 16, right: 16,
                background: 'var(--card)', backdropFilter: 'blur(12px)',
                padding: '14px 16px', borderRadius: 18,
                border: '1px solid var(--border)', boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
              }}>
                {/* Progress bar tổng thể */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5, gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: cfg.color, letterSpacing: 0.5, lineHeight: 1.4 }}>
                      {cfg.icon} {cfg.label}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 900, color: cfg.color, flexShrink: 0 }}>{cfg.pct}%</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--border)', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 6,
                      width: `${cfg.pct}%`,
                      background: `linear-gradient(90deg, #f97316, ${cfg.color})`,
                      transition: 'width 3s ease',
                    }} />
                  </div>
                </div>

                {/* Điểm xuất phát: Shop */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg,#f97316,#ef4444)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13,
                  }}>🏪</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, margin: '0 0 1px' }}>Xuất phát · HKL Store</p>
                    <p style={{ fontSize: 11, fontWeight: 700, margin: 0, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      Trường Đại học Bình Dương, Bình Dương
                    </p>
                  </div>
                </div>

                {/* Vị trí hiện tại — chỉ hiện khi đang giao */}
                {order?.status === 'shipping' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, paddingLeft: 8 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: 2, height: 4, borderRadius: 1, background: 'var(--border)' }} />)}
                    </div>
                    <div style={{
                      flex: 1, display: 'flex', alignItems: 'center', gap: 8,
                      background: 'rgba(16,185,129,0.09)', borderRadius: 10, padding: '7px 10px',
                      border: '1px solid rgba(16,185,129,0.22)',
                    }}>
                      <Navigation size={13} style={{ color: '#10b981', flexShrink: 0, animation: 'navBounce 1.2s ease-in-out infinite' }} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontSize: 9, color: '#10b981', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, margin: '0 0 1px' }}>Vị trí hiện tại · Live</p>
                        <p style={{ fontSize: 11, fontWeight: 700, color: '#10b981', margin: 0, lineHeight: 1.3 }}>
                          {progress < 40 ? 'Từ HKL Store' : progress < 75 ? 'Đang di chuyển' : 'Sắp đến nơi'}
                        </p>
                      </div>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', flexShrink: 0, animation: 'pulse 1.5s ease-in-out infinite' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: 2, height: 4, borderRadius: 1, background: 'var(--border)' }} />)}
                    </div>
                  </div>
                )}

                {/* Đường nối khi không đang giao */}
                {order?.status !== 'shipping' && order?.status !== 'delivered' && (
                  <div style={{ paddingLeft: 20, marginBottom: 6 }}>
                    {[0,1,2].map(i => <div key={i} style={{ width: 2, height: 5, borderRadius: 1, background: 'var(--border)', marginBottom: 2 }} />)}
                  </div>
                )}

                {/* Điểm đến: Khách */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: order?.status === 'delivered' ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#2563eb,#4f46e5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                  }}>
                    {order?.status === 'delivered' ? <CheckCircle size={13} /> : <MapPin size={13} />}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, margin: '0 0 1px' }}>
                      {order?.status === 'delivered' ? '✅ Đã giao · Người nhận' : 'Điểm đến'}
                    </p>
                    <p style={{ fontSize: 11, fontWeight: 700, margin: 0, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {address}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes navBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.85)} }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        .tracking-grid {
          grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
        }
        
        @media (max-width: 768px) {
          .tracking-grid {
            grid-template-columns: 1fr;
          }
          .map-overlay {
            padding: 10px 12px !important;
            bottom: 10px !important; left: 10px !important; right: 10px !important;
          }
        }
      `}</style>
    </div>
  );
}
