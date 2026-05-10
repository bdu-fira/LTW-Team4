import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard, Banknote, QrCode, CalendarClock, ArrowLeft, Tag,
  CheckCircle, X, ShieldCheck, Copy, Check, RefreshCw, Clock,
  Smartphone, Building2, ChevronRight,
} from 'lucide-react';
import { useApp } from '../App';
import { formatPrice, type Order } from '../types';
import { CheckoutSteps } from './Checkout';
import { orderApi, voucherApi, authApi, getCurrentBaseUrl, getBaseUrl } from '../components/api';

/* ═══════════════════════════════════════════════════
   ⚙️  CẤU HÌNH TÀI KHOẢN NGÂN HÀNG CỬA HÀNG
   → Thay thông tin thật của bạn vào đây
═══════════════════════════════════════════════════ */
const STORE_BANKS = [
  {
    bankId: 'MB',           // Bank code for VietQR
    bankName: 'MB Bank',
    fullName: 'Ngân hàng Quân đội MB Bank',
    accountNo: '0869172877',   // ← Thay số TK thật
    accountName: 'NGUYEN HOANG TRUNG HIEU',  // ← Thay tên TK thật
    logo: 'https://api.vietqr.io/img/MB.png',
  },
  {
    bankId: 'TCB',
    bankName: 'Techcombank',
    fullName: 'Ngân hàng Kỹ Thương Techcombank',
    accountNo: '9876543210',   // ← Thay số TK thật
    accountName: 'HKL STORE',
    logo: 'https://api.vietqr.io/img/TCB.png',
  },
  {
    bankId: 'VCB',
    bankName: 'Vietcombank',
    fullName: 'Ngân hàng Ngoại thương Vietcombank',
    accountNo: '1122334455',   // ← Thay số TK thật
    accountName: 'HKL STORE',
    logo: 'https://api.vietqr.io/img/VCB.png',
  },
];

const CUSTOM_ICONS = {
  visa: <svg viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="pay-icon-visa" style={{flexShrink: 0, borderRadius: 3, border: '1px solid rgba(0,0,0,0.05)'}}><rect width="32" height="20" rx="3" fill="#1434CB"/><path d="M12.5 13.8L14.3 4.2h3l-1.8 9.6h-3zm14.5-9.4c-.6-.2-1.6-.4-2.8-.4-3 0-5.1 1.6-5.1 3.9 0 1.7 1.6 2.6 2.8 3.2 1.2.6 1.6 1 1.6 1.5 0 .8-1 1.2-1.9 1.2-1.3 0-2.1-.2-3.1-.6l-.4-.2-.4 2.8c.8.4 2.2.7 3.7.7 3.3 0 5.3-1.6 5.3-4.1 0-1.3-.8-2.3-2.6-3.2-1.1-.6-1.8-1-1.8-1.5 0-.5.6-1 1.8-1 .9 0 1.6.2 2.2.5l.3.2.4-2.6zm-17.6 7.4l-1.6-6.6c-.1-.5-.5-.8-1-.9L2.2 4.1 2 4.8c1.3.3 2.7.7 3.2 1.1l2.7 7.9h3.2zm10.7-7.4h-2.5c-.5 0-.9.3-1.1.7l-3.2 7.8h3.2l.6-1.7h3.9l.4 1.7h2.8l-4.1-8.5zm-2.4 5.2l1-2.7 1.1 2.7h-2.1z" fill="#fff"/></svg>,
  mastercard: <svg viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="pay-icon-mc" style={{flexShrink: 0}}><circle cx="10" cy="10" r="10" fill="#EB001B"/><circle cx="22" cy="10" r="10" fill="#F79E1B"/><path d="M16 18a9.9 9.9 0 000-16 9.9 9.9 0 000 16z" fill="#FF5F00"/></svg>,
  cod: <svg viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="pay-icon-cod" style={{flexShrink: 0, borderRadius: 3, border: '1px solid #d97706'}}><rect width="32" height="20" rx="3" fill="#F59E0B"/><path d="M16 4C10.5 4 6 8.5 6 10s4.5 6 10 6 10-4.5 10-6-4.5-6-10-6zm0 10c-4.4 0-8-3.6-8-4s3.6-4 8-4 8 3.6 8 4-3.6 4-8 4zm0-6.5c-1.4 0-2.5 1.1-2.5 2.5s1.1 2.5 2.5 2.5 2.5-1.1 2.5-2.5-1.1-2.5-2.5-2.5z" fill="#fff"/></svg>,
  vietqr: <svg viewBox="0 0 46 22" fill="none" xmlns="http://www.w3.org/2000/svg" className="pay-icon-vietqr" style={{flexShrink: 0}}><rect width="46" height="22" rx="4" fill="#fff" stroke="#d1d5db" strokeWidth="1.5"/><text x="4" y="15" fill="#111" fontFamily="sans-serif" fontWeight="900" fontStyle="italic" fontSize="11">Viet</text><text x="25" y="15" fill="#E21836" fontFamily="sans-serif" fontWeight="900" fontStyle="italic" fontSize="11">QR</text></svg>,
  installment: <div className="pay-icon-installment" style={{background: '#10B981', color: '#fff', fontSize: 13, fontWeight: 900, borderRadius: 4, padding: '3px 8px', flexShrink: 0, border: '1px solid #059669', boxShadow: '0 2px 6px rgba(16,185,129,0.2)'}}>0% LÃI</div>,
  successCheck: <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width: 80, height: 80, filter: 'drop-shadow(0 8px 16px rgba(16,185,129,0.3))'}}><circle cx="32" cy="32" r="32" fill="#10B981"/><path d="M20 32l8 8 16-16" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  sparkles: <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width: 24, height: 24, filter: 'drop-shadow(0 4px 8px rgba(245,158,11,0.3))'}}><path d="M12 0l2.3 8.3c.4 1.4 1.5 2.5 2.9 2.9L24 12l-6.8 1.9c-1.4.4-2.5 1.5-2.9 2.9L12 24l-2.3-8.3c-.4-1.4-1.5-2.5-2.9-2.9L0 12l6.8-1.9c1.4-.4 2.5-1.5 2.9-2.9L12 0z" fill="url(#paint0_linear)"/><defs><linearGradient id="paint0_linear" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#F59E0B"/><stop offset="1" stopColor="#FCD34D"/></linearGradient></defs></svg>,
  sparklesLarge: <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width: 48, height: 48, filter: 'drop-shadow(0 8px 16px rgba(245,158,11,0.4))'}}><path d="M12 0l2.3 8.3c.4 1.4 1.5 2.5 2.9 2.9L24 12l-6.8 1.9c-1.4.4-2.5 1.5-2.9 2.9L12 24l-2.3-8.3c-.4-1.4-1.5-2.5-2.9-2.9L0 12l6.8-1.9c1.4-.4 2.5-1.5 2.9-2.9L12 0z" fill="url(#paint0_linear)"/><defs><linearGradient id="paint0_linear" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#F59E0B"/><stop offset="1" stopColor="#FCD34D"/></linearGradient></defs></svg>,
  truck: <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width: 20, height: 20}}><path d="M2 17h2v.5a2.5 2.5 0 105 0v-.5h6v.5a2.5 2.5 0 105 0v-.5h2v-4.5h-4l-3-4H2v9zm6.5 2a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm9 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" fill="#10B981"/><path d="M14 8h3l3 4v.5h-6V8z" fill="#34D399"/></svg>,
};

