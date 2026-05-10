import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Eye, ChevronRight, Zap, Clock, Gift, Truck, Shield, GraduationCap, Crown, Smartphone, Laptop, TabletSmartphone, Watch, Headphones, Camera, Monitor, Plug } from 'lucide-react';

import { useApp } from '../App';
import { type Product, PRODUCTS, CATEGORIES, formatPrice } from '../types';
import { BrandIcon } from '../components/BrandFilter';
import { flashSaleApi, adminApi } from '../components/api';

/* ── Product Card (reusable) ── */
export function ProductCard({ product, animDelay = 0 }: { product: Product; animDelay?: number }) {
  const { addToCart, toggleFavorite, isFavorite, user, setLoginOpen, notify } = useApp();
  const navigate = useNavigate();
  const fav = isFavorite(product.id);
  const [imgLoaded, setImgLoaded] = useState(false);

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { setLoginOpen(true); notify('Vui lòng đăng nhập để thêm yêu thích', 'warning'); return; }
    toggleFavorite(product);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { setLoginOpen(true); notify('Vui lòng đăng nhập để thêm giỏ hàng', 'warning'); return; }
    addToCart(product);
  };

  return (
    <div className="pc-card" onClick={() => navigate(`/product/${product.id}`)}
      style={{
        cursor: 'pointer', position: 'relative',
        animation: `slideUp 0.5s ease ${animDelay}s both`,
        background: 'var(--card)',
        borderRadius: 18, border: '1px solid var(--border)',
        overflow: 'hidden',
        transition: 'transform 0.25s, box-shadow 0.25s',
      }}>
      <style>{`
        .pc-card:hover { transform: translateY(-4px); box-shadow: 0 12px 36px rgba(0,0,0,0.12); }
        .pc-card:hover .pc-img { transform: scale(1.06); }
        .pc-card:hover .pc-actions { opacity: 1; transform: translateY(0); }
      `}</style>

      {/* Badges */}
      <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 4, zIndex: 2, flexWrap: 'wrap' }}>
        {product.isSale && <span style={{ background: 'var(--primary)', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 6 }}>-{product.salePercent}%</span>}
        {product.isNew && <span style={{ background: '#10b981', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 6 }}>Mới</span>}
        {product.isHot && <span style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 6 }}>🔥 Hot</span>}
      </div>

      {/* Fav btn */}
      <button onClick={handleFavorite} style={{
        position: 'absolute', top: 10, right: 10, zIndex: 2,
        width: 34, height: 34, borderRadius: 10,
        background: fav ? 'rgba(220,38,38,0.1)' : 'var(--card)',
        border: `1px solid ${fav ? 'rgba(220,38,38,0.25)' : 'var(--border)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', transition: 'all 0.2s',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        <Heart size={15} fill={fav ? 'var(--primary)' : 'none'} color={fav ? 'var(--primary)' : 'var(--text3)'} />
      </button>

      {/* Image */}
      <div style={{
        height: 200, position: 'relative', overflow: 'hidden',
        background: 'var(--card)',
      }}>
        {!imgLoaded && (
          <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />
        )}
        <img src={product.image} alt={product.name}
          className="pc-img"
          onLoad={() => setImgLoaded(true)}
          onError={e => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f4f4f5" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23a1a1aa" font-size="14">No Image</text></svg>'; }}
          style={{
            width: '100%', height: '100%',
            objectFit: 'contain', objectPosition: 'center',
            padding: '12px',
            boxSizing: 'border-box',
            transition: 'transform 0.4s ease',
            display: imgLoaded ? 'block' : 'none',
          }} />

        {/* Quick actions */}
        <div className="pc-actions" style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(transparent, rgba(0,0,0,0.65))',
          padding: '28px 10px 10px', display: 'flex', justifyContent: 'center', gap: 7,
          opacity: 0, transform: 'translateY(4px)', transition: 'all 0.25s',
        }}>
          <button onClick={handleAddToCart} style={{
            background: 'var(--primary)', color: '#fff', border: 'none',
            borderRadius: 8, padding: '7px 13px', fontSize: 11, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
            boxShadow: '0 3px 12px rgba(220,38,38,0.4)',
          }}>
            <ShoppingCart size={12} /> Thêm giỏ
          </button>
          <button onClick={e => { e.stopPropagation(); navigate(`/product/${product.id}`); }} style={{
            background: 'rgba(255,255,255,0.92)', color: '#111', border: 'none',
            borderRadius: 8, padding: '7px 13px', fontSize: 11, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
          }}>
            <Eye size={12} /> Xem nhanh
          </button>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '12px 14px 15px' }}>
        <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {product.brand}
        </div>
        <div className="line-clamp-2" style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.45, minHeight: 38, marginBottom: 8, color: 'var(--text)' }}>
          {product.name}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginBottom: 7 }}>
          <span style={{ color: 'var(--primary)', fontWeight: 900, fontSize: 16 }}>{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span style={{ color: 'var(--text3)', textDecoration: 'line-through', fontSize: 12 }}>
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>
        {product.memberDiscount && (
          <div style={{
            background: 'var(--primary-bg)', borderRadius: 7, padding: '3px 9px',
            fontSize: 11, color: 'var(--primary)', marginBottom: 5, fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 4, border: '1px solid var(--primary-border)',
          }}>
            👑 HKL-Member giảm thêm {formatPrice(product.memberDiscount)}
          </div>
        )}
        {product.studentDiscount && (
          <div style={{
            background: 'rgba(16,185,129,0.08)', borderRadius: 7, padding: '3px 9px',
            fontSize: 11, color: 'var(--green)', marginBottom: 5, fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 4, border: '1px solid rgba(16,185,129,0.2)',
          }}>
            🎓 HKL-Student giảm thêm 500.000đ
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <Star key={i} size={11} fill={i <= product.rating ? '#f59e0b' : 'none'} color={i <= product.rating ? '#f59e0b' : '#d4d4d8'} />
            ))}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500 }}>({product.reviews})</span>
        </div>
      </div>
    </div>
  );
}

/* ── Section Header ── */
function SectionHeader({ title, action, onAction }: { title: React.ReactNode; action?: string; onAction?: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 4, height: 24, background: 'linear-gradient(180deg,var(--primary),#f97316)', borderRadius: 3 }} />
        <h2 style={{ fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.01em' }}>{title}</h2>
      </div>
      {action && (
        <button onClick={onAction} style={{
          display: 'flex', alignItems: 'center', gap: 5,
          background: 'var(--card)', border: '1px solid var(--border)',
          borderRadius: 10, padding: '7px 14px', cursor: 'pointer',
          color: 'var(--text2)', fontSize: 12, fontWeight: 700,
          transition: 'all 0.2s',
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary)'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--primary)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--card)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text2)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; }}>
          {action} <ChevronRight size={13} />
        </button>
      )}
    </div>
  );
}

/* ── Weekend Hot Sale Timer Component ── */
function WeekendHotSale({ products }: { products: Product[] }) {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState<{ d: number, h: number, m: number, s: number } | null>(null);
  const [saleProducts, setSaleProducts] = useState<Product[]>([]);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [hoverFeat, setHoverFeat] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [endsAt, setEndsAt] = useState<Date | null>(null);

  useEffect(() => {
    if (!products || products.length === 0) return;
    const getNextSunday = () => {
      const now = new Date();
      const day = now.getDay();
      const diff = day === 0 ? 0 : 7 - day;
      const sunday = new Date(now);
      sunday.setDate(now.getDate() + diff);
      sunday.setHours(23, 59, 59, 999);
      return sunday;
    };

    let alive = true;

    const fallbackSelect = (targetDate: Date) => {
      const yearStart = new Date(targetDate.getFullYear(), 0, 1);
      const weekNo = Math.ceil((((targetDate.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
      const seed = targetDate.getFullYear() * 100 + weekNo;
      let currentSeed = seed;
      const random = () => { currentSeed = (currentSeed * 9301 + 49297) % 233280; return currentSeed / 233280; };
      const shuffled = [...products].sort(() => random() - 0.5);
      setSaleProducts(shuffled.slice(0, 5));
    };

    const applyConfig = (targetDate: Date, productIds: number[]) => {
      const picked = productIds
        .map(id => products.find(p => p.id === id))
        .filter(Boolean) as Product[];
      if (picked.length >= 2) setSaleProducts(picked.slice(0, 5));
      else fallbackSelect(targetDate);
    };

    (async () => {
      const targetDateDefault = getNextSunday();
      const { data, error } = await flashSaleApi.getWeekend();
      if (!alive) return;

      if (error || !data) {
        setEnabled(true);
        setEndsAt(targetDateDefault);
        fallbackSelect(targetDateDefault);
        return;
      }

      setEnabled(!!data.enabled);
      const targetDate = data.ends_at ? new Date(data.ends_at) : targetDateDefault;
      setEndsAt(targetDate);

      if (!data.enabled) {
        setSaleProducts([]);
        setTimeLeft(null);
        return;
      }

      applyConfig(targetDate, Array.isArray(data.product_ids) ? data.product_ids : []);
    })();

    const tick = () => {
      const now = new Date();
      const target = endsAt || getNextSunday();
      const diff = target.getTime() - now.getTime();
      if (diff <= 0) { setTimeLeft(null); } else {
        setTimeLeft({ d: Math.floor(diff / 86400000), h: Math.floor((diff / 3600000) % 24), m: Math.floor((diff / 60000) % 60), s: Math.floor((diff / 1000) % 60) });
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => { alive = false; clearInterval(timer); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products.length]);

  useEffect(() => {
    if (saleProducts.length < 2) return;
    const t = setInterval(() => setFeaturedIdx(i => (i + 1) % saleProducts.length), 5000);
    return () => clearInterval(t);
  }, [saleProducts.length]);

  if (!enabled) return null;
  if (!timeLeft || saleProducts.length === 0) return null;

  const featured = saleProducts[featuredIdx];
  const dealCards = saleProducts.filter((_, i) => i !== featuredIdx);
  // Tính % đã bán dựa trên dữ liệu sales thực từ DB (stock mặc định 99)
  const soldPct = (p: Product) => {
    const sales = (p as any).sales;
    if (!sales || Number(sales) <= 0) return null;
    const total = (p.stock || 0) + Number(sales);
    if (total <= 0) return null;
    return Math.min(Math.round((Number(sales) / total) * 100), 99);
  };
  const timerBlocks = [
    { label: 'Ngày', val: timeLeft.d },
    { label: 'Giờ',  val: timeLeft.h },
    { label: 'Phút', val: timeLeft.m },
    { label: 'Giây', val: timeLeft.s },
  ];

  return (
    <section className="container" style={{ padding: '16px 20px 44px' }}>
      <style>{`
        /* ── Keyframes ── */
        @keyframes fs-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes fs-in    { from{opacity:0;transform:translateY(15px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fs-blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes fs-fill  { from{width:0} }
        @keyframes fs-shine { 0%{left:-100%} 100%{left:200%} }
        @keyframes fs-pulse  { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }

        /* ── Outer wrapper ── */
        .fs-wrap {
          border-radius: 24px;
          background: #ffffff;
          box-shadow: 0 12px 40px rgba(0,0,0,0.06);
          border: 1px solid rgba(0,0,0,0.05);
          overflow: hidden;
          position: relative;
        }

        /* ── Header ── */
        .fs-header {
          background: linear-gradient(135deg, #FF1744 0%, #FF8A00 100%);
          padding: 24px 32px;
          display: flex; align-items: center; justify-content: space-between;
          position: relative; 
          border-bottom: 2px solid #fff;
          /* Clip path for dynamic bottom edge */
          clip-path: polygon(0 0, 100% 0, 100% 100%, 0 calc(100% - 10px));
          margin-bottom: -10px;
        }
        .fs-header::after {
          content: ''; position: absolute; right: 0; top: 0; bottom: 0; width: 40%;
          background: url('data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><polygon fill="rgba(255,255,255,0.1)" points="30,0 100,0 100,100 0,100"/></svg>') no-repeat;
          background-size: 100% 100%; pointer-events: none;
        }

        /* Title */
        .fs-title-group { display:flex; align-items:center; gap:16px; position:relative; z-index:2; }
        .fs-badge-icon {
          width:52px; height:52px; border-radius:14px; flex-shrink:0;
          background: #fff;
          display:flex; align-items:center; justify-content:center;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
          animation: fs-pulse 2s infinite;
        }
        .fs-label-wrap { display:flex; flex-direction:column; gap:2px; }
        .fs-label-main {
          font-size:28px; font-weight:900; color:#fff; letter-spacing:-0.5px;
          line-height:1.1; font-style:italic; display:flex; gap:8px; align-items:center;
          text-shadow: 2px 2px 0px rgba(0,0,0,0.15);
        }
        .fs-label-main span { color:#FFE000; }
        .fs-label-sub { font-size:14px; font-weight:600; color:rgba(255,255,255,0.9); letter-spacing:0.3px; }

        /* Timer */
        .fs-timer {
          display:flex; align-items:center; gap:14px; position:relative; z-index:2;
          background: rgba(0,0,0,0.2); padding: 8px 20px; border-radius: 100px;
          backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.2);
        }
        .fs-timer-label { font-size:13px; font-weight:800; color:#fff; letter-spacing:1px; text-transform:uppercase; white-space:nowrap; }
        .fs-timer-blocks { display:flex; align-items:center; gap:6px; }
        .fs-tb-val {
          min-width:36px; text-align:center; padding:6px 4px;
          background: #fff; color: #FF1744;
          border-radius:8px;
          font-size:20px; font-weight:900; line-height:1;
          font-variant-numeric:tabular-nums;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
        .fs-colon { font-size:24px; font-weight:900; color:#fff; line-height:1; margin: 0 -2px; animation:fs-blink 1s step-start infinite; }

        /* ── Body ── */
        .fs-body { 
          display:flex; gap:24px; padding:34px 32px 32px; 
          background: #fdfafb;
        }

        /* ── Featured Card ── */
        .fs-feat {
          width:360px; flex-shrink:0; position:relative; border-radius:24px; overflow:hidden; cursor:pointer;
          background: #fff; border:1px solid #f3f4f6;
          display:flex; flex-direction:column;
          transition:all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          box-shadow: 0 12px 30px rgba(0,0,0,0.04);
        }
        .fs-feat:hover { box-shadow:0 24px 48px rgba(255,23,68,0.15); transform:translateY(-6px); border-color: rgba(255,23,68,0.3); }
        .fs-feat-badge {
          position:absolute; top:20px; left:20px; z-index:3;
          background:linear-gradient(90deg,#FF1744,#FF8A00); color:#fff;
          font-size:11px; font-weight:900; letter-spacing:1px; text-transform:uppercase;
          padding:6px 14px; border-radius:100px;
          display:flex; align-items:center; gap:6px;
          box-shadow:0 4px 15px rgba(255,23,68,0.4);
        }
        .fs-feat-badge-dot { width:6px; height:6px; border-radius:50%; background:#fff; animation:fs-blink 1s linear infinite; }
        .fs-feat-img-area {
          height: 320px; display:flex; align-items:center; justify-content:center;
          padding:60px 40px 20px; position:relative; z-index:1;
          background: #fff; /* Pure white background matches product image white backgrounds nicely */
        }
        .fs-feat-img {
          max-width:100%; max-height:240px; object-fit:contain;
          animation:fs-float 5s ease-in-out infinite;
          transition:transform 0.4s cubic-bezier(0.2,0.8,0.2,1);
        }
        .fs-feat:hover .fs-feat-img { transform: scale(1.1); }

        /* Dot nav */
        .fs-feat-dots { display:flex; justify-content:center; gap:8px; padding:0 0 20px; position:relative; z-index:2; background:#fff; }
        .fs-feat-dot { width:8px; height:8px; border-radius:4px; border:none; cursor:pointer; background:#e5e7eb; transition:all 0.3s; }
        .fs-feat-dot.active { width:24px; background:#FF1744; }

        /* Info strip */
        .fs-feat-info {
          padding:24px; background:#fff; border-top:1px solid #f9fafb;
          display: flex; flex-direction: column; flex: 1;
        }
        .fs-feat-brand { font-size:12px; font-weight:800; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; margin-bottom:8px; }
        .fs-feat-name {
          font-size:18px; font-weight:800; color:#111; line-height:1.4;
          display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
          margin-bottom:14px; overflow-wrap: break-word;
        }
        .fs-feat-prices { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:16px; }
        .fs-feat-price { font-size:28px; font-weight:900; color:#FF1744; }
        .fs-feat-old { font-size:15px; color:#9ca3af; text-decoration:line-through; font-weight:600; }
        .fs-feat-pct {
          font-size:13px; font-weight:900; padding:4px 10px; border-radius:6px;
          background:#fee2e2; color:#FF1744; border:1px solid #fecaca;
        }
        
        .fs-prog-wrap { margin-bottom:24px; margin-top: auto; }
        .fs-prog-bg { background:#f3f4f6; height:8px; border-radius:99px; overflow:hidden; margin-bottom:6px; box-shadow: inset 0 1px 2px rgba(0,0,0,0.05); }
        .fs-prog-fill { height:100%; border-radius:99px; background:linear-gradient(90deg,#FF1744,#FF8A00); animation:fs-fill 1.5s cubic-bezier(0.2,0.8,0.2,1) both; }
        .fs-prog-meta { display:flex; justify-content:space-between; font-size:13px; font-weight:700; color:#6b7280; }
        .fs-prog-meta strong { color:#FF1744; }

        .fs-feat-btn {
          width:100%; padding:16px 0; border-radius:14px; border:none; cursor:pointer;
          background:linear-gradient(90deg,#FF1744,#FF8A00); color:#fff;
          font-size:16px; font-weight:900; letter-spacing:0.5px; text-transform:uppercase;
          display:flex; align-items:center; justify-content:center; gap:8px;
          box-shadow:0 8px 20px rgba(255,23,68,0.25); transition:all 0.3s;
          position:relative; overflow:hidden;
        }
        .fs-feat-btn::after {
          content:''; position:absolute; top:0; left:-100%; width:50%; height:100%;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent);
          transition:none; animation:fs-shine 3s ease infinite;
        }
        .fs-feat-btn:hover { box-shadow:0 12px 25px rgba(255,23,68,0.35); transform:translateY(-2px); filter:brightness(1.1); }

        /* ── Deal cards (right grid) ── */
        .fs-grid { flex:1; display:grid; grid-template-columns:repeat(2,1fr); grid-template-rows:repeat(2,1fr); gap:20px; }
        .fs-card {
          position:relative; border-radius:20px; overflow:hidden; cursor:pointer;
          background:#fff; border:1px solid #f3f4f6;
          display:flex; transition:all 0.3s cubic-bezier(0.2,0.8,0.2,1); animation:fs-in 0.5s ease both;
          box-shadow: 0 4px 15px rgba(0,0,0,0.03); padding: 20px; align-items: center; gap: 20px;
        }
        .fs-card:hover {
          border-color:#FF8A00; transform:translateY(-4px); box-shadow:0 14px 30px rgba(255,138,0,0.12);
        }
        /* Image side */
        .fs-card-img-col {
          width:130px; height:130px; flex-shrink:0;
          display:flex; align-items:center; justify-content:center;
          background:#fff; position:relative;
        }
        .fs-card-img { max-width:100%; max-height:100%; object-fit:contain; transition:transform 0.4s; }
        .fs-card:hover .fs-card-img { transform:scale(1.1); }

        /* Text side */
        .fs-card-body { flex:1; display:flex; flex-direction:column; justify-content:center; }
        .fs-card-tag {
          display:inline-flex; align-items:center;
          font-size:10px; font-weight:900; letter-spacing:1px; text-transform:uppercase;
          padding:4px 10px; border-radius:6px; margin-bottom:12px; width:fit-content;
          background:#fee2e2; color:#FF1744; border:1px solid #fecaca;
        }
        .fs-card-tag.hot { background:#ffedd5; color:#ea580c; border-color:#fed7aa; }
        .fs-card-name {
          font-size:15px; font-weight:800; color:#111; line-height:1.4;
          display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
          margin-bottom:12px; overflow-wrap: break-word;
        }
        .fs-card-prices { display:flex; flex-direction:column; gap:4px; margin-bottom:16px; }
        .fs-card-price { font-size:20px; font-weight:900; color:#FF1744; }
        .fs-card-old { font-size:13px; color:#9ca3af; text-decoration:line-through; font-weight:600; }
        
        .fs-card-prog-bg { height:6px; border-radius:99px; background:#f3f4f6; overflow:hidden; margin-bottom:6px; }
        .fs-card-prog-fill { height:100%; border-radius:99px; background:linear-gradient(90deg,#FF1744,#FF8A00); animation:fs-fill 1.5s ease both; }
        .fs-card-prog-txt { font-size:11px; color:#6b7280; font-weight:700; }
        .fs-card-prog-txt strong { color: #FF1744; }

        /* ── Footer ── */
        .fs-footer { display:flex; justify-content:center; padding:0 24px 32px; background: #fdfafb; position:relative; z-index:2; }
        .fs-all-btn {
          display:inline-flex; align-items:center; gap:8px;
          background:#fff; border:2px solid #FF1744; color:#FF1744;
          font-size:15px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase;
          padding:14px 44px; border-radius:100px; cursor:pointer; transition:all 0.3s;
          box-shadow: 0 4px 15px rgba(255,23,68,0.1);
        }
        .fs-all-btn:hover { background:#FF1744; color:#fff; transform:translateY(-2px); box-shadow:0 10px 25px rgba(255,23,68,0.25); }

        /* ── Responsive ── */
        /* ── Responsive ── */
        @media (max-width: 1200px) {
          .fs-body { flex-direction: column; }
          .fs-feat { width: 100%; display: grid; grid-template-columns: 360px 1fr; }
          .fs-feat-img-area { height: auto; min-height: 300px; }
        }
        @media (max-width: 900px) {
          .fs-feat { grid-template-columns: 1fr; }
          .fs-grid { grid-template-columns: repeat(2, 1fr); }
          .fs-header { flex-direction: column; padding: 20px 16px; gap: 14px; text-align: center; }
          .fs-title-group { flex-direction: column; gap: 8px; }
        }
        @media (max-width: 600px) {
          .fs-wrap { border-radius: 16px; margin: 0 10px; }
          .fs-label-main { font-size: 22px; flex-direction: column; gap: 0; line-height: 1.2; }
          .fs-label-main span { font-size: 24px; }
          .fs-label-sub { font-size: 12px; }
          
          .fs-timer { padding: 8px 16px; gap: 8px; flex-direction: column; border-radius: 16px; }
          .fs-timer-label { font-size: 11px; }
          .fs-timer-blocks { gap: 4px; }
          .fs-tb-val { min-width: 32px; font-size: 16px; padding: 6px; }
          
          .fs-body { padding: 16px; gap: 16px; }
          .fs-feat-img-area { padding: 30px 20px 10px; min-height: 220px; }
          .fs-feat-img { max-height: 180px; }
          .fs-feat-info { padding: 16px; }
          .fs-feat-price { font-size: 22px; }
          .fs-feat-btn { font-size: 14px; padding: 12px 0; border-radius: 12px; }
          
          .fs-grid { gap: 12px; }
          .fs-card { flex-direction: column; text-align: left; gap: 10px; padding: 12px; border-radius: 14px; }
          .fs-card-img-col { width: 100%; height: 110px; }
          .fs-card-name { font-size: 13px; margin-bottom: 8px; }
          .fs-card-price { font-size: 16px; }
          .fs-card-old { font-size: 12px; }
          .fs-card-tag { padding: 4px 6px; font-size: 9px; margin-bottom: 6px; }
        }
      `}</style>

      <div className="fs-wrap">
        {/* ═══ HEADER ═══ */}
        <div className="fs-header">
          <div className="fs-title-group">
            <div className="fs-badge-icon">
              <Zap fill="#FF1744" size={28} />
            </div>
            <div className="fs-label-wrap">
              <div className="fs-label-main">FLASH SALE <span>CUỐI TUẦN</span></div>
              <div className="fs-label-sub">Giá sốc · Số lượng có hạn · Mua nhanh kẻo hết</div>
            </div>
          </div>

          <div className="fs-timer">
            <span className="fs-timer-label"><Clock size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6, marginBottom: 2 }} /> KẾT THÚC SAU</span>
            <div className="fs-timer-blocks">
              <div className="fs-tb-val">{String(timerBlocks[0].val).padStart(2, '0')}</div>
              <span className="fs-colon">:</span>
              <div className="fs-tb-val">{String(timerBlocks[1].val).padStart(2, '0')}</div>
              <span className="fs-colon">:</span>
              <div className="fs-tb-val">{String(timerBlocks[2].val).padStart(2, '0')}</div>
              <span className="fs-colon">:</span>
              <div className="fs-tb-val">{String(timerBlocks[3].val).padStart(2, '0')}</div>
            </div>
          </div>
        </div>

        {/* ═══ BODY ═══ */}
        <div className="fs-body">
          {/* Featured spotlight */}
          <div className="fs-feat" onClick={() => navigate(`/product/${featured.id}`)}>
            <div style={{ position: 'relative' }}>
              <div className="fs-feat-badge">
                <span className="fs-feat-badge-dot" />
                DEAL NỔI BẬT
              </div>
              <div className="fs-feat-img-area">
                <img src={featured.image} alt={featured.name} className="fs-feat-img"
                  onError={e => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f3f4f6" width="100" height="100"/></svg>'; }}
                />
              </div>
              <div className="fs-feat-dots">
                {saleProducts.map((_, i) => (
                  <button key={i} className={`fs-feat-dot${i === featuredIdx ? ' active' : ''}`}
                    onClick={e => { e.stopPropagation(); setFeaturedIdx(i); }} />
                ))}
              </div>
            </div>
            
            <div className="fs-feat-info">
              <div className="fs-feat-brand">{featured.brand}</div>
              <div className="fs-feat-name">{featured.name}</div>
              <div className="fs-feat-prices">
                <span className="fs-feat-price">{formatPrice(featured.price)}</span>
                {featured.oldPrice && <span className="fs-feat-old">{formatPrice(featured.oldPrice)}</span>}
                {featured.salePercent && <span className="fs-feat-pct">-{featured.salePercent}%</span>}
              </div>
              {soldPct(featured) !== null && (
                <div className="fs-prog-wrap">
                  <div className="fs-prog-bg">
                    <div className="fs-prog-fill" style={{ width: `${soldPct(featured)}%` }} />
                  </div>
                  <div className="fs-prog-meta">
                    <span>Đã bán: <strong>{soldPct(featured)}%</strong></span>
                    <span>🔥 Sắp hết hàng</span>
                  </div>
                </div>
              )}
              <button className="fs-feat-btn" onClick={e => { e.stopPropagation(); navigate(`/product/${featured.id}`); }}>
                <ShoppingCart size={18} fill="white" /> XEM & MUA NGAY
              </button>
            </div>
          </div>

          {/* 4 deal cards */}
          <div className="fs-grid">
            {dealCards.slice(0, 4).map((p, i) => (
              <div key={p.id} className="fs-card" style={{ animationDelay: `${i * 0.08}s` }}
                onClick={() => navigate(`/product/${p.id}`)}>
                <div className="fs-card-img-col">
                  <img src={p.image} alt={p.name} className="fs-card-img"
                    onError={e => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f3f4f6" width="100" height="100"/></svg>'; }}
                  />
                </div>
                <div className="fs-card-body">
                  {p.salePercent
                    ? <div className="fs-card-tag">GIẢM {p.salePercent}%</div>
                    : <div className="fs-card-tag hot">HOT DEAL</div>
                  }
                  <div className="fs-card-name">{p.name}</div>
                  <div className="fs-card-prices">
                    <span className="fs-card-price">{formatPrice(p.price)}</span>
                    {p.oldPrice && <span className="fs-card-old">{formatPrice(p.oldPrice)}</span>}
                  </div>
                  {soldPct(p) !== null && (
                    <div style={{ width: '100%', marginTop: 'auto' }}>
                      <div className="fs-card-prog-bg">
                        <div className="fs-card-prog-fill" style={{ width: `${soldPct(p)}%` }} />
                      </div>
                      <div className="fs-card-prog-txt">Đã bán <strong>{soldPct(p)}%</strong></div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ FOOTER ═══ */}
        <div className="fs-footer">
          <button className="fs-all-btn" onClick={() => navigate('/category?sort=discount')}>
            Xem tất cả Flash Sale <ChevronRight size={18} style={{ strokeWidth: 3 }} />
          </button>
        </div>
      </div>
    </section>
  );
}


function BannerCarousel() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const touchRef = useRef<{ startX: number; startTime: number } | null>(null);
  const autoRef = useRef<ReturnType<typeof setInterval>>();
  const progressRef = useRef<ReturnType<typeof setInterval>>();

  const banners = [
    {
      title: 'iPhone 17 Pro',
      titleAccent: 'Series',
      sub: 'Titan. Đỉnh cao công nghệ. Camera 48MP chuyên nghiệp.',
      link: '/category?cat=phone&brand=apple',
      btn: 'Khám phá ngay',
      img: '/banners/iphone17pro.png',
      grad: 'linear-gradient(135deg, #0a1628 0%, #0d2137 30%, #132f4c 60%, #1a3a5c 100%)',
      accent: '#3b82f6',
      orb1: 'radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)',
      orb2: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
      tag: 'Mới ra mắt',
    },
    {
      title: 'Galaxy S26',
      titleAccent: 'Ultra',
      sub: 'Galaxy AI — Trí tuệ nhân tạo thế hệ mới. Camera 200MP.',
      link: '/category?cat=phone&brand=samsung',
      btn: 'Mua ngay',
      img: '/banners/samsung-s26.png',
      grad: 'linear-gradient(135deg, #0f0520 0%, #1a0a3e 30%, #2d1569 60%, #3b1f8a 100%)',
      accent: '#a78bfa',
      orb1: 'radial-gradient(circle, rgba(167,139,250,0.3) 0%, transparent 70%)',
      orb2: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)',
      tag: 'Best seller',
    },
    {
      title: 'MacBook Air',
      titleAccent: 'M4',
      sub: 'Mỏng. Nhẹ. Nhanh. Pin 18 giờ. Siêu chip Apple M4.',
      link: '/category?cat=laptop&brand=apple',
      btn: 'Tìm hiểu thêm',
      img: '/banners/macbook-m4.png',
      grad: 'linear-gradient(135deg, #111111 0%, #1a1a1a 30%, #2a2a2a 60%, #333333 100%)',
      accent: '#f59e0b',
      orb1: 'radial-gradient(circle, rgba(245,158,11,0.2) 0%, transparent 70%)',
      orb2: 'radial-gradient(circle, rgba(234,179,8,0.15) 0%, transparent 70%)',
      tag: 'Siêu phẩm',
    },
    {
      title: 'FLASH',
      titleAccent: 'SALE',
      sub: 'Giảm sốc đến 50% — Số lượng có hạn! Nhanh tay kẻo lỡ.',
      link: '/category?sort=discount',
      btn: 'Xem ngay',
      img: '/banners/flash-sale.png',
      grad: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 25%, #dc2626 50%, #ea580c 75%, #f97316 100%)',
      accent: '#fbbf24',
      orb1: 'radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)',
      orb2: 'radial-gradient(circle, rgba(249,115,22,0.25) 0%, transparent 70%)',
      tag: 'Hot deal',
    },
  ];
  const len = banners.length;

  // Auto-play + progress bar
  const startAuto = useCallback(() => {
    clearInterval(autoRef.current);
    clearInterval(progressRef.current);
    setProgress(0);
    let p = 0;
    progressRef.current = setInterval(() => {
      p += 2;
      setProgress(p);
    }, 100);
    autoRef.current = setInterval(() => {
      setActive(prev => (prev + 1) % len);
      p = 0;
      setProgress(0);
    }, 5000);
  }, [len]);

  useEffect(() => {
    startAuto();
    return () => { clearInterval(autoRef.current); clearInterval(progressRef.current); };
  }, [startAuto]);

  const goTo = (i: number) => {
    setActive(((i % len) + len) % len);
    setProgress(0);
    startAuto();
  };

  // Touch/Mouse swipe
  const onTouchStart = (e: React.TouchEvent) => {
    touchRef.current = { startX: e.touches[0].clientX, startTime: Date.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchRef.current) return;
    const dx = e.changedTouches[0].clientX - touchRef.current.startX;
    const dt = Date.now() - touchRef.current.startTime;
    if (Math.abs(dx) > 40 || (Math.abs(dx) > 20 && dt < 250)) {
      goTo(dx < 0 ? active + 1 : active - 1);
    }
    touchRef.current = null;
  };
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    touchRef.current = { startX: e.clientX, startTime: Date.now() };
  };
  const onMouseUp = (e: React.MouseEvent) => {
    if (!touchRef.current) return;
    const dx = e.clientX - touchRef.current.startX;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? active + 1 : active - 1);
    touchRef.current = null;
  };

  return (
    <div className="banner-wrapper"
      style={{ position: 'relative', borderRadius: 22, overflow: 'hidden', marginBottom: 10, userSelect: 'none' }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown} onMouseUp={onMouseUp}
      onMouseLeave={() => { touchRef.current = null; }}
    >
      {/* ═══ Slide Track ═══ */}
      <div style={{
        display: 'flex', width: `${len * 100}%`,
        transform: `translateX(-${active * (100 / len)}%)`,
        transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
      }}>
        {banners.map((b, i) => (
          <div key={i} style={{
            width: `${100 / len}%`, flexShrink: 0,
            background: b.grad, position: 'relative',
            overflow: 'hidden',
          }}>
            {/* ── Large glow orb top-right ── */}
            <div style={{
              position: 'absolute', width: 500, height: 500, borderRadius: '50%',
              background: b.orb1, top: -150, right: -80,
              filter: 'blur(60px)', pointerEvents: 'none', opacity: 0.8,
            }} />
            <div style={{
              position: 'absolute', width: 350, height: 350, borderRadius: '50%',
              background: b.orb2, bottom: -100, left: '15%',
              filter: 'blur(60px)', pointerEvents: 'none',
            }} />
            {/* ── Subtle dot grid ── */}
            <div style={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              backgroundImage: `radial-gradient(circle, ${b.accent}18 1px, transparent 1px)`,
              backgroundSize: '28px 28px',
            }} />
            {/* ── Diagonal accent lines ── */}
            <div style={{
              position: 'absolute', top: 0, right: '38%', width: 1, height: '160%',
              background: `linear-gradient(180deg, transparent 0%, ${b.accent}25 40%, ${b.accent}50 60%, transparent 100%)`,
              transform: 'rotate(12deg)', transformOrigin: 'top', pointerEvents: 'none',
            }} />
            <div style={{
              position: 'absolute', top: 0, right: '32%', width: 1, height: '160%',
              background: `linear-gradient(180deg, transparent 0%, ${b.accent}12 50%, transparent 100%)`,
              transform: 'rotate(12deg)', transformOrigin: 'top', pointerEvents: 'none',
            }} />

            {/* ── Content ── */}
            <div className="banner-slide-content" style={{
              padding: 'clamp(20px, 3.5vw, 44px) clamp(16px, 4vw, 56px)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 'clamp(12px, 2vw, 40px)',
              position: 'relative', zIndex: 2,
            }}>
              {/* Left: Text */}
              <div style={{ maxWidth: 480, flex: 1, minWidth: 0 }}>
                {/* Premium Tag Badge */}
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  background: `linear-gradient(135deg, ${b.accent}28, ${b.accent}10)`,
                  border: `1px solid ${b.accent}50`,
                  borderRadius: 100, padding: '5px 14px', marginBottom: 14,
                  fontSize: 10, fontWeight: 800, color: b.accent,
                  textTransform: 'uppercase', letterSpacing: 1.5,
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 2px 12px ${b.accent}20`,
                }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: '50%', background: b.accent,
                    boxShadow: `0 0 6px ${b.accent}`,
                    animation: 'bnnr-pulse 2s ease-in-out infinite',
                    flexShrink: 0,
                  }} />
                  {b.tag}
                </div>

                {/* Title */}
                <h2 style={{
                  fontSize: 'clamp(24px, 4vw, 46px)', fontWeight: 900,
                  color: '#fff', lineHeight: 1.08, margin: '0 0 10px',
                  letterSpacing: '-0.03em',
                  textShadow: '0 2px 20px rgba(0,0,0,0.3)',
                }}>
                  {b.title}{' '}
                  <span style={{
                    background: `linear-gradient(135deg, ${b.accent} 0%, #fff 120%)`,
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                  }}>{b.titleAccent}</span>
                </h2>

                {/* Divider line */}
                <div style={{
                  width: 40, height: 3, borderRadius: 2,
                  background: `linear-gradient(90deg, ${b.accent}, transparent)`,
                  marginBottom: 12,
                }} />

                {/* Subtitle */}
                <p className="banner-sub" style={{
                  fontSize: 'clamp(12px, 1.4vw, 15px)',
                  color: 'rgba(255,255,255,0.70)', marginBottom: 20,
                  lineHeight: 1.6, maxWidth: 360, margin: '0 0 20px',
                  fontWeight: 400,
                }}>{b.sub}</p>

                {/* CTA Button — premium shimmer */}
                <button onClick={(e) => { e.stopPropagation(); navigate(b.link); }}
                  className="banner-cta"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8,
                    background: `linear-gradient(135deg, ${b.accent} 0%, ${b.accent}cc 100%)`,
                    color: '#000',
                    padding: '11px 24px', borderRadius: 12, border: 'none',
                    fontWeight: 800, fontSize: 13, cursor: 'pointer',
                    boxShadow: `0 4px 24px ${b.accent}45, 0 1px 0 rgba(255,255,255,0.25) inset`,
                    transition: 'all 0.25s cubic-bezier(0.22,1,0.36,1)',
                    letterSpacing: 0.3,
                    position: 'relative', overflow: 'hidden',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-3px) scale(1.03)';
                    e.currentTarget.style.boxShadow = `0 10px 36px ${b.accent}60, 0 1px 0 rgba(255,255,255,0.25) inset`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = `0 4px 24px ${b.accent}45, 0 1px 0 rgba(255,255,255,0.25) inset`;
                  }}
                >
                  <span className="bnnr-shimmer" />
                  {b.btn} <ChevronRight size={15} strokeWidth={3} />
                </button>
              </div>

              {/* Right: Product image — visible on ALL screen sizes */}
              {b.img && (
                <div className="banner-img-wrap" style={{
                  flexShrink: 0, position: 'relative',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {/* Glow behind product */}
                  <div style={{
                    position: 'absolute', inset: -40,
                    background: `radial-gradient(ellipse, ${b.accent}18 0%, transparent 70%)`,
                    borderRadius: '50%', filter: 'blur(30px)',
                  }} />
                  <img src={b.img} alt="" draggable={false}
                    className="banner-product-img"
                    style={{
                      maxWidth: '100%',
                      objectFit: 'contain',
                      filter: `drop-shadow(0 12px 32px rgba(0,0,0,0.4)) drop-shadow(0 0 20px ${b.accent}20)`,
                      animation: 'float 4s ease-in-out infinite',
                      pointerEvents: 'none', position: 'relative',
                    }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Progress bar (top) ── */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3, zIndex: 10,
        background: 'rgba(255,255,255,0.1)',
      }}>
        <div style={{
          height: '100%', background: banners[active].accent,
          width: `${progress}%`, transition: 'width 0.1s linear',
          boxShadow: `0 0 8px ${banners[active].accent}60`,
        }} />
      </div>

      {/* ── Arrows ── */}
      {[
        { dir: -1, pos: 'left' as const, pts: '15 18 9 12 15 6' },
        { dir: 1, pos: 'right' as const, pts: '9 18 15 12 9 6' },
      ].map(({ dir, pos, pts }) => (
        <button key={pos}
          onClick={(e) => { e.stopPropagation(); goTo(active + dir); }}
          className="banner-arrow"
          style={{
            position: 'absolute', [pos]: 16, top: '50%', transform: 'translateY(-50%)',
            zIndex: 8, width: 40, height: 40, borderRadius: 12,
            background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s', opacity: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points={pts} /></svg>
        </button>
      ))}

      {/* ── Dots + labels ── */}
      <div style={{
        position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 6, zIndex: 8, alignItems: 'center',
        background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(10px)',
        borderRadius: 20, padding: '6px 10px',
      }}>
        {banners.map((b, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); goTo(i); }}
            style={{
              width: i === active ? 28 : 8, height: 8, borderRadius: 4,
              background: i === active ? b.accent : 'rgba(255,255,255,0.3)',
              border: 'none', cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
              boxShadow: i === active ? `0 0 8px ${b.accent}60` : 'none',
            }}
          />
        ))}
      </div>

      {/* Arrow hover CSS + Mobile responsive */}
      <style>{`
        @keyframes bnnr-pulse {
          0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 currentColor; }
          50% { opacity: 0.7; transform: scale(1.3); }
        }
        @keyframes bnnr-shimmer {
          0% { left: -60%; }
          100% { left: 130%; }
        }
        .bnnr-shimmer {
          position: absolute;
          top: 0; left: -60%;
          width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
          animation: bnnr-shimmer 2.5s ease-in-out infinite;
          pointer-events: none;
        }
        .banner-wrapper:hover .banner-arrow { opacity: 1; }
        .banner-arrow:hover {
          background: rgba(0,0,0,0.55) !important;
          transform: translateY(-50%) scale(1.1) !important;
        }

        /* ═══ Desktop (>768px) ═══ */
        .banner-slide-content {
          flex-direction: row;
          min-height: 275px;
        }
        .banner-img-wrap {
          max-width: clamp(200px, 35vw, 420px);
        }
        .banner-product-img {
          max-height: clamp(170px, 23vw, 270px);
        }

        /* ═══ Tablet (<=768px) ═══ */
        @media (max-width: 768px) {
          .banner-slide-content {
            flex-direction: row !important;
            min-height: 190px !important;
            padding: 20px 16px !important;
            gap: 12px !important;
          }
          .banner-img-wrap {
            max-width: 140px !important;
          }
          .banner-product-img {
            max-height: 130px !important;
          }
          .banner-sub {
            font-size: 11px !important;
            margin-bottom: 12px !important;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          .banner-cta {
            padding: 9px 16px !important;
            font-size: 12px !important;
            border-radius: 9px !important;
          }
          .banner-arrow { display: none !important; }
        }

        /* ═══ Mobile (<=480px) ═══ */
        @media (max-width: 480px) {
          .banner-slide-content {
            flex-direction: row !important;
            min-height: 155px !important;
            padding: 16px 14px !important;
            gap: 10px !important;
          }
          .banner-img-wrap {
            max-width: 100px !important;
          }
          .banner-product-img {
            max-height: 105px !important;
          }
          .banner-sub {
            font-size: 10px !important;
            -webkit-line-clamp: 1 !important;
          }
        }
      `}</style>
    </div>
  );
}

/* ── Celebrity / Ambassador Banner ── */
function CelebBanner() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [imgRatios, setImgRatios] = useState<Record<number, number>>({});
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const touchRef = useRef<{ startX: number; startY: number; startTime: number } | null>(null);

  const slides = [
    {
      img: '/banners/celebs/son-tung-2.png',
      link: '/category?cat=phone&brand=oppo',
      label: 'OPPO Find X9 Pro',
      sub: 'Sơn Tùng M-TP',
      chipLabel: 'Đại sứ thương hiệu',
      bg: '#111111',
      accent: '#a855f7',
      accentEnd: '#7c3aed',
    },
    {
      img: '/banners/celebs/ronaldo.png',
      link: '/category?cat=phone&brand=apple',
      label: 'iPhone 17 Pro',
      sub: 'Cristiano Ronaldo',
      chipLabel: 'CR7 × Apple',
      bg: '#0d0d0d',
      accent: '#f59e0b',
      accentEnd: '#f97316',
    },
    {
      img: '/banners/celebs/neymar.png',
      link: '/category?cat=camera',
      label: 'Insta360 Ace Pro 2',
      sub: 'Neymar Jr.',
      chipLabel: 'NJR × Insta360',
      bg: '#111111',
      accent: '#ef4444',
      accentEnd: '#dc2626',
    },
  ];

  const len = slides.length;

  /* Pre-load tất cả ảnh để đo aspect ratio thật */
  useEffect(() => {
    slides.forEach((s, i) => {
      const img = new Image();
      img.onload = () => {
        if (img.naturalHeight > 0) {
          setImgRatios(prev => ({ ...prev, [i]: img.naturalWidth / img.naturalHeight }));
        }
      };
      img.src = s.img;
    });
  }, []);

  /* Aspect ratio của slide hiện tại, fallback 4/3 */
  const currentRatio = imgRatios[active] ?? (4 / 3);

  const resetTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setActive(p => (p + 1) % len), 4500);
  };
  const goTo = (i: number) => { setActive(((i % len) + len) % len); resetTimer(); };

  useEffect(() => { resetTimer(); return () => clearInterval(timerRef.current); }, []);

  /* Touch / drag to swipe */
  const onTouchStart = (e: React.TouchEvent) => {
    touchRef.current = { startX: e.touches[0].clientX, startY: e.touches[0].clientY, startTime: Date.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchRef.current) return;
    const dx = e.changedTouches[0].clientX - touchRef.current.startX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchRef.current.startY);
    const dt = Date.now() - touchRef.current.startTime;
    if (dy < 40 && (Math.abs(dx) > 40 || (Math.abs(dx) > 20 && dt < 250))) goTo(dx < 0 ? active + 1 : active - 1);
    else if (Math.abs(dx) < 8 && dy < 8) navigate(slides[active].link);
    touchRef.current = null;
  };
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    touchRef.current = { startX: e.clientX, startY: e.clientY, startTime: Date.now() };
  };
  const onMouseUp = (e: React.MouseEvent) => {
    if (!touchRef.current) return;
    const dx = e.clientX - touchRef.current.startX;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? active + 1 : active - 1);
    else if (Math.abs(dx) < 8) navigate(slides[active].link);
    touchRef.current = null;
  };

  return (
    <div className="celeb-banner"
      style={{ aspectRatio: String(currentRatio) }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown} onMouseUp={onMouseUp}
      onMouseLeave={() => { touchRef.current = null; }}
    >
      {/* ── Slide stack ── */}
      {slides.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', inset: 0,
          opacity: i === active ? 1 : 0,
          transition: 'opacity 0.75s cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: i === active ? 1 : 0,
        }}>
          {/* Bg tối đồng nhất */}
          <div style={{ position: 'absolute', inset: 0, background: s.bg }} />

          {/* Ảnh fill khít toàn bộ container — không crop, không letterbox */}
          <img src={s.img} alt={s.label} draggable={false}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
            className="celeb-img"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />

          {/* Gradient nhẹ 2 cạnh blend */}
          <div style={{
            position: 'absolute', inset: 0,
            background: `linear-gradient(to right, ${s.bg}55 0%, transparent 12%, transparent 88%, ${s.bg}55 100%)`,
            pointerEvents: 'none',
          }} />

          {/* Gradient dưới để glass bar đọc rõ */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%',
            background: 'linear-gradient(to top, rgba(0,0,0,0.80) 0%, rgba(0,0,0,0.30) 55%, transparent 100%)',
            pointerEvents: 'none',
          }} />

          {/* ── Glass info bar ── */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            height: 78,
            background: 'rgba(0,0,0,0.70)',
            backdropFilter: 'blur(20px) saturate(1.5)',
            WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
            borderTop: `1px solid ${s.accent}30`,
            display: 'flex', alignItems: 'center',
            padding: '0 20px',
            gap: 14,
            zIndex: 3,
          }}>
            {/* Accent bar */}
            <div style={{
              width: 3, height: 44, borderRadius: 4, flexShrink: 0,
              background: `linear-gradient(180deg, ${s.accent || '#f59e0b'}, ${s.accentEnd || '#f97316'})`,
              boxShadow: `0 0 10px ${s.accent || '#f59e0b'}80`,
            }} />

            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Chip */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: `${s.accent || '#f59e0b'}22`,
                border: `1px solid ${s.accent || '#f59e0b'}44`,
                borderRadius: 100, padding: '2px 9px',
                marginBottom: 5,
                fontSize: 9, fontWeight: 800,
                color: s.accent || '#f59e0b',
                letterSpacing: 1.1, textTransform: 'uppercase',
              }}>
                {s.chipLabel || 'Chính hãng'}
              </div>

              {/* Product name */}
              <div style={{
                fontSize: 15, fontWeight: 900, color: '#fff',
                lineHeight: 1.2, letterSpacing: '-0.01em',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>{s.label}</div>

              {/* Ambassador */}
              <div style={{
                marginTop: 3,
                fontSize: 11, color: 'rgba(255,255,255,0.65)',
                fontWeight: 500, letterSpacing: 0.2,
              }}>{s.sub}</div>
            </div>

            {/* Arrow CTA */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
              background: `linear-gradient(135deg, ${s.accent || '#f59e0b'}, ${s.accentEnd || '#f97316'})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 4px 14px ${s.accent || '#f59e0b'}50`,
              cursor: 'pointer',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="#000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>

          {/* Fallback when no image */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 82,
            zIndex: -1,
            background: `linear-gradient(160deg, ${s.bg} 0%, #1D4289 100%)`,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: 10, color: '#fff', textAlign: 'center', padding: 20,
          }}>
            <div style={{ fontSize: 48 }}>📸</div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{s.label}</div>
            <code style={{ fontSize: 10, opacity: 0.55 }}>public/banners/celebs/</code>
          </div>
        </div>
      ))}

      <div style={{
        position: 'absolute', top: 12, left: 12, zIndex: 10,
        background: 'linear-gradient(135deg, #f59e0b, #f97316)',
        color: '#fff', fontSize: 9, fontWeight: 900,
        padding: '5px 12px', borderRadius: 100,
        textTransform: 'uppercase', letterSpacing: 1.3,
        boxShadow: '0 4px 14px rgba(245,158,11,0.6)',
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
        </span> Đại sứ TH
      </div>

      {/* ── Counter top-right ── */}
      <div style={{
        position: 'absolute', top: 12, right: 12, zIndex: 10,
        background: 'rgba(0,0,0,0.40)', backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.13)',
        color: '#fff', fontSize: 11, fontWeight: 700,
        padding: '4px 10px', borderRadius: 100,
      }}>
        {active + 1}<span style={{ opacity: 0.45, margin: '0 2px' }}>/</span>{len}
      </div>

      {/* ── Dots — above glass bar ── */}
      <div style={{
        position: 'absolute', bottom: 92, left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex', gap: 5, zIndex: 10,
      }}>
        {slides.map((s2, i) => (
          <button key={i}
            onPointerDown={e => { e.stopPropagation(); goTo(i); }}
            style={{
              width: i === active ? 20 : 6, height: 6, borderRadius: 3,
              background: i === active
                ? (slides[i].accent || '#f59e0b')
                : 'rgba(255,255,255,0.35)',
              border: 'none', cursor: 'pointer', padding: 0,
              transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
              boxShadow: i === active
                ? `0 0 8px ${slides[i].accent || '#f59e0b'}90`
                : 'none',
            }}
          />
        ))}
      </div>

      {/* ── CSS ── */}
      <style>{`
        .celeb-banner {
          position: relative;
          width: 100%;
          border-radius: 22px;
          overflow: hidden;
          cursor: grab;
          user-select: none;
          transition: aspect-ratio 0.4s ease;
          min-height: 160px;
        }
        @media (max-width: 640px) {
          .celeb-banner { border-radius: 16px; }
        }
      `}</style>
    </div>
  );
}



export default function Home() {
  const navigate = useNavigate();
  const { products, productsLoading, productsError } = useApp();
  const [brandsList, setBrandsList] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getBrands().then(({data}) => { if(data) setBrandsList(data) });
  }, []);

  const hotProducts = useMemo(() => products.filter(p => p.isHot), [products]);
  const saleProducts = useMemo(() => products.filter(p => p.isSale).sort((a, b) => (b.salePercent || 0) - (a.salePercent || 0)), [products]);
  const newProducts = useMemo(() => products.filter(p => p.isNew), [products]);
  const appleHero = useMemo(
    () => products.find(p => p.brand.toLowerCase() === 'apple' && /iphone 17 pro/i.test(p.name))
      || products.find(p => p.brand.toLowerCase() === 'apple' && /iphone/i.test(p.name)),
    [products],
  );
  const samsungHero = useMemo(
    () => products.find(p => p.brand.toLowerCase() === 'samsung' && /s26 ultra|galaxy s26/i.test(p.name))
      || products.find(p => p.brand.toLowerCase() === 'samsung' && /galaxy/i.test(p.name)),
    [products],
  );
  const hotPromoBanners = useMemo(() => ([
    {
      key: 'apple',
      brand: 'APPLE',
      title: appleHero?.name || 'iPhone 17 Pro',
      subtitle: 'Titanium frame. Camera pro. Hiệu năng bứt tốc.',
      price: appleHero ? formatPrice(appleHero.price) : 'Từ 34.616.000đ',
      chip: 'A19 Pro',
      feature: '48MP Pro Camera',
      cta: 'Khám phá ngay',
      route: '/category/apple',
      image: appleHero?.image,
      accent: '#7dd3fc',
      icon: <Crown size={16} />,
      gradient: 'linear-gradient(160deg, #0f2238 0%, #132f4f 45%, #09111d 100%)',
      glow: 'radial-gradient(circle at 72% 22%, rgba(125,211,252,0.30), transparent 46%)',
    },
    {
      key: 'samsung',
      brand: 'SAMSUNG',
      title: samsungHero?.name || 'Galaxy S26 Ultra',
      subtitle: 'Galaxy AI thế hệ mới. Zoom xa. Màn hình cực sáng.',
      price: samsungHero ? formatPrice(samsungHero.price) : 'Từ 33.990.000đ',
      chip: 'Snapdragon Elite',
      feature: '200MP AI Zoom',
      cta: 'Xem mẫu hot',
      route: '/category/samsung',
      image: samsungHero?.image,
      accent: '#60a5fa',
      icon: <Zap size={16} />,
      gradient: 'linear-gradient(160deg, #151631 0%, #22234f 48%, #0b0f1f 100%)',
      glow: 'radial-gradient(circle at 76% 18%, rgba(96,165,250,0.34), transparent 44%)',
    },
  ]), [appleHero, samsungHero]);

  return (
    <div>
      {/* ── Banner thông báo kết nối backend ── */}
      {productsError && (
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2, #fff7ed)',
          border: '1px solid #fca5a5',
          borderRadius: 14,
          padding: '14px 20px',
          margin: '16px 20px 0',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          boxShadow: '0 2px 12px rgba(220,38,38,0.08)',
        }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: '#b91c1c', marginBottom: 2 }}>
              Không thể kết nối backend
            </div>
            <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
              Sản phẩm sẽ không hiển thị. Kiểm tra backend đang chạy và cập nhật <code style={{ background: '#fee2e2', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>VITE_API_URL</code> trong file <code style={{ background: '#fee2e2', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>.env</code>
            </div>
          </div>
        </div>
      )}

      {/* ── Skeleton loading khi đang fetch ── */}
      {productsLoading && products.length === 0 && (
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: '14px 20px',
          margin: '16px 20px 0',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{
            width: 20, height: 20,
            border: '3px solid var(--border)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            flexShrink: 0,
          }} />
          <div style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 500 }}>
            Đang tải dữ liệu sản phẩm từ server...
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Banner + Category — Responsive 2-cột */}
      <section className="container" style={{ paddingTop: 16 }}>
        <div className="banner-section-row" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>

          {/* Cột trái: banner chính + danh mục */}
          <div className="banner-section-left" style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <BannerCarousel />

            {/* Category quick access */}
            <div className="category-bar" style={{
              background: 'var(--card)', borderRadius: 16,
              border: '1px solid var(--border)', padding: '14px 12px',
              flex: 1,
            }}>
              <div style={{
                display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2,
                scrollbarWidth: 'none', msOverflowStyle: 'none'
              }}>
                {([
                  { id: 'phone', name: 'Điện thoại', icon: <Smartphone size={22} />, grad: 'linear-gradient(135deg,#3b82f6,#6366f1)' },
                  { id: 'laptop', name: 'Laptop', icon: <Laptop size={22} />, grad: 'linear-gradient(135deg,#8b5cf6,#a855f7)' },
                  { id: 'tablet', name: 'Tablet', icon: <TabletSmartphone size={22} />, grad: 'linear-gradient(135deg,#06b6d4,#3b82f6)' },
                  { id: 'watch', name: 'Đồng hồ TM', icon: <Watch size={22} />, grad: 'linear-gradient(135deg,#14b8a6,#06b6d4)' },
                  { id: 'audio', name: 'Âm thanh', icon: <Headphones size={22} />, grad: 'linear-gradient(135deg,#f97316,#f59e0b)' },
                  { id: 'camera', name: 'Camera', icon: <Camera size={22} />, grad: 'linear-gradient(135deg,#22c55e,#10b981)' },
                  { id: 'pc', name: 'PC & Màn hình', icon: <Monitor size={22} />, grad: 'linear-gradient(135deg,#1e40af,#3b82f6)' },
                  { id: 'accessory', name: 'Phụ kiện', icon: <Plug size={22} />, grad: 'linear-gradient(135deg,#ef4444,#f97316)' },
                ] as const).map((cat, i) => (
                  <button key={cat.id} onClick={() => navigate(`/category?cat=${cat.id}`)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', textAlign: 'center',
                      flexShrink: 0, minWidth: 80, padding: '4px 6px',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                      animation: `slideUp 0.4s ease ${i * 0.05}s both`,
                    }}
                    onMouseEnter={e => (e.currentTarget.querySelector('.cat-icon-wrap') as HTMLElement)?.setAttribute('style',
                      `background:${cat.grad};transform:translateY(-3px) scale(1.08);box-shadow:0 8px 20px rgba(0,0,0,0.2);` +
                      `width:54px;height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;transition:all 0.25s;`
                    )}
                    onMouseLeave={e => (e.currentTarget.querySelector('.cat-icon-wrap') as HTMLElement)?.setAttribute('style',
                      `background:${cat.grad};transform:none;box-shadow:0 4px 12px rgba(0,0,0,0.15);` +
                      `width:54px;height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;transition:all 0.25s;`
                    )}
                  >
                    <div className="cat-icon-wrap" style={{
                      width: 54, height: 54, borderRadius: 16,
                      background: cat.grad,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', transition: 'all 0.25s',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}>
                      {cat.icon}
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cột phải: banner đại sứ + cam kết */}
          <div className="banner-section-right" style={{ flex: '0 0 34%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, alignSelf: 'stretch' }}>
            <CelebBanner />

            {/* Mini trust card — lấp đầy khoảng trống */}
            <div style={{
              flex: 1,
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 18,
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 10,
              minHeight: 0,
              overflow: 'hidden',
            }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text3)', letterSpacing: 1, textTransform: 'uppercase' }}>
                Cam kết HKL Store
              </div>
              {[
                { 
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>, 
                  label: 'Giao hàng miễn phí', sub: 'Toàn quốc từ 500K', 
                  color: '#3b82f6' 
                },
                { 
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>, 
                  label: '100% chính hãng', sub: 'Bảo hành nhà sản xuất', 
                  color: '#10b981' 
                },
                { 
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v6h6"></path><path d="M21 12A9 9 0 0 0 6 5.3L3 8"></path><path d="M21 22v-6h-6"></path><path d="M3 12a9 9 0 0 0 15 6.7l3-2.7"></path></svg>, 
                  label: 'Đổi trả 7 ngày', sub: 'Không cần lý do', 
                  color: '#8b5cf6' 
                },
              ].map((item) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 12, flexShrink: 0,
                    background: `${item.color}15`,
                    border: `1px solid ${item.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: item.color,
                  }}>{item.icon}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text)', lineHeight: 1.2 }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Responsive CSS cho toàn bộ layout */}
        <style>{`
          @media (min-width: 1024px) {
            .banner-section-left { min-height: 340px; }
            .category-bar { display: block; }
          }
          @media (max-width: 900px) and (min-width: 641px) {
            .banner-section-left { min-width: 55%; }
            .category-bar { display: block; }
          }
          @media (max-width: 640px) {
            .banner-section-row { flex-direction: column; }
            .banner-section-left { width: 100% !important; flex: none !important; }
            .banner-section-right { width: 100% !important; flex: none !important; }
            .category-bar { display: none; }
          }
          @media (max-width: 400px) {
            .banner-section-row { gap: 8px; }
          }
        `}</style>
      </section>

      {/* Beautiful Hot Sale Cuối Tuần */}
      <WeekendHotSale products={products} />

      {/* Hot products + 2 vertical banners */}
      <section className="container" style={{ padding: '0 20px 32px' }}>
        <SectionHeader title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 2px 6px rgba(249,115,22,0.4))' }}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>
            Sản phẩm nổi bật
          </span>
        } action="Xem tất cả" onAction={() => navigate('/category')} />
        <style>{`
          .hot-layout { display:grid; grid-template-columns:1fr 148px; gap:14px; align-items:start; }
          .hot-banners { display:flex; flex-direction:column; gap:12px; position:sticky; top:100px; }
          .hot-banner-item {
            border-radius:22px; overflow:hidden; cursor:pointer;
            position:relative; display:flex; text-decoration:none;
            min-height:280px;
            border:1px solid rgba(255,255,255,0.08);
            transition:transform 0.25s, box-shadow 0.25s, border-color 0.25s;
          }
          .hot-banner-item:hover {
            transform:translateY(-4px);
            box-shadow:0 18px 36px rgba(10,14,25,0.22);
            border-color:rgba(255,255,255,0.16);
          }
          .hot-banner-bg {
            position:absolute; inset:0;
            opacity:1;
          }
          .hot-banner-grid {
            position:absolute; inset:0; opacity:0.08; pointer-events:none;
            background-image:
              linear-gradient(rgba(255,255,255,0.65) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.65) 1px, transparent 1px);
            background-size: 22px 22px;
            mask-image: linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 80%);
          }
          .hot-banner-content {
            position:relative; z-index:2; width:100%;
            padding:14px 12px 12px;
            display:flex; flex-direction:column; justify-content:space-between;
            min-height:280px;
          }
          .hot-banner-chip {
            display:inline-flex; align-items:center; gap:6px;
            width:max-content;
            padding:6px 10px;
            border-radius:999px;
            background:rgba(255,255,255,0.12);
            border:1px solid rgba(255,255,255,0.14);
            color:#fff;
            backdrop-filter:blur(10px);
            font-size:10px;
            font-weight:800;
            letter-spacing:0.08em;
          }
          .hot-banner-visual {
            position:relative;
            height:110px;
            display:flex; align-items:center; justify-content:center;
            margin:10px 0 6px;
          }
          .hot-banner-device-glow {
            position:absolute; inset:10px;
            border-radius:999px;
            filter:blur(24px);
            opacity:0.85;
          }
          .hot-banner-device {
            position:relative;
            max-width:100%;
            max-height:106px;
            object-fit:contain;
            filter:drop-shadow(0 14px 26px rgba(0,0,0,0.35));
            transition:transform 0.3s ease;
          }
          .hot-banner-item:hover .hot-banner-device { transform:translateY(-4px) scale(1.04); }
          .hot-banner-fallback {
            width:88px; height:88px; border-radius:26px;
            display:flex; align-items:center; justify-content:center;
            background:rgba(255,255,255,0.1);
            border:1px solid rgba(255,255,255,0.14);
            color:#fff;
            font-size:34px;
            box-shadow:inset 0 1px 0 rgba(255,255,255,0.1);
          }
          .hot-banner-copy {
            color:#fff;
          }
          .hot-banner-brand {
            font-size:10px;
            font-weight:800;
            letter-spacing:0.18em;
            opacity:0.66;
            margin-bottom:6px;
          }
          .hot-banner-title {
            font-size:13px;
            font-weight:900;
            line-height:1.2;
            letter-spacing:-0.02em;
            margin-bottom:6px;
          }
          .hot-banner-subtitle {
            font-size:10px;
            line-height:1.45;
            color:rgba(255,255,255,0.72);
            margin-bottom:10px;
          }
          .hot-banner-specs {
            display:flex; flex-wrap:wrap; gap:6px;
            margin-bottom:10px;
          }
          .hot-banner-spec {
            border-radius:999px;
            padding:4px 8px;
            font-size:9px;
            font-weight:700;
            color:rgba(255,255,255,0.92);
            background:rgba(255,255,255,0.08);
            border:1px solid rgba(255,255,255,0.1);
          }
          .hot-banner-footer {
            display:flex; flex-direction:column; gap:4px;
          }
          .hot-banner-price {
            font-size:16px;
            font-weight:900;
            line-height:1.1;
            color:#fff;
          }
          .hot-banner-cta {
            display:inline-flex; align-items:center; gap:4px;
            font-size:10px;
            font-weight:800;
            color:#fff;
            opacity:0.92;
          }
          .hot-banner-cta-arrow {
            transition:transform 0.25s ease;
          }
          .hot-banner-item:hover .hot-banner-cta-arrow { transform:translateX(3px); }
          .hot-banner-side-line {
            position:absolute; top:14px; right:12px; bottom:14px; width:1px;
            background:linear-gradient(to bottom, transparent, rgba(255,255,255,0.25), transparent);
            opacity:0.55;
          }
          @media (max-width:900px) {
            .hot-layout { grid-template-columns:1fr 120px; gap:10px; }
            .hot-banner-item, .hot-banner-content { min-height:240px; }
            .hot-banner-visual { height:92px; }
            .hot-banner-device { max-height:88px; }
            .hot-banner-title { font-size:12px; }
            .hot-banner-price { font-size:14px; }
          }
          @media (max-width:640px) {
            .hot-layout { grid-template-columns:1fr; }
            .hot-banners { flex-direction:row; position:static; }
            .hot-banner-item {
              flex:1;
              min-height:156px !important;
            }
            .hot-banner-content {
              min-height:156px !important;
              padding:12px;
            }
            .hot-banner-visual {
              position:absolute;
              right:8px;
              top:12px;
              width:80px;
              height:80px;
              margin:0;
            }
            .hot-banner-device {
              max-height:76px;
            }
            .hot-banner-fallback {
              width:64px; height:64px; font-size:26px; border-radius:18px;
            }
            .hot-banner-copy {
              max-width:calc(100% - 74px);
            }
            .hot-banner-subtitle,
            .hot-banner-specs {
              display:none;
            }
            .hot-banner-title {
              font-size:12px;
              margin-bottom:10px;
            }
            .hot-banner-price {
              font-size:13px;
            }
          }
          @media (max-width:400px) {
            .hot-banners { display:none; }
          }
        `}</style>

        <div className="hot-layout">
          {/* Product grid */}
          <div className="grid-products stagger">
            {hotProducts.map((p, i) => <ProductCard key={p.id} product={p} animDelay={i * 0.05} />)}
          </div>

          {/* 2 Vertical banners */}
          <div className="hot-banners">
            {hotPromoBanners.map((banner) => (
              <a
                key={banner.key}
                className="hot-banner-item"
                href="#"
                onClick={(e) => { e.preventDefault(); navigate(banner.route); }}
              >
                <div className="hot-banner-bg" style={{ background: `${banner.glow}, ${banner.gradient}` }} />
                <div className="hot-banner-grid" />
                <div
                  style={{
                    position: 'absolute',
                    inset: 'auto -10% -24% auto',
                    width: 118,
                    height: 118,
                    borderRadius: '50%',
                    background: `${banner.accent}18`,
                    filter: 'blur(8px)',
                    border: `1px solid ${banner.accent}26`,
                  }}
                />
                <div className="hot-banner-side-line" />

                <div className="hot-banner-content">
                  <div>
                    <div className="hot-banner-chip">
                      {banner.icon}
                      <span>Flagship</span>
                    </div>

                    <div className="hot-banner-visual">
                      <div
                        className="hot-banner-device-glow"
                        style={{ background: `radial-gradient(circle, ${banner.accent}55 0%, transparent 68%)` }}
                      />
                      {banner.image ? (
                        <img
                          src={banner.image}
                          alt={banner.title}
                          className="hot-banner-device"
                          onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div className="hot-banner-fallback">📱</div>
                      )}
                    </div>

                    <div className="hot-banner-copy">
                      <div className="hot-banner-brand">{banner.brand}</div>
                      <div className="hot-banner-title">{banner.title}</div>
                      <div className="hot-banner-subtitle">{banner.subtitle}</div>
                      <div className="hot-banner-specs">
                        <span className="hot-banner-spec">{banner.chip}</span>
                        <span className="hot-banner-spec">{banner.feature}</span>
                      </div>
                    </div>
                  </div>

                  <div className="hot-banner-footer">
                    <div className="hot-banner-price">{banner.price}</div>
                    <div className="hot-banner-cta">
                      <span>{banner.cta}</span>
                      <ChevronRight size={13} className="hot-banner-cta-arrow" />
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>


      {/* New products */}
      <section className="container" style={{ padding: '0 20px 32px' }}>
        <SectionHeader title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 2px 6px rgba(245,158,11,0.4))' }}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
            Sản phẩm mới
          </span>
        } action="Xem tất cả" onAction={() => navigate('/category?sort=newest')} />
        <div className="grid-products stagger">
          {newProducts.map((p, i) => <ProductCard key={p.id} product={p} animDelay={i * 0.05} />)}
        </div>
      </section>

      {/* Brands */}
      {brandsList.length > 0 && (
        <section className="container" style={{ padding: '0 20px 32px' }}>
          <SectionHeader title={
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 2px 6px rgba(59,130,246,0.4))' }}><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path></svg>
              Thương hiệu nổi bật
            </span>
          } />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 8 }}>
            {brandsList.map((b, i) => (
              <button key={b.id} onClick={() => navigate(`/category/${b.id}`)}
              style={{
                background: 'var(--card)', border: '1.5px solid var(--border)',
                borderRadius: 14, padding: '12px 8px', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                transition: 'all 0.25s',
                animation: `slideUp 0.4s ease ${i * 0.04}s both`,
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--primary)'; (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 18px rgba(0,0,0,0.1)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.transform = 'none'; (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}>
              <BrandIcon brand={(b.name || '').toLowerCase()} size={24} />
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)', letterSpacing: 0.2 }}>{b.name}</span>
            </button>
          ))}
        </div>
      </section>
      )}

      {/* Member benefits */}
      <section className="container" style={{ padding: '0 20px 48px' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary-bg) 0%, var(--card) 100%)',
          borderRadius: 22, padding: '28px 24px',
          border: '1px solid var(--primary-border)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -30, right: -30, width: 150, height: 150, borderRadius: '50%', background: 'rgba(220,38,38,0.06)' }} />
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
              Tại sao chọn HKL Store
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.01em' }}>Đặc quyền dành riêng cho bạn</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
            {[
              { icon: <GraduationCap size={26} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', title: 'HKL-Student', desc: 'Ưu đãi thêm đến 10% cho sinh viên với thẻ SV hợp lệ' },
              { icon: <Crown size={26} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', title: 'HKL-Member', desc: 'Chiết khấu đến 5% + tích điểm đổi quà hấp dẫn' },
              { icon: <Truck size={26} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)', title: 'Miễn phí giao hàng', desc: 'Cho đơn hàng từ 300.000đ trên toàn quốc' },
              { icon: <Shield size={26} />, color: 'var(--primary)', bg: 'var(--primary-bg)', title: 'Bảo hành chính hãng', desc: 'Bảo hành 12-24 tháng, hỗ trợ 24/7 tận tâm' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 16px',
                background: 'var(--card)', borderRadius: 16, border: '1px solid var(--border)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
              >
                <div style={{
                  width: 50, height: 50, borderRadius: 14,
                  background: item.bg, color: item.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>{item.icon}</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 4, color: item.color }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
