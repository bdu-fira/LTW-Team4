import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { User, Package, Heart, Gift, Star, Crown, GraduationCap, Edit3, Save, Camera, BarChart2, Calendar, ArrowUpRight, ArrowDownRight, MapPin, ShoppingBag, TrendingUp, Award, Coins, Ticket, Sparkles, ChevronRight, AlertCircle, Check, ShieldCheck, HeartCrack, Rocket, Banknote, Target, CreditCard, ShoppingCart, Hourglass, RefreshCcw, Phone, Mail, Smartphone, Cake } from 'lucide-react';
import { useApp } from '../App';
import { formatPrice, getStatusLabel } from '../types';
import { ProductCard } from './Home';
import { userApi, orderApi, voucherApi } from '../components/api';
import AddressSelect from '../components/AddressSelect';

/* ─── Helpers ─── */
function parseDate(s: string): Date | null {
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return new Date(s);
  const p = s.split('/');
  if (p.length === 3) return new Date(+p[2], +p[1] - 1, +p[0]);
  return new Date(s);
}

/* ─── SVG Bar Chart (nâng cấp) ─── */
function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data, 1);
  const W = 600, H = 200, PL = 56, PB = 36, PT = 16, PR = 8;
  const bw = (W - PL - PR) / data.length;
  const bp = bw * 0.22;
  const yScale = (v: number) => PT + (1 - v / max) * (H - PT - PB);
  const gridVals = [0, 0.25, 0.5, 0.75, 1];
  const fmtY = (v: number) =>
    v >= 1e9 ? `${(v / 1e9).toFixed(1)}B` :
    v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` :
    v >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : `${v}`;
  const now = new Date().getMonth();

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="barGradNow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f97316" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      {gridVals.map((t, i) => {
        const y = yScale(t * max);
        return (
          <g key={i}>
            <line x1={PL} y1={y} x2={W - PR} y2={y}
              stroke="var(--border)" strokeWidth={t === 0 ? 1.5 : 1}
              strokeDasharray={t === 0 ? '' : '4 3'} />
            <text x={PL - 6} y={y + 4} textAnchor="end" fontSize={9} fill="var(--text3)">{fmtY(t * max)}</text>
          </g>
        );
      })}
      {data.map((v, i) => {
        const bH = ((v / max) * (H - PT - PB)) || 0;
        const x = PL + i * bw + bp / 2;
        const y = yScale(v);
        const isNow = i === now;
        return (
          <g key={i}>
            <rect x={x} y={PT} width={bw - bp} height={H - PT - PB} fill="var(--card2)" rx={6} />
            {bH > 0 && (
              <rect x={x} y={y} width={bw - bp} height={bH}
                fill={isNow ? 'url(#barGradNow)' : 'url(#barGrad)'}
                rx={6} opacity={isNow ? 1 : 0.7} />
            )}
            {bH > 20 && (
              <text x={x + (bw - bp) / 2} y={y - 5} textAnchor="middle" fontSize={8} fontWeight="700"
                fill={isNow ? '#f97316' : 'var(--primary)'}>
                {fmtY(v)}
              </text>
            )}
            <text x={x + (bw - bp) / 2} y={H - 10} textAnchor="middle" fontSize={9}
              fill={isNow ? 'var(--primary)' : 'var(--text2)'} fontWeight={isNow ? '700' : '400'}>
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─── Membership Card (thẻ VIP đẹp) ─── */
function MemberCard({ user }: { user: any }) {
  // Tính toán hạng dựa trên điểm thay vì chuỗi cứng trong DB
  const displayRank = (user.points || 0) >= 1000 ? 'HKL-VIP' : 'HKL-Member';
  const isVip = displayRank === 'HKL-VIP';

  const rankColors: Record<string, { from: string; to: string; accent: string }> = {
    'HKL-VIP':    { from: '#18181b', to: '#09090b', accent: '#e8c37d' }, // Matte Titanium Black + Soft Gold
    'HKL-MEM':    { from: '#1e3a8a', to: '#1e40af', accent: '#60a5fa' },
    'HKL-Member': { from: '#1f2937', to: '#111827', accent: '#e5e7eb' },
  };
  const colors = rankColors[displayRank] || rankColors['HKL-Member'];

  return (
    <div style={{
      background: isVip 
        ? `linear-gradient(145deg, #27272a 0%, #18181b 45%, #09090b 100%)` 
        : `linear-gradient(135deg, ${colors.from} 0%, ${colors.to} 100%)`,
      borderRadius: 20, padding: '22px 24px', position: 'relative', overflow: 'hidden',
      border: isVip ? '1px solid rgba(232, 195, 125, 0.15)' : 'none',
      boxShadow: isVip ? `0 15px 35px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.05)` : `0 8px 32px ${colors.from}60`, 
    }}>
      {/* CSS Animation cho VIP siêu tinh tế */}
      {isVip && (
        <style>{`
          @keyframes subtleMetallicShimmer {
            0% { transform: translateX(-150%) skewX(-20deg); opacity: 0; }
            30% { opacity: 0.15; }
            50% { transform: translateX(150%) skewX(-20deg); opacity: 0; }
            100% { transform: translateX(150%) skewX(-20deg); opacity: 0; }
          }
          @keyframes textShimmer {
            0% { background-position: -200% center; }
            100% { background-position: 200% center; }
          }
          @keyframes floatBubble1 {
            0% { transform: translate(0, 0); }
            50% { transform: translate(-10px, 15px); }
            100% { transform: translate(0, 0); }
          }
          @keyframes floatBubble2 {
            0% { transform: translate(0, 0); }
            50% { transform: translate(15px, -10px); }
            100% { transform: translate(0, 0); }
          }
        `}</style>
      )}

      {/* Ánh kim lướt qua cực nhẹ nhàng */}
      {isVip && (
        <div style={{
          position: 'absolute', top: 0, left: '-20%', width: '80%', height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(232, 195, 125, 0.15), transparent)',
          animation: 'subtleMetallicShimmer 5s cubic-bezier(0.4, 0, 0.2, 1) infinite',
          pointerEvents: 'none', zIndex: 1
        }} />
      )}
      {/* Decorative circles (Bong bóng) */}
      <div style={{ 
        position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', 
        background: isVip ? 'radial-gradient(circle, rgba(251,191,36,0.15) 0%, rgba(251,191,36,0) 70%)' : `${colors.accent}15`,
        animation: isVip ? 'floatBubble1 6s ease-in-out infinite' : 'none'
      }} />
      <div style={{ 
        position: 'absolute', bottom: -20, right: 60, width: 80, height: 80, borderRadius: '50%', 
        background: isVip ? 'radial-gradient(circle, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0) 70%)' : `${colors.accent}10`,
        animation: isVip ? 'floatBubble2 5s ease-in-out infinite' : 'none'
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, position: 'relative', zIndex: 2 }}>
        <div>
          <div style={{ fontSize: 11, color: `${colors.accent}aa`, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>HKL Store</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#fff', letterSpacing: 0.5 }}>{user.name}</div>
        </div>
        <div style={{ background: `${colors.accent}22`, borderRadius: 12, padding: '8px 14px', border: `1px solid ${colors.accent}40` }}>
          <Crown size={22} color={colors.accent} />
        </div>
      </div>

      <div style={{ 
        fontSize: 14, fontWeight: 800, marginBottom: 8, letterSpacing: 1, position: 'relative', zIndex: 2,
        ...(isVip ? {
          background: 'linear-gradient(to right, #e8c37d 20%, #ffffff 50%, #e8c37d 80%)',
          backgroundSize: '200% auto',
          color: 'transparent',
          WebkitBackgroundClip: 'text',
          animation: 'textShimmer 3s linear infinite'
        } : { color: `${colors.accent}bb` })
      }}>
        {displayRank}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 10, color: `${colors.accent}77`, marginBottom: 2, letterSpacing: 0.5, textTransform: 'uppercase' }}>Điểm tích lũy</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: colors.accent }}>{user.points.toLocaleString('vi-VN')}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, color: `${colors.accent}77`, marginBottom: 2, letterSpacing: 0.5, textTransform: 'uppercase' }}>Thành viên từ</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{user.joinDate || '2026'}</div>
        </div>
      </div>

      {/* Progress Bar (Kinh nghiệm) */}
      {(() => {
        const points = user.points || 0;
        let nextRank = '';
        let maxPoints = 0;
        let progress = 0;
        let missing = 0;

        if (points < 1000) {
          nextRank = 'HKL-VIP';
          maxPoints = 1000;
        }

        if (maxPoints > 0) {
          progress = (points / maxPoints) * 100;
          missing = maxPoints - points;
          return (
            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: `${colors.accent}aa`, marginBottom: 6, fontWeight: 600 }}>
                <span>Tiến trình hạng</span>
                <span>{progress.toFixed(1)}%</span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 10, overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: colors.accent, borderRadius: 10, transition: 'width 1s ease' }} />
              </div>
              <div style={{ fontSize: 11, color: `${colors.accent}aa`, marginTop: 6, textAlign: 'right' }}>
                Cần thêm <strong style={{ color: colors.accent }}>{missing.toLocaleString('vi-VN')} điểm</strong> để lên hạng <strong>{nextRank}</strong>
              </div>
            </div>
          );
        } else {
          return (
            <div style={{ marginTop: 14, fontSize: 11, color: colors.accent, fontWeight: 700, textAlign: 'center', background: 'rgba(255,255,255,0.1)', padding: '6px', borderRadius: 8 }}>
              🌟 Bạn đã đạt mức hạng tối đa 🌟
            </div>
          );
        }
      })()}
    </div>
  );
}