/* ─── Copy to clipboard helper ─── */
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };
  return (
    <button onClick={copy} style={{
      background: copied ? 'var(--green-bg)' : 'var(--card2)',
      border: `1px solid ${copied ? 'rgba(16,185,129,.3)' : 'var(--border)'}`,
      borderRadius: 8, padding: '5px 10px', cursor: 'pointer',
      display: 'flex', alignItems: 'center', gap: 5,
      fontSize: 12, fontWeight: 600,
      color: copied ? 'var(--green)' : 'var(--text2)', transition: 'all .2s',
    }}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Đã sao chép' : 'Sao chép'}
    </button>
  );
}

/* ─── VietQR Image ─── */
function VietQRImage({ bankId, accountNo, accountName, amount, orderId }: {
  bankId: string; accountNo: string; accountName: string; amount: number; orderId: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const ref = useRef(0);
  ref.current++;

  const addInfo = encodeURIComponent(`HKL ${orderId}`);
  const name = encodeURIComponent(accountName);
  const url = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${addInfo}&accountName=${name}`;

  if (error) return (
    <div style={{ textAlign: 'center', padding: 24 }}>
      <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12 }}>Không tải được mã QR</div>
      <button onClick={() => setError(false)} style={{ fontSize: 12, color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, margin: '0 auto' }}>
        <RefreshCw size={12} /> Thử lại
      </button>
    </div>
  );

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {!loaded && (
        <div className="skeleton" style={{ width: 220, height: 220, borderRadius: 12 }} />
      )}
      <img
        src={url} alt="VietQR Code"
        style={{ width: 220, height: 'auto', borderRadius: 12, display: loaded ? 'block' : 'none' }}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN PAYMENT PAGE
═══════════════════════════════════════════════════ */
export default function Payment() {
  const { cart, cartTotal, clearCart, addOrder, notify, user, setUser, setLoginOpen } = useApp();
  /* ─── Loyalty points: 1 điểm / 10.000đ (khớp với backend) ─── */
  const POINTS_PER_VND = 10_000; // 1 điểm / 10.000đ
  const navigate = useNavigate();

  const [method, setMethod] = useState<'cod' | 'transfer' | 'card' | 'installment'>('cod');
  const [selBank, setSelBank] = useState(0);
  const [transferTab, setTransferTab] = useState<'qr' | 'info'>('qr');
  const [comingSoonBank, setComingSoonBank] = useState<string | null>(null);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [confirmingTransfer, setConfirmingTransfer] = useState(false);
  const [countDown, setCountDown] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Card form
  const [card, setCard] = useState({ number: '', name: '', exp: '', cvv: '' });

  const finalTotal = Math.max(0, cartTotal - discount);
  const orderId = useRef(`${Date.now().toString().slice(-8)}`);
  const autoConfirmedRef = useRef(false); // Chống gọi handleConfirm nhiều lần từ polling

  // Lắng nghe thanh toán SePay
  useEffect(() => {
    let interval: any;
    if (method === 'transfer' && !isProcessing && !orderPlaced && !autoConfirmedRef.current) {
      const ref = `HKL ${orderId.current}`;
      interval = setInterval(async () => {
        if (autoConfirmedRef.current) { clearInterval(interval); return; }
        try {
          const base = await getBaseUrl();
          const url = `${base}/orders/check-payment/${encodeURIComponent(ref)}`;
          console.log('[SePay Poll]', url);
          const res = await fetch(url, { headers: { 'ngrok-skip-browser-warning': 'true' } });
          const data = await res.json();
          console.log('[SePay Poll result]', data);
          if (data && data.paid && !autoConfirmedRef.current) {
            autoConfirmedRef.current = true; // Đánh dấu đã xác nhận, không gọi lại nữa
            clearInterval(interval);
            handleConfirm(); // Tự động gọi đặt hàng
          }
        } catch (e) {
          console.warn('[SePay Poll error]', e);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [method, isProcessing, finalTotal, orderPlaced]);

  useEffect(() => {
    if (!confirmingTransfer) return;
    setCountDown(5);
    const t = setInterval(() => {
      setCountDown(p => { if (p <= 1) { clearInterval(t); return 0; } return p - 1; });
    }, 1000);
    return () => clearInterval(t);
  }, [confirmingTransfer]);

  /* ─── Áp dụng coupon qua API ─── */
  const applyCoupon = async () => {
    const k = coupon.toUpperCase().trim();
    if (!k) { notify('Vui lòng nhập mã giảm giá!', 'error'); return; }
    if (couponApplied === k) { notify('Mã này đã được áp dụng rồi!', 'warning'); return; }
    setApplyingCoupon(true);
    const { data, error } = await voucherApi.validate(k, cartTotal);
    setApplyingCoupon(false);
    if (error) { notify(error, 'error'); return; }
    setDiscount(data.discount);
    setCouponApplied(k);
    notify(`${data.message}`);
  };

  const earnedPoints = Math.floor(finalTotal / POINTS_PER_VND);

  const placeOrder = async (paymentLabel: string) => {
    if (!user) {
      notify('Vui lòng đăng nhập để đặt hàng!', 'error');
      setLoginOpen(true);
      return;
    }

    const infoStr = sessionStorage.getItem('checkout_info');
    const info = infoStr ? JSON.parse(infoStr) : {};
    const fullAddress = `${info.address || ''}, ${info.province || ''}`.trim();

    const orderData: any = {
      user_id: user.id || 1,
      shipping_address: fullAddress || 'Chưa cung cấp',
      note: info.note || '',
      payment_method: method,
      items: cart,
      // Nếu thanh toán chuyển khoản đã được SePay xác nhận → báo backend set status = processing luôn
      sepay_confirmed: method === 'transfer' && autoConfirmedRef.current,
    };

    const { data, error } = await orderApi.create(orderData);
    
    if (error) {
      // ✅ Xử lý lỗi tồn kho chi tiết
      if (data && (data as any).stock_errors) {
        const errs = (data as any).stock_errors as { name: string; requested: number; available: number }[];
        const msg = errs.map(e =>
          e.available === 0
            ? `• ${e.name}: đã hết hàng`
            : `• ${e.name}: chỉ còn ${e.available} (bạn đặt ${e.requested})`
        ).join('\n');
        notify(`Không đủ hàng:\n${msg}`, 'error');
      } else {
        notify(error, 'error');
      }
      setConfirmingTransfer(false);
      return;
    }

    const newOrderId = data?.order_id || orderId.current;
    const orderIdStr = `HKL-${newOrderId}`;

    const order: Order = {
      id: orderIdStr, 
      date: new Date().toLocaleDateString('vi-VN'),
      items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price, image: i.image })),
      total: finalTotal, 
      status: ((method === 'transfer' && autoConfirmedRef.current) ? 'processing' : 'pending') as Order['status'], 
      payment: paymentLabel,
    };
    
    addOrder(order);
    clearCart();
    
    // Sau khi đặt hàng, fetch lại điểm thực từ DB (backend đã cộng điểm vào DB rồi)
    authApi.getProfile().then(({ data }) => {
      if (data && user) {
        setUser({ ...user, points: data.points ?? (user.points || 0) } as any);
      }
    });
    
    setPlacedOrderId(orderIdStr);
    setOrderPlaced(true);
    sessionStorage.removeItem('checkout_info');
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    if (method === 'cod') {
      await placeOrder('Thanh toán khi nhận hàng (COD)');
    } else if (method === 'transfer') {
      await placeOrder(`Chuyển khoản qua ${STORE_BANKS[selBank].bankName}`);
    } else if (method === 'card') {
      if (!card.number || !card.name || !card.exp || !card.cvv) {
        notify('Vui lòng nhập đầy đủ thông tin thẻ!', 'error');
        setIsProcessing(false);
        return;
      }
      await placeOrder(`Thẻ tín dụng **** ${card.number.slice(-4)}`);
    } else if (method === 'installment') {
      await placeOrder('Trả góp 0% qua thẻ tín dụng');
    }
    setIsProcessing(false);
  };

  if (cart.length === 0 && !orderPlaced && !isProcessing) { navigate('/cart'); return null; }

  /* ── SUCCESS SCREEN ── */
  if (orderPlaced) {
    const isTransfer = method === 'transfer';
    return (
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '60px 16px', textAlign: 'center' }}>
        <div className="animate-scaleIn" style={{ margin: '0 auto 20px', display: 'flex', justifyContent: 'center' }}>
          {CUSTOM_ICONS.successCheck}
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          Đặt hàng thành công! 🎉
        </h2>
        <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 18px', margin: '16px 0', textAlign: 'left' }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>Mã đơn hàng</div>
          <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--primary)', letterSpacing: 1 }}>{placedOrderId}</div>
        </div>

        {/* Điểm tích lũy */}
        {earnedPoints > 0 && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(251,191,36,0.06))',
            border: '1.5px solid rgba(245,158,11,0.35)', borderRadius: 14,
            padding: '14px 18px', marginBottom: 12, textAlign: 'left',
            display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <div>
              {CUSTOM_ICONS.sparklesLarge}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#d97706', marginBottom: 3 }}>Bạn vừa tích được điểm thưởng!</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#f59e0b', lineHeight: 1 }}>+{earnedPoints.toLocaleString('vi-VN')} điểm</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>Tỷ lệ: 1 điểm / 10.000đ • Dùng điểm đổi voucher tại hồ sơ</div>
            </div>
          </div>
        )}

        {isTransfer && (
          <div style={{ background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.25)', borderRadius: 14, padding: '14px 18px', marginBottom: 20, textAlign: 'left' }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#10b981', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle size={14} /> Đã nhận thanh toán thành công
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7 }}>
              Hệ thống HKL Store đã xác nhận nhận được tiền chuyển khoản của bạn.<br />
              Đơn hàng đang được <b>chuẩn bị giao</b> ngay bây giờ.
            </div>
          </div>
        )}
        <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24, lineHeight: 1.7 }}>
          Cảm ơn bạn đã mua sắm tại <b>HKL Store</b>.<br />
          Thông tin đơn hàng đã được gửi đến email của bạn.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/profile?tab=orders')} className="btn-outline" style={{ padding: '11px 22px', fontSize: 14 }}>
            Xem đơn hàng
          </button>
          <button onClick={() => navigate('/profile?tab=rewards')} className="btn-outline" style={{ padding: '11px 22px', fontSize: 14, borderColor: '#f59e0b', color: '#d97706' }}>
            Đổi điểm
          </button>
          <button onClick={() => navigate('/')} className="btn-primary" style={{ padding: '11px 22px', fontSize: 14 }}>
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  /* ── MAIN ── */
  const bank = STORE_BANKS[selBank];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '20px 16px 48px' }}>
      <CheckoutSteps current={1} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
        <button onClick={() => navigate('/checkout')} style={{
          background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 10,
          width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--text)', flexShrink: 0,
        }}><ArrowLeft size={17} /></button>
        <h1 style={{ fontSize: 19, fontWeight: 900, margin: 0 }}>Phương thức thanh toán</h1>
      </div>

      <div className="payment-grid" style={{ display: 'grid', gap: 20, alignItems: 'start' }}>

        {/* ═══ LEFT ═══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* ── Method selection ── */}
          <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: '20px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 14 }}>Chọn phương thức</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {([
                { id: 'cod', label: 'Thanh toán khi nhận hàng', sub: 'COD — Trả tiền mặt hoặc thẻ khi giao', color: '#f59e0b' },
                { id: 'transfer', label: 'Chuyển khoản / QR Code', sub: 'VietQR — Tất cả ngân hàng Việt Nam', color: '#2563eb' },
                { id: 'card', label: 'Thẻ tín dụng / ghi nợ', sub: 'Visa, Mastercard, JCB, UnionPay', color: '#7c3aed' },
                { id: 'installment', label: 'Trả góp 0% lãi suất', sub: 'Qua thẻ tín dụng — 3, 6, 12, 24 tháng', color: '#10b981' },
              ] as const).map(m => {
                const on = method === m.id;
                return (
                  <div key={m.id} className="pay-method-card" onClick={() => { setMethod(m.id); setConfirmingTransfer(false); }} style={{
                    display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                    borderRadius: 14, cursor: 'pointer', transition: 'all .2s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: on ? `${m.color}0a` : 'var(--card)',
                    border: `2px solid ${on ? m.color : 'var(--border)'}`,
                    boxShadow: on ? `0 4px 20px ${m.color}15` : 'none',
                  }}>
                    <div className="pay-method-icon" style={{
                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                      background: `${m.color}12`,
                      border: `1px solid ${m.color}25`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all .2s',
                    }}>
                      {m.id === 'cod' && CUSTOM_ICONS.cod}
                      {m.id === 'transfer' && CUSTOM_ICONS.vietqr}
                      {m.id === 'card' && <div style={{display: 'flex', gap: 2, alignItems: 'center'}}>{CUSTOM_ICONS.visa}{CUSTOM_ICONS.mastercard}</div>}
                      {m.id === 'installment' && <span style={{fontSize: 11, fontWeight: 900, color: m.color}}>0%</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="pay-method-label" style={{ fontWeight: 700, fontSize: 14, color: on ? m.color : 'var(--text)' }}>{m.label}</div>
                      <div className="pay-method-sub" style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{m.sub}</div>
                    </div>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2.5px solid ${on ? m.color : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .18s' }}>
                      {on && <div style={{ width: 10, height: 10, borderRadius: '50%', background: m.color }} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── TRANSFER: QR + Bank Info ── */}
          {method === 'transfer' && (
            <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, overflow: 'hidden' }}>
              {/* Bank selector */}
              <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 12 }}>Chọn ngân hàng</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', position: 'relative' }}>
                  {STORE_BANKS.map((b, i) => {
                    const isActive = i === 0; // Chỉ MB Bank hoạt động
                    const isSelected = selBank === i;
                    return (
                      <div key={b.bankId} style={{ position: 'relative' }}>
                        <button
                          onClick={() => {
                            if (!isActive) {
                              setComingSoonBank(b.bankName);
                              setTimeout(() => setComingSoonBank(null), 2500);
                            } else {
                              setSelBank(i);
                            }
                          }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                            borderRadius: 10, cursor: 'pointer', transition: 'all .18s',
                            background: isSelected ? 'rgba(37,99,235,.08)' : !isActive ? 'var(--card2)' : 'var(--card2)',
                            border: `2px solid ${isSelected ? '#2563eb' : 'var(--border)'}`,
                            opacity: !isActive ? 0.65 : 1,
                          }}
                        >
                          <img src={b.logo} alt={b.bankName} style={{ height: 20, objectFit: 'contain' }}
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          <span style={{ fontSize: 13, fontWeight: isSelected ? 700 : 500, color: isSelected ? '#2563eb' : 'var(--text)' }}>
                            {b.bankName}
                          </span>
                          {!isActive && (
                            <span style={{ fontSize: 9, fontWeight: 700, color: '#f59e0b', background: 'rgba(245,158,11,.12)', border: '1px solid rgba(245,158,11,.3)', borderRadius: 4, padding: '1px 5px', letterSpacing: .3 }}>SOON</span>
                          )}
                        </button>
                      </div>
                    );
                  })}

                  {/* Coming Soon Toast */}
                  {comingSoonBank && (
                    <div style={{
                      position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
                      background: 'rgba(15,15,20,.92)', backdropFilter: 'blur(12px)',
                      color: '#fff', borderRadius: 14, padding: '14px 20px',
                      display: 'flex', alignItems: 'center', gap: 12,
                      boxShadow: '0 8px 32px rgba(0,0,0,.3)', zIndex: 9999,
                      fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap',
                      animation: 'ftbSlideDown .2s ease',
                      border: '1px solid rgba(255,255,255,.1)',
                    }}>
                      <span style={{ fontSize: 20 }}>🚧</span>
                      <div>
                        <div style={{ fontWeight: 800, marginBottom: 2 }}>{comingSoonBank} — Đang triển khai</div>
                        <div style={{ fontSize: 12, opacity: .7 }}>Vui lòng sử dụng MB Bank trong lúc này</div>
                      </div>
                      <button onClick={() => setComingSoonBank(null)} style={{
                        background: 'rgba(255,255,255,.1)', border: 'none', borderRadius: 8,
                        width: 26, height: 26, cursor: 'pointer', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}><X size={13} /></button>
                    </div>
                  )}
                </div>
              </div>

              {/* QR / Info tabs */}
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
                {([['qr', <QrCode size={14} />, 'Mã QR'], ['info', <Building2 size={14} />, 'Thông tin TK']] as const).map(([id, icon, label]) => (
                  <button key={id} onClick={() => setTransferTab(id)} style={{
                    flex: 1, padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                    border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700,
                    background: transferTab === id ? 'var(--card)' : 'var(--card2)',
                    color: transferTab === id ? '#2563eb' : 'var(--text3)',
                    borderBottom: transferTab === id ? '2.5px solid #2563eb' : '2.5px solid transparent',
                    transition: 'all .18s',
                  }}>
                    {icon} {label}
                  </button>
                ))}
              </div>

              <div style={{ padding: '24px 18px' }}>
                {/* QR tab */}
                {transferTab === 'qr' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                    <div style={{ padding: 12, background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,.1)', border: '1.5px solid var(--border)' }}>
                      <VietQRImage
                        bankId={bank.bankId} accountNo={bank.accountNo}
                        accountName={bank.accountName} amount={finalTotal}
                        orderId={orderId.current}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(37,99,235,.08)', border: '1px solid rgba(37,99,235,.2)', borderRadius: 10, padding: '10px 14px' }}>
                      <Smartphone size={16} color="#2563eb" />
                      <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600 }}>Mở app ngân hàng → Quét QR → Kiểm tra thông tin → Xác nhận</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>Số tiền cần chuyển</div>
                      <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--primary)' }}>{formatPrice(finalTotal)}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>Nội dung: <b>HKL {orderId.current}</b></div>
                    </div>
                  </div>
                )}

                {/* Bank Info tab */}
                {transferTab === 'info' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      { label: 'Ngân hàng', value: bank.fullName },
                      { label: 'Số tài khoản', value: bank.accountNo, copy: true, highlight: true },
                      { label: 'Tên TK', value: bank.accountName, copy: true },
                      { label: 'Số tiền', value: formatPrice(finalTotal), copy: true, highlight: true },
                      { label: 'Nội dung CK', value: `HKL ${orderId.current}`, copy: true, highlight: true },
                    ].map(r => (
                      <div key={r.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: r.highlight ? 'rgba(37,99,235,.05)' : 'var(--card2)', borderRadius: 12, gap: 12, border: r.highlight ? '1px solid rgba(37,99,235,.15)' : '1px solid var(--border)' }}>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, marginBottom: 3 }}>{r.label}</div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: r.highlight ? '#2563eb' : 'var(--text)' }}>{r.value}</div>
                        </div>
                        {r.copy && <CopyBtn text={r.value} />}
                      </div>
                    ))}
                    <div style={{ background: 'rgba(245,158,11,.08)', border: '1px solid rgba(245,158,11,.25)', borderRadius: 12, padding: '12px 14px', display: 'flex', gap: 10 }}>
                      <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
                      <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>
                        Vui lòng nhập chính xác số tiền <b style={{ color: 'var(--primary)' }}>{formatPrice(finalTotal)}</b> và nội dung <b>HKL {orderId.current}</b> để đơn hàng được xử lý tự động.
                      </div>
                    </div>
                  </div>
                )}


              </div>
            </div>
          )}

          {/* ── CARD form ── */}
          {method === 'card' && (
            <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: '20px 18px' }}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 16 }}>Thông tin thẻ</div>

              {/* Card preview */}
              <div style={{
                background: 'linear-gradient(135deg, #1e3a8a, #6366f1)', borderRadius: 16, padding: '22px 24px', marginBottom: 20, color: '#fff', position: 'relative', overflow: 'hidden', minHeight: 140,
              }}>
                <div style={{ position: 'absolute', top: -20, right: -20, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.07)' }} />
                <div style={{ position: 'absolute', bottom: -40, right: 30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
                <div style={{ fontSize: 12, opacity: .7, marginBottom: 12 }}>Thẻ tín dụng / ghi nợ</div>
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 2, marginBottom: 20, fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  {card.number ? card.number.replace(/(\d{4})/g, '$1 ').trim().padEnd(19, '•') : '•••• •••• •••• ••••'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <div>
                    <div style={{ opacity: .6, fontSize: 10, marginBottom: 2 }}>Tên chủ thẻ</div>
                    <div style={{ fontWeight: 700 }}>{card.name || 'TÊN CHỦ THẺ'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ opacity: .6, fontSize: 10, marginBottom: 2 }}>Hết hạn</div>
                    <div style={{ fontWeight: 700 }}>{card.exp || 'MM/YY'}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Số thẻ *</label>
                  <input value={card.number} onChange={e => setCard(p => ({ ...p, number: e.target.value.replace(/\D/g, '').slice(0, 16) }))}
                    placeholder="0000 0000 0000 0000" className="input-field" maxLength={16}
                    style={{ letterSpacing: 2, fontFamily: 'monospace', fontSize: 15 }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Tên trên thẻ *</label>
                  <input value={card.name} onChange={e => setCard(p => ({ ...p, name: e.target.value.toUpperCase() }))}
                    placeholder="NGUYEN VAN A" className="input-field" style={{ textTransform: 'uppercase' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Ngày hết hạn *</label>
                    <input value={card.exp} onChange={e => {
                      let v = e.target.value.replace(/\D/g, '');
                      if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                      setCard(p => ({ ...p, exp: v }));
                    }} placeholder="MM/YY" className="input-field" maxLength={5} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>CVV/CVC *</label>
                    <input value={card.cvv} onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) }))}
                      placeholder="123" className="input-field" maxLength={3} type="password" />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'var(--green-bg)', borderRadius: 10, border: '1px solid rgba(16,185,129,.2)' }}>
                  <ShieldCheck size={14} color="var(--green)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>Thông tin thẻ được mã hóa SSL 256-bit. An toàn 100%.</span>
                </div>
              </div>
            </div>
          )}

          {/* ── INSTALLMENT ── */}
          {method === 'installment' && (
            <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: '20px 18px' }}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 16 }}>Chọn kỳ hạn trả góp</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
                {[3, 6, 12, 24].map(m => {
                  const monthly = Math.ceil(finalTotal / m);
                  return (
                    <div key={m} style={{ padding: '14px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 900, color: '#10b981' }}>{m} tháng</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)', margin: '4px 0' }}>Lãi suất: <b style={{ color: '#10b981' }}>0%</b></div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(monthly)}/tháng</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 14, padding: '12px 14px', background: 'rgba(16,185,129,.06)', borderRadius: 12, border: '1px solid rgba(16,185,129,.2)', fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>
                💳 Trả góp 0% lãi suất qua <b>Visa/Mastercard/JCB</b>. Cần thẻ tín dụng của ngân hàng liên kết. Bộ phận tư vấn sẽ gọi xác nhận sau 15 phút.
              </div>
            </div>
          )}

          {/* ── Coupon ── */}
          <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: '18px' }}>
            <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
              <Tag size={13} /> Mã giảm giá
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={coupon} onChange={e => setCoupon(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !applyingCoupon && applyCoupon()}
                placeholder="Nhập mã (VD: FREESHIP)"
                disabled={applyingCoupon || !!couponApplied}
                className="input-field" style={{ flex: 1, minWidth: 0, fontSize: 14 }} />
              <button onClick={applyCoupon} disabled={applyingCoupon || !!couponApplied} className="btn-primary"
                style={{ padding: '0 18px', borderRadius: 10, fontSize: 13, whiteSpace: 'nowrap', opacity: applyingCoupon || couponApplied ? 0.7 : 1 }}>
                {applyingCoupon ? '⏳ Đang kiểm tra...' : 'Áp dụng'}
              </button>
            </div>
            {discount > 0 && (
              <div style={{ marginTop: 10, padding: '9px 14px', borderRadius: 10, background: 'var(--green-bg)', color: 'var(--green)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>✓ Mã <b>{couponApplied}</b> — giảm {formatPrice(discount)}</span>
                <button onClick={() => { setDiscount(0); setCoupon(''); setCouponApplied(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--green)', display: 'flex', padding: 2 }}>
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ═══ RIGHT: Order summary ═══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: '18px', position: 'sticky', top: 88 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: 14 }}>Đơn hàng</div>

            {/* Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
              {cart.map(item => (
                <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--card2)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                    {item.image ? <img src={item.image} alt="" style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} /> : <span style={{ fontSize: 18 }}>📦</span>}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.4, marginBottom: 2, wordBreak: 'break-word' }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>×{item.qty}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, flexShrink: 0 }}>{formatPrice(item.price * item.qty)}</div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text2)' }}>Tạm tính</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text2)' }}>Phí vận chuyển</span>
                <span style={{ color: 'var(--green)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                  Miễn phí {CUSTOM_ICONS.truck}
                </span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--green)' }}>
                  <span>Giảm giá</span>
                  <span style={{ fontWeight: 700 }}>-{formatPrice(discount)}</span>
                </div>
              )}
              <div style={{ borderTop: '2px solid var(--border)', paddingTop: 12, marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Tổng thanh toán</span>
                <span style={{ fontWeight: 900, fontSize: 22, color: 'var(--primary)' }}>{formatPrice(finalTotal)}</span>
              </div>
              {earnedPoints > 0 && (
                <div style={{ marginTop: 10, padding: '9px 13px', borderRadius: 10, background: 'rgba(245,158,11,.08)', border: '1px solid rgba(245,158,11,.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: '#d97706', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {CUSTOM_ICONS.sparkles}
                    Điểm tích lũy nhận được
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 900, color: '#f59e0b' }}>+{earnedPoints.toLocaleString('vi-VN')} điểm</span>
                </div>
              )}
            </div>

            {/* Confirm button */}
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
              <button className={`uv-button ${(isProcessing || method === 'transfer') ? 'is-processing' : ''}`} style={{ '--clr': method === 'transfer' ? '#3b82f6' : '#00ad54', cursor: method === 'transfer' ? 'wait' : 'pointer', opacity: method === 'transfer' ? 0.7 : 1 } as React.CSSProperties} onClick={handleConfirm} disabled={isProcessing || method === 'transfer'} onTouchStart={(e) => { e.currentTarget.focus(); }}>
                <span className="uv-button-decor"></span>
                <div className="uv-button-content">
                  <div className="uv-button__icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="22" height="22">
                      <circle cx="12" cy="12" r="11" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5"/>
                      <path d="M7 12.5l3.5 3.5L17 9" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="uv-button__text">{isProcessing ? 'Đang xử lý...' : method === 'transfer' ? 'Đang chờ chuyển khoản...' : 'Xác nhận đặt hàng'}</span>
                </div>
              </button>
            </div>

            {/* Trust icons */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 4 }}><ShieldCheck size={12} /> Thanh toán an toàn</span>
              <span style={{ fontSize: 11, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 4 }}><CreditCard size={12} /> Bảo mật SSL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive helper */}
      <style>{`
        .payment-grid {
          grid-template-columns: 1fr 320px;
        }
        /* Payment icon sizes — fit inside 44x44 container */
        .pay-icon-visa { width: 24px; height: 15px; }
        .pay-icon-mc { width: 22px; height: 14px; }
        .pay-icon-cod { width: 30px; height: 19px; }
        .pay-icon-vietqr { width: 38px; height: 18px; }

        @media (max-width: 768px) {
          .payment-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .pay-method-icon { width: 38px !important; height: 38px !important; border-radius: 10px !important; }
          .pay-icon-visa { width: 20px; height: 13px; }
          .pay-icon-mc { width: 18px; height: 12px; }
          .pay-icon-cod { width: 26px; height: 16px; }
          .pay-icon-vietqr { width: 32px; height: 15px; }
          .pay-method-card { gap: 10px !important; padding: 10px 12px !important; }
          .pay-method-label { font-size: 13px !important; }
          .pay-method-sub { font-size: 11px !important; }
        }
        .uv-button {
          text-decoration: none;
          line-height: 1;
          border-radius: 1.5rem;
          overflow: hidden;
          position: relative;
          box-shadow: 10px 10px 20px rgba(0,0,0,.1);
          background-color: #fff;
          color: #121212;
          border: none;
          cursor: pointer;
          width: 100%;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .uv-button-decor {
          position: absolute;
          inset: 0;
          background-color: var(--clr);
          transform: translateX(-101%);
          transition: transform .4s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 0;
        }
        .uv-button-content {
          display: flex;
          align-items: center;
          font-weight: 700;
          position: relative;
          font-size: 15px;
          justify-content: flex-start;
        }
        .uv-button__icon {
          width: 52px;
          height: 44px;
          background-color: transparent;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          position: relative;
          z-index: 1;
          transition: background-color .4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .uv-button__icon svg circle {
          stroke: var(--clr);
          transition: stroke .4s ease;
        }
        .uv-button__icon svg path {
          stroke: var(--clr);
          transition: stroke .4s ease;
        }
        .uv-button:hover .uv-button__icon svg circle,
        .uv-button:active .uv-button__icon svg circle,
        .uv-button:focus .uv-button__icon svg circle,
        .uv-button.is-processing .uv-button__icon svg circle {
          stroke: rgba(255,255,255,0.5);
        }
        .uv-button:hover .uv-button__icon svg path,
        .uv-button:active .uv-button__icon svg path,
        .uv-button:focus .uv-button__icon svg path,
        .uv-button.is-processing .uv-button__icon svg path {
          stroke: #fff;
        }
        .uv-button__text {
          display: inline-block;
          transition: color .3s ease;
          padding: 2px 1.5rem;
          white-space: nowrap;
          flex: 1;
          text-align: center;
          position: relative;
          z-index: 1;
          color: #121212;
        }
        .uv-button:hover .uv-button__text,
        .uv-button:active .uv-button__text,
        .uv-button:focus .uv-button__text,
        .uv-button.is-processing .uv-button__text {
          color: #fff;
        }
        .uv-button:hover .uv-button-decor,
        .uv-button:active .uv-button-decor,
        .uv-button:focus .uv-button-decor,
        .uv-button.is-processing .uv-button-decor {
          transform: translateX(0);
        }
      `}</style>
    </div>
  );
}