/* ─── Main ─── */
export default function UserProfile() {
  const { user, setUser, orders, favorites, notify, setLoginOpen, updateOrderStatus, fetchOrders } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tabParam = searchParams.get('tab') || 'info';
  const [activeTab, setActiveTab] = useState(tabParam);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', dob: '' });
  const [addresses, setAddresses] = useState<{ id: string; name: string; phone: string; location: string; isDefault?: boolean }[]>([]);
  const [editAddressIndex, setEditAddressIndex] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /* ─── Rewards state ─── */
  const [rewardCatalog, setRewardCatalog] = useState<any[]>([]);
  const [rewardLoading, setRewardLoading] = useState(false);
  const [redeemedVouchers, setRedeemedVouchers] = useState<{code:string;title:string;exp:string;cost:number}[]>([]);
  const [redeemPending, setRedeemPending] = useState<string|null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string|null>(null);
  const [redeemingId, setRedeemingId] = useState<number|null>(null);

  /* ─── Cancel order state ─── */
  const [cancelingId, setCancelingId] = useState<string|null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string|null>(null);

  /* ─── Confirm delivery state ─── */
  const [confirmDeliveryId, setConfirmDeliveryId] = useState<string|null>(null);
  const [deliveryPhoto, setDeliveryPhoto] = useState<string|null>(null);
  const [confirmingDelivery, setConfirmingDelivery] = useState(false);
  const deliveryPhotoRef = useRef<HTMLInputElement>(null);

  /* ─── Student Registration state ─── */
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [studentForm, setStudentForm] = useState({ school: '', studentId: '' });
  const [studentPhoto, setStudentPhoto] = useState<string|null>(null);
  const studentPhotoRef = useRef<HTMLInputElement>(null);
  const [studentSubmitting, setStudentSubmitting] = useState(false);

  /* ─── Change password state ─── */
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwShow, setPwShow] = useState({ current: false, next: false, confirm: false });
  const [pwLoading, setPwLoading] = useState(false);

  /* ─── Upload Payment Proof state ─── */
  const [uploadProofId, setUploadProofId] = useState<string|null>(null);
  const [proofPhoto, setProofPhoto] = useState<string|null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const proofPhotoRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setActiveTab(tabParam); }, [tabParam]);
  
  // Refresh orders from backend dynamically when entering the orders tab
  useEffect(() => {
    if (activeTab === 'orders' || activeTab === 'spending') {
      fetchOrders();
    }
  }, [activeTab, fetchOrders]);
  useEffect(() => {
    if (user) {
      setForm({ name: user.name, phone: user.phone, email: user.email, dob: user.dob || '' });
      setAddresses(user.addresses || []);
    }
  }, [user]);

  // Fetch reward catalog từ DB
  useEffect(() => {
    setRewardLoading(true);
    voucherApi.getRewards().then(({ data }) => {
      if (Array.isArray(data)) setRewardCatalog(data);
      setRewardLoading(false);
    });
  }, []);

  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();
  const MONTHS = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];

  const monthlySpend = useMemo(() => {
    const arr = Array(12).fill(0);
    orders.filter(o => o.status !== 'cancelled').forEach(o => {
      const d = parseDate(o.date);
      if (d && d.getFullYear() === curYear) arr[d.getMonth()] += o.total;
    });
    return arr;
  }, [orders, curYear]);

  const thisMonth = monthlySpend[curMonth];
  const lastMonth = curMonth > 0 ? monthlySpend[curMonth - 1] : 0;
  const yearTotal = monthlySpend.reduce((a, b) => a + b, 0);
  const paidOrders = orders.filter(o => o.status !== 'cancelled');
  const avgOrder = paidOrders.length ? Math.round(yearTotal / paidOrders.length) : 0;
  const monthDiff = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth * 100) : null;

  if (!user) return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>👤</div>
      <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Vui lòng đăng nhập</div>
      <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>Để xem hồ sơ cá nhân và lịch sử đơn hàng</div>
      <button onClick={() => setLoginOpen(true)} className="btn-primary" style={{ padding: '13px 40px', fontSize: 15, borderRadius: 14 }}>Đăng nhập ngay</button>
    </div>
  );

  const tabs = [
    { id: 'info',     label: 'Thông tin',  icon: <User size={14} /> },
    { id: 'spending', label: 'Tiêu dùng',  icon: <TrendingUp size={14} /> },
    { id: 'orders',   label: 'Đơn hàng',   icon: <Package size={14} /> },
    { id: 'favorites',label: 'Yêu thích',  icon: <Heart size={14} /> },
    { id: 'rewards',  label: 'Đổi điểm',   icon: <Sparkles size={14} /> },
    { id: 'vouchers', label: 'Ưu đãi',     icon: <Gift size={14} /> },
    { id: 'warranty', label: 'Bảo hành',   icon: <ShieldCheck size={14} /> },
  ];

  /* ─── Cancel order ─── */
  const handleCancelOrder = async (orderId: string) => {
    setCancelingId(orderId);
    setConfirmCancel(null);
    // Order ID trong frontend là "HKL-123" → backend cần số "123"
    const dbId = orderId.replace(/^HKL-/i, '');
    const { error } = await orderApi.cancel(dbId, String(user?.id ?? ''), 'Khách hàng tự hủy');
    setCancelingId(null);
    if (error) {
      notify('Hủy đơn thất bại: ' + error, 'error');
    } else {
      updateOrderStatus(orderId, 'cancelled');
      notify('Đã hủy đơn hàng #' + orderId + ' thành công', 'warning');
    }
  };

  /* ─── Confirm delivery ─── */
  const handleConfirmDelivery = async () => {
    if (!confirmDeliveryId || !deliveryPhoto) return;
    setConfirmingDelivery(true);
    const dbId = confirmDeliveryId.replace(/^HKL-/i, '');
    const { error, data } = await orderApi.confirmDelivery(dbId, deliveryPhoto);
    setConfirmingDelivery(false);
    if (error) {
      notify('Xác nhận thất bại: ' + error, 'error');
    } else {
      updateOrderStatus(confirmDeliveryId, 'delivered');
      setConfirmDeliveryId(null);
      setDeliveryPhoto(null);
      notify(data?.message || '✅ Đã xác nhận nhận hàng thành công!');
    }
  };

  /* ─── Upload payment proof ─── */
  const handleUploadProof = async () => {
    if (!uploadProofId || !proofPhoto) return;
    setUploadingProof(true);
    const dbId = uploadProofId.replace(/^HKL-/i, '');
    const { error, data } = await orderApi.uploadPaymentProof(dbId, proofPhoto);
    setUploadingProof(false);
    if (error) {
      notify('Tải ảnh minh chứng thất bại: ' + error, 'error');
    } else {
      if (data?.auto_confirmed) {
        updateOrderStatus(uploadProofId, 'confirmed');
      }
      setUploadProofId(null);
      setProofPhoto(null);
      notify(data?.message || '✅ Gửi ảnh minh chứng thành công! Đơn hàng đang được xử lý.');
      // Có thể fetchOrders() lại để cập nhật
      fetchOrders();
    }
  };

  /* ─── Change password handler ─── */
  const handleChangePassword = async () => {
    if (!pwForm.current) { notify('Vui lòng nhập mật khẩu hiện tại', 'error'); return; }
    if (pwForm.next.length < 6) { notify('Mật khẩu mới phải có ít nhất 6 ký tự', 'error'); return; }
    if (pwForm.next !== pwForm.confirm) { notify('Xác nhận mật khẩu không khớp', 'error'); return; }
    setPwLoading(true);
    const { error, data } = await userApi.changePassword(pwForm.current, pwForm.next);
    setPwLoading(false);
    if (error) { notify(error, 'error'); return; }
    notify(data?.message || '✅ Đổi mật khẩu thành công!');
    setPwForm({ current: '', next: '', confirm: '' });
  };

  const saveProfile = async () => {
    try {
      const { data, error } = await userApi.updateProfile({ name: form.name, phone: form.phone, email: form.email, dob: form.dob });
      if (error) {
        notify(error, 'error');
        return;
      }
      setUser({ ...user, ...form } as any);
      setEditMode(false);
      notify(data?.message || 'Cập nhật thông tin thành công!');
    } catch (e: any) {
      notify('Lỗi phản hồi từ máy chủ', 'error');
    }
  };

  const handleSaveAddresses = async (newAddresses: typeof addresses) => {
    try {
      const { error } = await userApi.updateProfile({ addresses: newAddresses });
      if (error) { notify(error, 'error'); return; }
      setUser({ ...user, addresses: newAddresses } as any);
      setAddresses(newAddresses);
      notify('Cập nhật sổ địa chỉ thành công!');
    } catch (e: any) {
      notify('Lỗi lưu sổ địa chỉ', 'error');
    }
  };

  const addNewAddress = () => {
    const defaultObj = { id: Date.now().toString(), name: user?.name||'', phone: user?.phone||'', location: '', isDefault: addresses.length === 0 };
    setAddresses([...addresses, defaultObj]);
    setEditAddressIndex(addresses.length);
  };

  /* ─── Redeem voucher qua API ─── */
  const handleRedeem = (item: any) => {
    if (!user) { notify('Vui lòng đăng nhập!', 'error'); return; }
    if ((user.points || 0) < item.point_cost) { notify('Không đủ điểm để đổi!', 'error'); return; }
    if (redeemedVouchers.find(v => v.code === item.code)) { notify('Bạn đã đổi voucher này rồi!', 'warning'); return; }
    setRedeemPending(item.code);
  };

  const confirmRedeem = async (item: any) => {
    if (!user) return;
    setRedeemingId(item.id);
    setRedeemPending(null);
    const { data, error } = await voucherApi.redeem(item.id);
    setRedeemingId(null);
    if (error) { notify(error, 'error'); return; }
    // Cập nhật điểm local
    setUser({ ...user, points: (user.points || 0) - item.point_cost } as any);
    const voucherCode = data?.voucher_code || item.code;
    setRedeemedVouchers(prev => [{ code: voucherCode, title: item.title, exp: item.expires_at || '', cost: item.point_cost }, ...prev]);
    setRedeemSuccess(item.code);
    notify(`Đổi thành công! Mã ${voucherCode} đã được thêm vào Ưu đãi của bạn ✨`);
    setTimeout(() => setRedeemSuccess(null), 3000);
  };

  // Nén ảnh xuống kích thước phù hợp trước khi lưu
  const compressImage = (file: File, maxWidth = 400, quality = 0.8): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width, h = img.height;
          if (w > maxWidth) { h = Math.round(h * maxWidth / w); w = maxWidth; }
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = ev.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { notify('Ảnh quá lớn (tối đa 8MB)', 'error'); return; }
    notify('Đang xử lý ảnh...', 'warning');
    const compressed = await compressImage(file);
    setUser({ ...user, avatar: compressed } as any);
    const { error } = await userApi.updateProfile({ avatar: compressed });
    if (error) {
      notify('Lỗi lưu ảnh: ' + error, 'error');
    } else {
      notify('Đã cập nhật ảnh đại diện thành công!');
    }
  };

  const avatar = (user as any).avatar as string | undefined;

  return (
    <div className="up-root" style={{ maxWidth: 1040, margin: '0 auto', padding: '0 0 60px' }}>
      <style>{`
        .up-root { }

        /* ── Hero Banner ── */
        .up-hero {
          position: relative;
          background: linear-gradient(135deg, var(--primary) 0%, #991b1b 60%, #7c3aed 100%);
          padding: 32px 28px 80px;
          overflow: hidden;
        }
        .up-hero::before {
          content: '';
          position: absolute; inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='30' cy='30' r='20' fill='none' stroke='%23ffffff08' stroke-width='1'/%3E%3C/svg%3E") repeat;
        }
        .up-hero-bg-circle {
          position: absolute; border-radius: 50%;
          background: rgba(255,255,255,0.06);
        }

        /* ── Profile Card (overlapping hero) ── */
        .up-profile-card {
          background: var(--card);
          border-radius: 24px;
          border: 1px solid var(--border);
          box-shadow: 0 8px 40px rgba(0,0,0,0.12);
          margin: -54px 20px 0;
          padding: 24px 26px 22px;
          position: relative;
          z-index: 2;
        }

        /* ── Stats ── */
        .up-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin: 18px 20px 0; }
        .up-stat-card {
          background: var(--card);
          border-radius: 18px;
          border: 1px solid var(--border);
          padding: 18px 14px;
          text-align: center;
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: default;
        }
        .up-stat-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }

        /* ── Tabs ── */
        .up-tabbar {
          display: flex;
          margin: 20px 20px 0;
          background: var(--card);
          border-radius: 16px;
          border: 1px solid var(--border);
          padding: 6px;
          overflow-x: auto;
          gap: 4px;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        .up-tabbar::-webkit-scrollbar { display: none; }
        .up-tab-btn {
          flex-shrink: 0;
          padding: 9px 16px;
          border-radius: 11px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: var(--text2);
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .up-tab-btn.active {
          background: var(--primary);
          color: #fff;
          box-shadow: 0 4px 12px rgba(220,38,38,0.3);
        }
        .up-tab-btn:hover:not(.active) { background: var(--hover); color: var(--text); }

        /* ── Tab Content ── */
        .up-content { margin: 16px 20px 0; }

        /* ── Form ── */
        .up-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:0 24px; }
        .up-field-label {
          font-size: 11px; font-weight: 700; color: var(--text3);
          text-transform: uppercase; letter-spacing: 0.7px;
          margin-bottom: 6px; display: block;
        }
        .up-field-value {
          font-size: 14px; font-weight: 500; color: var(--text);
          padding: 11px 14px; background: var(--card2);
          border-radius: 12px; border: 1px solid var(--border);
          min-height: 44px; display: flex; align-items: center;
        }

        /* ── Order card ── */
        .up-order-card {
          background: var(--card);
          border-radius: 18px;
          border: 1px solid var(--border);
          padding: 18px 20px;
          margin-bottom: 12px;
          transition: box-shadow 0.2s;
        }
        .up-order-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); }

        /* ── Spend summary ── */
        .up-spend-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }

        /* ── Voucher ── */
        .up-voucher-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:12px; }
        .up-voucher-card {
          position: relative; overflow: hidden;
          border-radius: 18px; padding: 20px;
          border: 1.5px solid var(--border);
          background: var(--card);
        }
        .up-voucher-card::before {
          content: '';
          position: absolute; top: 0; left: 0;
          width: 5px; height: 100%;
        }

        /* ── Rewards ── */
        .up-reward-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:14px; }
        .up-reward-card {
          position: relative; overflow: hidden;
          border-radius: 18px; padding: 22px;
          border: 1.5px solid var(--border);
          background: var(--card);
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: default;
        }
        .up-reward-card:hover { transform: translateY(-3px); box-shadow: 0 8px 32px rgba(0,0,0,0.1); }
        .up-reward-card.redeemed { opacity: 0.55; filter: grayscale(0.4); }
        .up-reward-card.success-flash {
          animation: rewardFlash 0.6s ease;
        }
        @keyframes rewardFlash {
          0%   { box-shadow: 0 0 0 0 rgba(16,185,129,.7); }
          70%  { box-shadow: 0 0 0 16px rgba(16,185,129,0); }
          100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); }
        }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .up-stats { grid-template-columns:repeat(2,1fr); }
          .up-spend-grid { grid-template-columns:repeat(2,1fr); }
        }
        @media (max-width: 640px) {
          .up-hero { padding: 24px 16px 68px; }
          .up-profile-card {
            margin: -50px 10px 0;
            padding: 20px 16px;
            border-radius: 20px;
          }
          /* Stack avatar + info vertically on mobile */
          .up-profile-card > div:first-child {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center;
            gap: 14px !important;
          }
          /* Center the tags row */
          .up-profile-card > div:first-child > div:nth-child(2) > div:last-child {
            justify-content: center !important;
          }
          /* Full-width points box */
          .up-profile-card > div:first-child > div:last-child {
            width: 100%;
          }
          .up-stats { grid-template-columns:repeat(2,1fr); gap:8px; margin: 12px 10px 0; }
          .up-stat-card { padding: 14px 10px; border-radius: 14px; }
          .up-stat-card > div:first-child { width: 38px !important; height: 38px !important; border-radius: 12px !important; margin-bottom: 8px !important; }
          .up-stat-card > div:nth-child(2) { font-size: 18px !important; }
          .up-tabbar { margin: 12px 10px 0; padding: 5px; border-radius: 14px; }
          .up-content { margin: 12px 10px 0; }
          .up-form-grid { grid-template-columns: 1fr !important; }
          .up-spend-grid { grid-template-columns: 1fr !important; }
          .up-voucher-grid { grid-template-columns: 1fr !important; }
          .up-reward-grid { grid-template-columns: 1fr !important; }
          .up-order-card { padding: 14px; border-radius: 14px; }
        }
        @media (max-width: 420px) {
          .up-hero { padding: 20px 14px 60px; }
          .up-profile-card { margin: -44px 8px 0; padding: 16px 14px; }
          .up-stats { margin: 10px 8px 0; gap: 6px; }
          .up-tabbar { margin: 10px 8px 0; }
          .up-tab-btn { padding: 8px 10px; font-size: 12px; }
          .up-tab-btn span.tab-label { display: none; }
          .up-content { margin: 10px 8px 0; }
        }
      `}</style>

      {/* ── HERO BANNER ── */}
      <div className="up-hero">
        <div className="up-hero-bg-circle" style={{ width: 300, height: 300, top: -100, right: -80 }} />
        <div className="up-hero-bg-circle" style={{ width: 160, height: 160, bottom: -40, left: 40 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: 1 }}>
            ⚡ HKL STORE
          </div>
          <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Hồ sơ cá nhân</div>
        </div>
      </div>

      {/* ── PROFILE CARD (overlap banner) ── */}
      <div className="up-profile-card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18, flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 88, height: 88, borderRadius: 24, overflow: 'hidden', cursor: 'pointer',
              background: avatar ? '#000' : 'linear-gradient(135deg,var(--primary),#f97316)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 34, color: '#fff', fontWeight: 800,
              border: '3px solid var(--primary)', position: 'relative',
              boxShadow: '0 0 0 4px var(--primary-bg)',
            }}
              onClick={() => fileRef.current?.click()}
              onMouseEnter={e => { const ov = e.currentTarget.querySelector('.av-ov') as HTMLElement; if (ov) ov.style.opacity = '1'; }}
              onMouseLeave={e => { const ov = e.currentTarget.querySelector('.av-ov') as HTMLElement; if (ov) ov.style.opacity = '0'; }}>
              {avatar ? <img src={avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : user.name[0]}
              <div className="av-ov" style={{
                position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: 0, transition: 'opacity 0.2s',
              }}><Camera size={22} color="#fff" /></div>
            </div>
            <button onClick={() => fileRef.current?.click()} style={{
              position: 'absolute', bottom: -4, right: -4, width: 28, height: 28,
              borderRadius: 9, background: 'var(--primary)', border: '2.5px solid var(--card)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff',
            }}><Camera size={12} /></button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatar} />
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 4, lineHeight: 1.2 }}>{user.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 10 }}>
              {user.email}
              {user.phone && <> • {user.phone}</>}
            </div>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              <span style={{
                background: 'linear-gradient(135deg,var(--primary-bg),rgba(220,38,38,0.08))',
                color: 'var(--primary)', padding: '4px 12px', borderRadius: 20,
                fontSize: 12, fontWeight: 700, border: '1px solid var(--primary-border)',
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}>
                <Crown size={11} /> {user.rank}
              </span>
              {user.isStudent && (
                <span style={{
                  background: 'rgba(16,185,129,0.1)', color: 'var(--green)',
                  padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                  border: '1px solid rgba(16,185,129,0.25)',
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                }}>
                  <GraduationCap size={11} /> HKL-Student
                </span>
              )}
            </div>
          </div>

          {/* Points */}
          <div style={{
            background: 'linear-gradient(135deg,var(--primary-bg),transparent)',
            border: '1px solid var(--primary-border)',
            borderRadius: 16, padding: '14px 18px', textAlign: 'center', flexShrink: 0,
          }}>
            <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700, letterSpacing: 0.5, marginBottom: 4, textTransform: 'uppercase' }}>Điểm tích lũy</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>{user.points.toLocaleString('vi-VN')}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>điểm</div>
          </div>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="up-stats">
        {[
          { label: 'Đơn hàng', value: orders.length, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <ShoppingBag size={20} /> },
          { label: 'Điểm thưởng', value: user.points.toLocaleString(), color: 'var(--green)', bg: 'rgba(16,185,129,0.1)', icon: <Star size={20} /> },
          { label: 'Hạng thành viên', value: user.rank, color: 'var(--primary)', bg: 'var(--primary-bg)', icon: <Award size={20} /> },
          { label: 'Yêu thích', value: favorites.length, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', icon: <Heart size={20} /> },
        ].map((s, i) => (
          <div key={i} className="up-stat-card">
            <div style={{
              width: 44, height: 44, borderRadius: 14, background: s.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: s.color, margin: '0 auto 10px',
            }}>{s.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: s.color, lineHeight: 1.2, marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── TABS ── */}
      <div className="up-tabbar">
        {tabs.map(t => (
          <button key={t.id} className={`up-tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => {
              if (t.id === 'warranty') {
                navigate('/warranty');
              } else {
                setActiveTab(t.id);
              }
            }}>
            {t.icon}
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </div>

      {/* ── CONTENT ── */}
      <div className="up-content">

        {/* TAB: Thông tin */}
        {activeTab === 'info' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }} className="animate-fadeIn info-grid">
            <style>{`.info-grid { } @media(max-width:820px){ .info-grid { grid-template-columns:1fr !important; } }`}</style>

            {/* LEFT COLUMN: Form + Address Book */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Form */}
              <div style={{ background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)', padding: 26 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 2 }}>Thông tin cá nhân</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>Cập nhật hồ sơ của bạn</div>
                </div>
                <button onClick={() => editMode ? saveProfile() : setEditMode(true)}
                  className={editMode ? 'btn-primary' : 'btn-ghost'}
                  style={{ padding: '9px 18px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                  {editMode ? <><Save size={14} /> Lưu</>  : <><Edit3 size={14} /> Chỉnh sửa</>}
                </button>
              </div>

              <div className="up-form-grid">
                {[
                  { label: 'Họ và tên', key: 'name', type: 'text', icon: <User size={18} color="var(--primary)" /> },
                  { label: 'Số điện thoại', key: 'phone', type: 'tel', icon: <Smartphone size={18} color="#10b981" /> },
                  { label: 'Email', key: 'email', type: 'email', icon: <Mail size={18} color="#8b5cf6" /> },
                  { label: 'Ngày sinh', key: 'dob', type: 'date', icon: <Cake size={18} color="#f59e0b" /> },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: 18 }}>
                    <label className="up-field-label">{f.label}</label>
                    {editMode ? (
                      <input type={f.type} value={form[f.key as keyof typeof form]}
                        onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                        className="input-field" />
                    ) : (
                      <div className="up-field-value">
                        <span style={{ marginRight: 8, fontSize: 16 }}>{f.icon}</span>
                        {f.key === 'dob' && (form.dob || (user as any).dob)
                          ? new Date((form.dob || (user as any).dob)).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
                          : (user as any)[f.key] || '—'}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {user.joinDate && (
                <div style={{ marginTop: 8, paddingTop: 16, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={13} /> Thành viên từ: <strong style={{ color: 'var(--text2)' }}>{user.joinDate}</strong>
                </div>
              )}
            </div>

            {/* Sổ địa chỉ */}
            <div style={{ background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)', padding: 26, marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 16, fontWeight: 800 }}>Sổ địa chỉ nhận hàng</div>
                <button onClick={addNewAddress} className="btn-ghost" style={{ padding: '6px 12px', fontSize: 13, borderRadius: 8 }}>+ Thêm địa chỉ mới</button>
              </div>

              {addresses.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 14, padding: '20px 0' }}>
                  Bạn chưa có địa chỉ lưu sẵn nào
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {addresses.map((addr, idx) => (
                    <div key={addr.id} style={{ border: `1.5px solid ${addr.isDefault ? 'var(--primary)' : 'var(--border)'}`, padding: 16, borderRadius: 12, position: 'relative', background: addr.isDefault ? 'var(--primary-bg)' : 'transparent' }}>
                      {editAddressIndex === idx ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <input className="input-field" placeholder="Họ và tên người nhận" value={addr.name} onChange={e => { const a = [...addresses]; a[idx].name = e.target.value; setAddresses(a); }} />
                          <input className="input-field" placeholder="Số điện thoại" value={addr.phone} onChange={e => { const a = [...addresses]; a[idx].phone = e.target.value; setAddresses(a); }} />
                          <AddressSelect 
                            className="input-field" 
                            value={addr.location} 
                            onChange={(val) => { const a = [...addresses]; a[idx].location = val; setAddresses(a); }} 
                          />
                          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                            <input type="checkbox" checked={addr.isDefault} onChange={e => {
                              const a = [...addresses];
                              if (e.target.checked) a.forEach(x => x.isDefault = false);
                              a[idx].isDefault = e.target.checked;
                              setAddresses(a);
                            }} /> Đặt làm địa chỉ mặc định
                          </label>
                          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                            <button className="btn-primary" style={{ padding: '6px 16px', borderRadius: 8, fontSize: 13 }} onClick={() => { setEditAddressIndex(null); handleSaveAddresses(addresses); }}>Lưu địa chỉ</button>
                            <button className="btn-ghost" style={{ padding: '6px 16px', borderRadius: 8, fontSize: 13 }} onClick={() => { setAddresses(user.addresses || []); setEditAddressIndex(null); }}>Hủy</button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          {addr.isDefault && <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 4, background: 'var(--primary)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}><Check size={12} /> Mặc định</div>}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ fontWeight: 800, fontSize: 15 }}>{addr.name}</span>
                            <span style={{ color: 'var(--text3)' }}>|</span>
                            <span style={{ color: 'var(--text2)', fontWeight: 600 }}>{addr.phone}</span>
                          </div>
                          <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 12 }}>{addr.location}</div>
                          <div style={{ display: 'flex', gap: 12 }}>
                            <button className="text-primary" onClick={() => setEditAddressIndex(idx)} style={{ fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: 0 }}>Sửa</button>
                            <button className="text-red" onClick={() => {
                              if(confirm('Xóa địa chỉ này?')) {
                                const a = addresses.filter((_, i) => i !== idx);
                                if(addr.isDefault && a.length) a[0].isDefault = true;
                                setAddresses(a);
                                handleSaveAddresses(a);
                              }
                            }} style={{ fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: 0, color: 'var(--primary)' }}>Xóa</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Đổi mật khẩu */}
            <div style={{ background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)', padding: 26, marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>Đổi mật khẩu</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>Bảo vệ tài khoản của bạn</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {([
                  { key: 'current' as const, label: 'Mật khẩu hiện tại' },
                  { key: 'next'    as const, label: 'Mật khẩu mới' },
                  { key: 'confirm' as const, label: 'Xác nhận mật khẩu mới' },
                ]).map(f => (
                  <div key={f.key}>
                    <label className="up-field-label">{f.label}</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={pwShow[f.key] ? 'text' : 'password'}
                        value={pwForm[f.key]}
                        onChange={e => setPwForm({ ...pwForm, [f.key]: e.target.value })}
                        placeholder={f.key === 'current' ? 'Nhập mật khẩu hiện tại...' : f.key === 'next' ? 'Tối thiểu 6 ký tự...' : 'Nhập lại mật khẩu mới...'}
                        className="input-field"
                        style={{ paddingRight: 42 }}
                      />
                      <button
                        type="button"
                        onClick={() => setPwShow(s => ({ ...s, [f.key]: !s[f.key] }))}
                        style={{
                          position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                          background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', padding: 0, display: 'flex',
                        }}
                      >
                        {pwShow[f.key]
                          ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                          : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        }
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  onClick={handleChangePassword}
                  disabled={pwLoading}
                  className="btn-primary"
                  style={{ padding: '11px 0', borderRadius: 12, fontSize: 14, fontWeight: 700, marginTop: 4, opacity: pwLoading ? 0.7 : 1 }}
                >
                  {pwLoading ? 'Đang xử lý...' : '🔐 Cập nhật mật khẩu'}
                </button>
              </div>
            </div>

            </div>

            {/* Sidebar: Membership card + info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <MemberCard user={user} />

              <div style={{ background: 'var(--card)', borderRadius: 18, border: '1px solid var(--border)', padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Star size={14} color="var(--gold)" /> Đặc quyền thành viên
                </div>
                {[
                  { icon: <Gift size={18} strokeWidth={2.5} color="var(--primary)" />, text: 'Giảm thêm đến 10% khi mua', highlight: 'HKL-Student' },
                  { icon: <CreditCard size={18} strokeWidth={2.5} color="#3b82f6" />, text: 'Tích điểm đổi quà mỗi đơn', highlight: '' },
                  { icon: <Rocket size={18} strokeWidth={2.5} color="#8b5cf6" />, text: 'Ưu tiên giao hàng nhanh', highlight: '' },
                  { icon: <Phone size={18} strokeWidth={2.5} color="#ec4899" />, text: 'Hỗ trợ ưu tiên 24/7', highlight: '' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--card2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.icon}
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text2)', flex: 1, fontWeight: 500 }}>{item.text}</span>
                    {item.highlight && <span style={{ fontSize: 10, background: 'rgba(16,185,129,0.12)', color: 'var(--green)', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>{item.highlight}</span>}
                  </div>
                ))}
              </div>

              {!user.isStudent && (
                <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.02))', borderRadius: 18, border: '1px solid rgba(16,185,129,0.2)', padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <GraduationCap size={22} color="#10b981" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>HKL-Student</div>
                      <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>Chưa đăng ký</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.5 }}>
                    Đăng ký thẻ HSSV để nhận thêm các ưu đãi độc quyền: giảm thêm 10%, mã Freeship,...
                  </div>
                  <button onClick={() => setStudentModalOpen(true)} style={{ width: '100%', padding: '10px 0', borderRadius: 10, background: 'var(--green)', border: 'none', color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <ArrowUpRight size={16} /> Đăng ký ngay
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: Tiêu dùng */}
        {activeTab === 'spending' && (
          <div className="animate-fadeIn">
            <div className="up-spend-grid" style={{ marginBottom: 16 }}>
              {[
                { label: `Tháng ${curMonth + 1}/${curYear}`, value: formatPrice(thisMonth), color: 'var(--primary)', diff: monthDiff !== null ? monthDiff : null, icon: <BarChart2 size={18} /> },
                { label: `Cả năm ${curYear}`, value: formatPrice(yearTotal), color: 'var(--green)', sub: `${paidOrders.length} đơn hoàn thành`, icon: <TrendingUp size={18} /> },
                { label: 'Trung bình / đơn', value: formatPrice(avgOrder), color: '#f59e0b', sub: 'Giá trị TB mỗi đơn', icon: <Award size={18} /> },
              ].map((s, i) => (
                <div key={i} style={{
                  background: 'var(--card)', borderRadius: 18,
                  border: `1px solid var(--border)`, padding: 22, position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color, borderRadius: '18px 18px 0 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>{s.label}</div>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>{s.icon}</div>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: s.color, lineHeight: 1.2 }}>{s.value}</div>
                  {s.diff !== null && s.diff !== undefined ? (
                    <div style={{ fontSize: 12, marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, color: s.diff >= 0 ? 'var(--primary)' : 'var(--green)' }}>
                      {s.diff >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      {Math.abs(s.diff).toFixed(0)}% so với tháng trước
                    </div>
                  ) : (
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>{(s as any).sub}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Chart */}
            <div style={{ background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)', padding: 24, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>Chi tiêu theo tháng</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 3 }}>Năm {curYear}</div>
                </div>
                <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text2)', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: '#f97316', display: 'inline-block' }} /> Tháng này
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--primary)', opacity: 0.7, display: 'inline-block' }} /> Tháng khác
                  </span>
                </div>
              </div>
              {yearTotal === 0
                ? <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)', fontSize: 14 }}>
                    <div style={{ fontSize: 40, marginBottom: 10 }}>📊</div>
                    Chưa có dữ liệu chi tiêu năm {curYear}
                  </div>
                : <BarChart data={monthlySpend} labels={MONTHS} />
              }
            </div>

            {/* Recent transactions */}
            {orders.length > 0 && (
              <div style={{ background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)', padding: 24 }}>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 18 }}>⚡ Giao dịch gần đây</div>
                {[...orders]
                  .sort((a, b) => (parseDate(b.date)?.getTime() || 0) - (parseDate(a.date)?.getTime() || 0))
                  .slice(0, 5)
                  .map((o, i, arr) => {
                    const s = getStatusLabel(o.status);
                    return (
                      <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', position: 'relative' }}>
                            {o.items.slice(0, 3).map((it, idx) => (
                              <img key={idx} src={it.image || ''} alt="" style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 10, background: 'var(--card2)', border: '1.5px solid var(--border)', marginLeft: idx > 0 ? -15 : 0, zIndex: 3 - idx, flexShrink: 0 }} onError={e => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="%23999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"%3E%3Cpath d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"%3E%3C/path%3E%3Cpolyline points="3.27 6.96 12 12.01 20.73 6.96"%3E%3C/polyline%3E%3Cline x1="12" y1="22.08" x2="12" y2="12"%3E%3C/line%3E%3C/svg%3E'; }} />
                            ))}
                            {o.items.length > 3 && <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--card2)', border: '1.5px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, marginLeft: -15, zIndex: 0, color: 'var(--text2)' }}>+{o.items.length - 3}</div>}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.items[0]?.name} {o.items.length > 1 ? `và ${o.items.length - 1} sản phẩm khác` : ''}</div>
                            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>#{o.id} • {o.date}</div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(o.total)}</div>
                          <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: `${s.color}18`, color: s.color, fontWeight: 700, display: 'inline-block', marginTop: 3 }}>{s.text}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* TAB: Đơn hàng */}
        {activeTab === 'orders' && (
          <div className="animate-fadeIn">
            {orders.length === 0
              ? <div style={{ textAlign: 'center', padding: 70, background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 52, marginBottom: 14 }}>📦</div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Chưa có đơn hàng nào</div>
                  <div style={{ fontSize: 13, color: 'var(--text3)' }}>Hãy mua sắm để bắt đầu nhé!</div>
                </div>
              : orders.map((o, i) => {
                  const s = getStatusLabel(o.status);
                  return (
                    <div key={o.id} className="up-order-card" style={{ animation: `slideUp 0.4s ease ${i * 0.06}s both` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 800 }}>Đơn hàng <span style={{ color: 'var(--primary)' }}>#{o.id}</span></div>
                          <div style={{ fontSize: 12, color: 'var(--text3)' }}>Đặt ngày {o.date}</div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '5px 14px', borderRadius: 20, background: `${s.color}15`, color: s.color, fontSize: 12, fontWeight: 800, border: `1px solid ${s.color}30` }}>
                            {s.text}
                          </span>
                        </div>
                      </div>

                      {/* Danh sách sản phẩm chi tiết với hình ảnh */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                        {o.items.map((it, idx) => (
                          <div key={idx} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', background: 'var(--card2)', borderRadius: 12, border: '1px solid var(--border)' }}>
                            <img src={it.image || ''} alt={it.name} style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 8, background: '#fff', border: '1px solid var(--border)' }} onError={e => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="%23999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"%3E%3Cpath d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"%3E%3C/path%3E%3C/svg%3E'; }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{it.name}</div>
                              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Số lượng: <b>{it.qty}</b> × {formatPrice(it.price)}</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px dashed var(--border)', paddingTop: 12, marginBottom: 12 }}>
                          <div style={{ fontSize: 15, fontWeight: 700 }}>Tổng tiền: <span style={{ color: 'var(--primary)', fontSize: 18, fontWeight: 900, marginLeft: 8 }}>{formatPrice(o.total)}</span></div>
                      </div>
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                          {o.address && <span>📍 {o.address}</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          {/* Nút Hủy: hiện khi status = pending hoặc confirmed */}
                          {(o.status === 'pending' || o.status === 'confirmed') && (
                            <button
                              onClick={() => setConfirmCancel(o.id)}
                              disabled={cancelingId === o.id}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                background: 'var(--primary-bg)', border: '1px solid var(--primary-border)',
                                borderRadius: 10, padding: '7px 14px', cursor: 'pointer',
                                color: 'var(--primary)', fontSize: 12, fontWeight: 700,
                                opacity: cancelingId === o.id ? 0.5 : 1, transition: 'all 0.2s',
                              }}
                              onMouseEnter={e => { if (cancelingId !== o.id) { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary)'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; } }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-bg)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--primary)'; }}
                            >
                              {cancelingId === o.id ? '⏳ Đang hủy...' : '✕ Hủy đơn'}
                            </button>
                          )}
                          {/* Xác nhận đã nhận hàng khi đang shipping */}
                          {o.status === 'shipping' && (
                            <button
                              onClick={() => { setConfirmDeliveryId(o.id); setDeliveryPhoto(null); }}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
                                borderRadius: 10, padding: '7px 14px', cursor: 'pointer',
                                color: '#10b981', fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
                              }}
                              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#10b981'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(16,185,129,0.1)'; (e.currentTarget as HTMLButtonElement).style.color = '#10b981'; }}
                            >
                              📦 Xác nhận đã nhận hàng
                            </button>
                          )}
                          {/* Nộp ảnh minh chứng chuyển khoản (chỉ khi SePay CHƯA xác nhận) */}
                          {o.status === 'pending' && (o as any).payment_status !== 'paid' && ((o.payment_method || o.payment || '').toLowerCase().includes('chuyển khoản') || ['transfer', 'qr', 'bank', 'momo', 'zalopay'].includes((o.payment_method || o.payment || '').toLowerCase())) && (
                            <button
                              onClick={() => { setUploadProofId(o.id); setProofPhoto(null); }}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)',
                                borderRadius: 10, padding: '7px 14px', cursor: 'pointer',
                                color: '#3b82f6', fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
                              }}
                              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#3b82f6'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(59,130,246,0.1)'; (e.currentTarget as HTMLButtonElement).style.color = '#3b82f6'; }}
                            >
                              🖼 Gửi minh chứng CK
                            </button>
                          )}
                          <button onClick={() => navigate(`/track/${o.id}`)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#3b82f610', border: '1px solid #3b82f630', borderRadius: 10, padding: '7px 14px', cursor: 'pointer', color: 'var(--blue, #3b82f6)', fontSize: 12, fontWeight: 700, transition: 'all 0.2s' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#3b82f6'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#3b82f610'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--blue, #3b82f6)'; }}>
                            <MapPin size={12} /> Theo dõi
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
            }
          </div>
        )}

        {/* ── Modal xác nhận hủy đơn ── */}
        {confirmCancel && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20, animation: 'fadeIn .15s ease',
          }} onClick={(e) => { if (e.target === e.currentTarget) setConfirmCancel(null); }}>
            <div style={{
              background: 'var(--card)', borderRadius: 22, padding: '30px 28px',
              maxWidth: 400, width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
              border: '1.5px solid var(--border)', animation: 'slideUp .2s ease',
            }}>
              <div style={{ fontSize: 44, textAlign: 'center', marginBottom: 14 }}>⚠️</div>
              <div style={{ fontSize: 17, fontWeight: 900, textAlign: 'center', marginBottom: 8 }}>Xác nhận hủy đơn hàng</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', textAlign: 'center', lineHeight: 1.7, marginBottom: 6 }}>
                Bạn có chắc muốn hủy đơn hàng <strong style={{ color: 'var(--primary)' }}>#{confirmCancel}</strong>?
              </div>
              <div style={{ fontSize: 12, color: 'var(--primary)', background: 'var(--primary-bg)', borderRadius: 10, padding: '10px 14px', textAlign: 'center', marginBottom: 22, border: '1px solid var(--primary-border)' }}>
                ⚡ Lưu ý: Không thể hủy sau khi đơn vị vận chuyển đã lấy hàng
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setConfirmCancel(null)}
                  style={{ flex: 1, padding: '13px 0', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'var(--text2)', transition: 'all .15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--primary)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; }}
                >
                  Giữ lại
                </button>
                <button
                  onClick={() => handleCancelOrder(confirmCancel)}
                  style={{ flex: 1, padding: '13px 0', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,var(--primary),#f97316)', color: '#fff', cursor: 'pointer', fontWeight: 800, fontSize: 14, boxShadow: '0 4px 16px rgba(215,0,24,.3)', transition: 'all .15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 24px rgba(215,0,24,.4)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'none'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 16px rgba(215,0,24,.3)'; }}
                >
                  Xác nhận hủy
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Modal tải ảnh minh chứng chuyển khoản ── */}
        {uploadProofId && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20, animation: 'fadeIn .15s ease',
          }} onClick={e => { if (e.target === e.currentTarget && !uploadingProof) { setUploadProofId(null); setProofPhoto(null); } }}>
            <div style={{
              background: 'var(--card)', borderRadius: 24, padding: '28px 26px',
              maxWidth: 420, width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
              border: '1.5px solid var(--border)', animation: 'slideUp .2s ease',
            }}>
              <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 8 }}>🏦</div>
              <div style={{ fontSize: 17, fontWeight: 900, textAlign: 'center', marginBottom: 6 }}>Nộp minh chứng thanh toán</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', marginBottom: 20, lineHeight: 1.6 }}>
                Vui lòng tải lên ảnh chụp màn hình giao dịch chuyển khoản<br/>
                để HKL Store xác nhận đơn hàng của bạn.
              </div>

              {/* Upload ảnh */}
              <input ref={proofPhotoRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => setProofPhoto(ev.target?.result as string);
                  reader.readAsDataURL(file);
                }}
              />

              {proofPhoto ? (
                <div style={{ position: 'relative', marginBottom: 16 }}>
                  <img src={proofPhoto} alt="Minh chứng CK" style={{
                    width: '100%', maxHeight: 220, objectFit: 'cover',
                    borderRadius: 14, border: '2px solid rgba(59,130,246,0.4)',
                  }} />
                  <button onClick={() => setProofPhoto(null)} style={{
                    position: 'absolute', top: 8, right: 8,
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff',
                    cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>✕</button>
                  <div style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(59,130,246,0.9)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6 }}>✓ Đã chọn ảnh</div>
                </div>
              ) : (
                <button onClick={() => proofPhotoRef.current?.click()} style={{
                  width: '100%', padding: '28px 0', borderRadius: 14,
                  border: '2px dashed var(--border)', background: 'var(--card2)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  cursor: 'pointer', marginBottom: 16, transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#3b82f6'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(59,130,246,0.05)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.background = 'var(--card2)'; }}>
                  <Camera size={24} color="var(--text3)" />
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text2)' }}>Nhấn để chọn ảnh</div>
                </button>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => { setUploadProofId(null); setProofPhoto(null); }}
                  disabled={uploadingProof}
                  style={{ flex: 1, padding: '13px 0', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'var(--text2)' }}>
                  Hủy bỏ
                </button>
                <button onClick={handleUploadProof} disabled={!proofPhoto || uploadingProof}
                  style={{
                    flex: 1, padding: '13px 0', borderRadius: 12, border: 'none',
                    background: !proofPhoto ? 'var(--border)' : 'linear-gradient(135deg,#3b82f6,#2563eb)',
                    color: !proofPhoto ? 'var(--text3)' : '#fff',
                    cursor: !proofPhoto ? 'not-allowed' : 'pointer',
                    fontWeight: 800, fontSize: 14,
                    boxShadow: !proofPhoto ? 'none' : '0 4px 16px rgba(59,130,246,0.35)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}>
                  {uploadingProof ? <div style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin .6s linear infinite' }}/> : 'Nộp ảnh'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Modal xác nhận đã nhận hàng ── */}
        {confirmDeliveryId && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20, animation: 'fadeIn .15s ease',
          }} onClick={e => { if (e.target === e.currentTarget && !confirmingDelivery) { setConfirmDeliveryId(null); setDeliveryPhoto(null); } }}>
            <div style={{
              background: 'var(--card)', borderRadius: 24, padding: '28px 26px',
              maxWidth: 420, width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
              border: '1.5px solid var(--border)', animation: 'slideUp .2s ease',
            }}>
              <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 8 }}>📦</div>
              <div style={{ fontSize: 17, fontWeight: 900, textAlign: 'center', marginBottom: 6 }}>Xác nhận đã nhận hàng</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', marginBottom: 20, lineHeight: 1.6 }}>
                Vui lòng chụp ảnh kiện hàng bạn nhận được<br/>
                để xác nhận với hệ thống HKL Store
              </div>

              {/* Upload ảnh */}
              <input ref={deliveryPhotoRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }}
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => setDeliveryPhoto(ev.target?.result as string);
                  reader.readAsDataURL(file);
                }}
              />

              {deliveryPhoto ? (
                <div style={{ position: 'relative', marginBottom: 16 }}>
                  <img src={deliveryPhoto} alt="Ảnh xác nhận" style={{
                    width: '100%', maxHeight: 220, objectFit: 'cover',
                    borderRadius: 14, border: '2px solid rgba(16,185,129,0.4)',
                  }} />
                  <button onClick={() => setDeliveryPhoto(null)} style={{
                    position: 'absolute', top: 8, right: 8,
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff',
                    cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>✕</button>
                  <div style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(16,185,129,0.9)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6 }}>✓ Ảnh đã chọn</div>
                </div>
              ) : (
                <button onClick={() => deliveryPhotoRef.current?.click()} style={{
                  width: '100%', padding: '28px 0', borderRadius: 14,
                  border: '2px dashed var(--border)', background: 'var(--card2)',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 10, color: 'var(--text3)',
                  transition: 'all 0.2s', marginBottom: 16,
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLButtonElement).style.color = '#10b981'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text3)'; }}
                >
                  <span style={{ fontSize: 32 }}>📷</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Chụp ảnh hoặc chọn từ thư viện</span>
                  <span style={{ fontSize: 11 }}>Ảnh kiện hàng bạn vừa nhận</span>
                </button>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button
                  onClick={() => { setConfirmDeliveryId(null); setDeliveryPhoto(null); }}
                  disabled={confirmingDelivery}
                  style={{ flex: 1, padding: '12px 0', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'var(--text2)' }}
                >Hủy</button>
                <button
                  onClick={handleConfirmDelivery}
                  disabled={!deliveryPhoto || confirmingDelivery}
                  style={{
                    flex: 1.5, padding: '12px 0', borderRadius: 12, border: 'none',
                    background: deliveryPhoto ? 'linear-gradient(135deg,#10b981,#059669)' : 'var(--border)',
                    color: '#fff', cursor: deliveryPhoto ? 'pointer' : 'not-allowed',
                    fontWeight: 800, fontSize: 14,
                    boxShadow: deliveryPhoto ? '0 4px 16px rgba(16,185,129,.35)' : 'none',
                    transition: 'all .2s', opacity: confirmingDelivery ? 0.7 : 1,
                  }}
                >
                  {confirmingDelivery ? '⏳ Đang xác nhận...' : '✅ Xác nhận nhận hàng'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Modal Đăng ký HKL Student ── */}
        {studentModalOpen && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20, animation: 'fadeIn .15s ease',
          }} onClick={e => { if (e.target === e.currentTarget && !studentSubmitting) setStudentModalOpen(false); }}>
            <div style={{
              background: 'var(--card)', borderRadius: 24, padding: '28px 26px',
              maxWidth: 420, width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
              border: '1.5px solid var(--border)', animation: 'slideUp .2s ease',
            }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--green)' }}>
                <GraduationCap size={32} strokeWidth={2.5} />
              </div>
              <div style={{ fontSize: 18, fontWeight: 900, textAlign: 'center', marginBottom: 6 }}>Đăng ký HKL-Student</div>
              <div style={{ fontSize: 13, color: 'var(--text3)', textAlign: 'center', marginBottom: 20, lineHeight: 1.6 }}>
                Vui lòng điền đầy đủ thông tin để xét duyệt.<br/>Quá trình xét duyệt có thể mất 1-2 ngày.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--text2)' }}>Tên trường đại học / THPT</label>
                  <input type="text" className="input-field" placeholder="VD: Đại học Khoa học Tự nhiên" value={studentForm.school} onChange={e => setStudentForm({...studentForm, school: e.target.value})} style={{ width: '100%', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--text2)' }}>Mã số Học sinh/Sinh viên</label>
                  <input type="text" className="input-field" placeholder="Nhập MSSV" value={studentForm.studentId} onChange={e => setStudentForm({...studentForm, studentId: e.target.value})} style={{ width: '100%', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--text2)' }}>Ảnh thẻ HSSV hoặc Căn cước (3x4)</label>
                  <input ref={studentPhotoRef} type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = ev => setStudentPhoto(ev.target?.result as string);
                      reader.readAsDataURL(file);
                    }}
                  />
                  {studentPhoto ? (
                    <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1.5px solid var(--border)', height: 120 }}>
                      <img src={studentPhoto} alt="Student Card" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button onClick={() => setStudentPhoto(null)} style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                    </div>
                  ) : (
                    <button onClick={() => studentPhotoRef.current?.click()} style={{ width: '100%', padding: '24px 0', borderRadius: 12, border: '2px dashed var(--border)', background: 'var(--card2)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transition: 'all 0.2s', color: 'var(--text3)' }}>
                      <Camera size={24} />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>Tải ảnh thẻ lên (Tối đa 5MB)</span>
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setStudentModalOpen(false)} disabled={studentSubmitting} style={{ flex: 1, padding: '12px 0', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'var(--text2)' }}>Hủy</button>
                <button
                  onClick={() => {
                    if (!studentForm.school || !studentForm.studentId || !studentPhoto) return notify('Vui lòng điền đầy đủ thông tin và tải ảnh chân dung 3x4 lên!');
                    setStudentSubmitting(true);
                    setTimeout(() => {
                      setStudentSubmitting(false);
                      setStudentModalOpen(false);
                      notify('Đã nộp hồ sơ xét duyệt thành công! Vui lòng chờ 1-2 ngày.');
                    }, 1500);
                  }}
                  disabled={studentSubmitting}
                  style={{
                    flex: 1.5, padding: '12px 0', borderRadius: 12, border: 'none',
                    background: 'var(--green)', color: '#fff',
                    cursor: studentSubmitting ? 'not-allowed' : 'pointer',
                    fontWeight: 800, fontSize: 14,
                    boxShadow: '0 4px 16px rgba(16,185,129,.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    opacity: studentSubmitting ? 0.7 : 1,
                  }}>
                  {studentSubmitting ? <div style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin .6s linear infinite' }}/> : 'Nộp hồ sơ'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Yêu thích */}
        {activeTab === 'favorites' && (
          <div className="animate-fadeIn">
            {favorites.length === 0
              ? <div style={{ textAlign: 'center', padding: 70, background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)' }}>
                  <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <HeartCrack size={40} color="var(--primary)" strokeWidth={2} />
                    </div>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Chưa có sản phẩm yêu thích</div>
                  <div style={{ fontSize: 13, color: 'var(--text3)' }}>Nhấn <Heart size={14} color="var(--primary)" fill="currentColor" style={{ verticalAlign: 'middle', margin: '0 2px' }}/> để lưu sản phẩm bạn thích</div>
                </div>
              : <div className="grid-products stagger">{favorites.map((p, i) => <ProductCard key={p.id} product={p} animDelay={i * 0.05} />)}</div>
            }
          </div>
        )}

        {/* TAB: Đổi điểm */}
        {activeTab === 'rewards' && (
          <div className="animate-fadeIn">
            {/* Điểm tổng quan */}
            <div style={{
              background: 'linear-gradient(135deg, #92400e 0%, #78350f 60%, #b45309 100%)',
              borderRadius: 20, padding: '22px 26px', marginBottom: 20,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 16,
              boxShadow: '0 8px 32px rgba(120,53,15,.3)', position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: -30, right: -30, width: 130, height: 130, borderRadius: '50%', background: 'rgba(251,191,36,.12)' }} />
              <div style={{ position: 'absolute', bottom: -40, left: 20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(251,191,36,.08)' }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 12, color: 'rgba(251,191,36,.7)', fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 }}>Số điểm hiện tại</div>
                <div style={{ fontSize: 40, fontWeight: 900, color: '#fbbf24', lineHeight: 1 }}>{(user.points || 0).toLocaleString('vi-VN')}</div>
                <div style={{ fontSize: 13, color: 'rgba(251,191,36,.6)', marginTop: 6 }}>điểm tích lũy</div>
              </div>
              <div style={{ textAlign: 'right', position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 11, color: 'rgba(251,191,36,.6)', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Tỷ lệ tích điểm</div>
                <div style={{ background: 'rgba(251,191,36,.15)', border: '1px solid rgba(251,191,36,.35)', borderRadius: 12, padding: '10px 16px' }}>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 6 }}>
                    ⭐1.000.000đ = 100điểm
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(251,191,36,.5)', marginTop: 3 }}>Tự động cộng sau mỗi đơn hàng</div>
                </div>
              </div>
            </div>

            {/* Catalog đổi điểm */}
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ticket size={18} color="var(--primary)" /> Danh mục đổi điểm
            </div>
            <div className="up-reward-grid" style={{ marginBottom: 28 }}>
              {rewardLoading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', gridColumn: '1/-1' }}>
                  <div style={{ width: 28, height: 28, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 10px' }} />
                  <div style={{ fontSize: 13, color: 'var(--text3)' }}>Đang tải danh mục...</div>
                </div>
              ) : rewardCatalog.length === 0 ? (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: 'var(--text3)' }}>Chưa có phần thưởng nào</div>
              ) : rewardCatalog.map((item: any) => {
                const alreadyOwned = redeemedVouchers.find(v => v.code === item.code);
                const canAfford = (user.points || 0) >= item.point_cost;
                const isPending = redeemPending === item.code;
                const isSuccess = redeemSuccess === item.code;
                const isRedeeming = redeemingId === item.id;
                const itemColor = item.color || 'var(--primary)';
                const itemBg = `${itemColor}12`;

                return (
                  <div key={item.code}
                    className={`up-reward-card ${alreadyOwned ? 'redeemed' : ''} ${isSuccess ? 'success-flash' : ''}`}
                    style={{ background: itemBg, border: `1.5px solid ${alreadyOwned ? 'var(--border)' : itemColor+'35'}` }}
                  >
                    <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 5, background: itemColor, borderRadius: '18px 0 0 18px' }} />
                    <div style={{ paddingLeft: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--card2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {item.icon === '🚀' ? <Rocket size={24} color={itemColor} /> :
                           item.icon === '💰' ? <Banknote size={24} color={itemColor} /> :
                           item.icon === '🎯' ? <Target size={24} color={itemColor} /> :
                           item.icon === '💳' ? <CreditCard size={24} color={itemColor} /> :
                           item.icon === '👑' ? <Crown size={24} color={itemColor} /> :
                           item.icon === '🎁' ? <Gift size={24} color={itemColor} /> :
                           <Sparkles size={24} color={itemColor} />}
                        </div>
                        <div style={{
                          background: canAfford && !alreadyOwned ? `${itemColor}20` : 'var(--card2)',
                          border: `1px solid ${canAfford && !alreadyOwned ? itemColor+'40' : 'var(--border)'}`,
                          borderRadius: 20, padding: '4px 12px',
                          fontSize: 13, fontWeight: 900,
                          color: canAfford && !alreadyOwned ? itemColor : 'var(--text3)',
                          display: 'flex', alignItems: 'center', gap: 4,
                        }}>
                          ⭐ {item.point_cost.toLocaleString()} điểm
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 15, color: itemColor, marginBottom: 4 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 3 }}>{item.description}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={11} /> HSD: <strong>{item.expires_at || 'Không giới hạn'}</strong>
                      </div>

                      {!alreadyOwned ? (
                        !isPending ? (
                          <button
                            onClick={() => handleRedeem(item)}
                            disabled={!canAfford || isRedeeming}
                            style={{
                              width: '100%', padding: '10px 0', borderRadius: 12,
                              background: canAfford ? itemColor : 'var(--card2)',
                              border: 'none', color: canAfford ? '#fff' : 'var(--text3)',
                              fontWeight: 800, fontSize: 13, cursor: canAfford ? 'pointer' : 'not-allowed',
                              transition: 'all .2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                              opacity: canAfford ? 1 : 0.6,
                            }}
                            onMouseEnter={e => { if (canAfford) (e.currentTarget as HTMLButtonElement).style.filter = 'brightness(.9)'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = 'none'; }}
                          >
                            {isRedeeming ? '⏳ Đang đổi...' : canAfford ? <><Coins size={14} /> Đổi {item.point_cost} điểm</> : <><AlertCircle size={13} /> Thiếu {(item.point_cost - (user.points||0)).toLocaleString()} điểm</>}
                          </button>
                        ) : (
                          <div style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 12, padding: '12px 14px' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>Xác nhận đổi <b style={{ color: itemColor }}>{item.point_cost} điểm</b> lấy voucher này?</div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button onClick={() => setRedeemPending(null)} style={{ flex: 1, padding: '8px', borderRadius: 9, background: 'var(--card2)', border: '1px solid var(--border)', fontWeight: 700, fontSize: 12, cursor: 'pointer', color: 'var(--text2)' }}>Hủy</button>
                              <button onClick={() => confirmRedeem(item)} style={{ flex: 2, padding: '8px', borderRadius: 9, background: itemColor, border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer', color: '#fff' }}>Xác nhận đổi!</button>
                            </div>
                          </div>
                        )
                      ) : (
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.25)',
                          borderRadius: 12, padding: '10px 14px',
                          color: 'var(--green)', fontSize: 13, fontWeight: 700,
                        }}>
                          <span style={{ fontSize: 18 }}>✅</span> Đã đổi — Xem trong Ưu đãi
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>



            {/* Lịch sử đổi điểm */}
            {redeemedVouchers.length > 0 && (
              <div style={{ background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)', padding: 24 }}>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ChevronRight size={16} color="var(--green)" /> Lịch sử đổi điểm
                </div>
                {redeemedVouchers.map((v, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 0', borderBottom: i < redeemedVouchers.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{v.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>HSD: {v.exp}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 900, color: 'var(--primary)', marginBottom: 3 }}>{v.code}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>-{v.cost.toLocaleString()} điểm</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Hướng dẫn */}
            <div style={{ marginTop: 16, padding: '16px 20px', background: 'var(--card2)', borderRadius: 16, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={14} color="var(--text3)" /> Hướng dẫn tích điểm
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { icon: <ShoppingCart size={15} color="#3b82f6" />, text: 'Mỗi đơn hàng 1.000.000đ → nhận 100 điểm tích lũy' },
                  { icon: <Ticket size={15} color="#ec4899" />, text: 'Dùng điểm đổi voucher giảm giá cho đơn sau' },
                  { icon: <Hourglass size={15} color="#f59e0b" />, text: 'Voucher có hạn sử dụng, hãy sử dụng trước khi hết hạn' },
                  { icon: <RefreshCcw size={15} color="#10b981" />, text: 'Điểm không có hạn, có thể tích lũy lâu dài' },
                ].map((item, i) => (
                  <div key={i} style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, background: 'var(--card)' }}>
                      {item.icon}
                    </div>
                    {item.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: Ưu đãi */}
        {activeTab === 'vouchers' && (
          <div className="animate-fadeIn">
            {redeemedVouchers.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Sparkles size={15} color="var(--green)" /> Voucher đã đổi điểm
                </div>
                <div className="up-voucher-grid">
                  {redeemedVouchers.map(v => (
                    <div key={v.code} className="up-voucher-card" style={{ background: 'rgba(16,185,129,.06)' }}>
                      <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 5, background: 'var(--green)', borderRadius: '18px 0 0 18px' }} />
                      <div style={{ paddingLeft: 8 }}>
                        <div style={{ marginBottom: 12 }}>
                          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)' }}>
                            <Gift size={20} strokeWidth={2.5} />
                          </div>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--green)', marginBottom: 4 }}>{v.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={10} /> HSD: {v.exp}
                        </div>
                        <div style={{
                          display: 'inline-flex', alignItems: 'center', gap: 8,
                          background: 'var(--card)', padding: '8px 16px', borderRadius: 10,
                          fontFamily: 'monospace', fontSize: 14, fontWeight: 900,
                          border: '2px dashed rgba(16,185,129,0.4)', letterSpacing: 2,
                          color: 'var(--green)', cursor: 'pointer',
                        }} onClick={() => { navigator.clipboard?.writeText(v.code); notify('Đã sao chép mã ' + v.code + '!'); }}>
                          {v.code}
                          <span style={{ fontSize: 10, fontFamily: 'sans-serif', fontWeight: 600, opacity: 0.6, letterSpacing: 0 }}>copy</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Gift size={15} color="var(--primary)" /> Voucher tặng
            </div>
            <div className="animate-fadeIn up-voucher-grid">
              {[
                { code: 'GIAM10', icon: <Target size={24} color="var(--primary)" />, title: 'Giảm 10% đơn hàng', desc: 'Áp dụng cho tất cả sản phẩm', exp: '30/04/2026', color: 'var(--primary)', bg: 'var(--primary-bg)' },
                { code: 'GIAM50K', icon: <Banknote size={24} color="var(--green)" />, title: 'Giảm 50.000đ', desc: 'Đơn tối thiểu 500.000đ', exp: '30/04/2026', color: 'var(--green)', bg: 'rgba(16,185,129,0.08)' },
                { code: 'FREESHIP', icon: <Rocket size={24} color="#6366f1" />, title: 'Miễn phí vận chuyển', desc: 'Đơn tối thiểu 200.000đ', exp: '15/05/2026', color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
              ].map(v => (
                <div key={v.code} className="up-voucher-card" style={{ background: v.bg }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 5, background: v.color, borderRadius: '18px 0 0 18px' }} />
                  <div style={{ paddingLeft: 8 }}>
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--card2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {v.icon}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: v.color, marginBottom: 5 }}>{v.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 3 }}>{v.desc}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={11} /> HSD: <strong>{v.exp}</strong>
                    </div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      background: 'var(--card)', padding: '8px 16px', borderRadius: 10,
                      fontFamily: 'monospace', fontSize: 15, fontWeight: 900,
                      border: `2px dashed ${v.color}50`, letterSpacing: 2,
                      color: v.color, cursor: 'pointer',
                    }} onClick={() => { navigator.clipboard?.writeText(v.code); }}>
                      {v.code}
                      <span style={{ fontSize: 10, fontFamily: 'sans-serif', fontWeight: 600, opacity: 0.6, letterSpacing: 0 }}>copy</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
