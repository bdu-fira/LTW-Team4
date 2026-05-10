import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Search, ShoppingCart, Heart, User,
  Menu, MapPin, ChevronDown, X, Clock, TrendingUp,
  Package, LogOut, Settings, Headphones, Crown, GraduationCap, Star
} from 'lucide-react';
import { useApp } from '../App';
import { CATEGORIES, formatPrice } from '../types';
import CategoryMenu from './CategoryMenu';

/* ─────────────────────────────────────────
   NAV LINK (Trang chủ / Tất cả sách...)
───────────────────────────────────────── */
function NavLink({ to, label, active }: { to: string; label: string; active?: boolean }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      style={{
        background: 'none', border: 'none',
        color: active ? '#fff' : 'rgba(255,255,255,0.78)',
        fontSize: 13, fontWeight: active ? 700 : 500,
        cursor: 'pointer', padding: '6px 12px', borderRadius: 8,
        position: 'relative', transition: 'color 0.2s',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
      onMouseLeave={e => (e.currentTarget.style.color = active ? '#fff' : 'rgba(255,255,255,0.78)')}
    >
      {label}
      {active && (
        <span style={{
          position: 'absolute', bottom: 0, left: '50%',
          transform: 'translateX(-50%)',
          width: 18, height: 2, borderRadius: 2,
          background: 'rgba(255,255,255,0.9)',
        }} />
      )}
    </button>
  );
}

/* ─────────────────────────────────────────
   ICON BUTTON (cart / favorites / theme)
───────────────────────────────────────── */
function NavIconBtn({
  onClick, label, badge, children,
}: {
  onClick: () => void;
  label: string;
  badge?: number;
  children: React.ReactNode;
}) {
  return (
    <button onClick={onClick} className="nav-icon-btn" style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
      background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff',
      width: 44, height: 44, borderRadius: 14, cursor: 'pointer',
      justifyContent: 'center', position: 'relative',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      backdropFilter: 'blur(8px)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05), inset 0 1px 1px rgba(255,255,255,0.1)',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.22)';
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.2)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05), inset 0 1px 1px rgba(255,255,255,0.1)';
      }}
    >
      {children}
      <span className="nav-icon-label" style={{ fontSize: 9, fontWeight: 700, opacity: 0.9, lineHeight: 1 }}>{label}</span>
      {!!badge && badge > 0 && (
        <span style={{
          position: 'absolute', top: -4, right: -4,
          background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', color: '#fff', fontSize: 10, fontWeight: 900,
          width: 18, height: 18, borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(245,158,11,0.4)',
          border: '2px solid rgba(255,255,255,0.2)',
          animation: 'countPulse 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}>{badge > 9 ? '9+' : badge}</span>
      )}
    </button>
  );
}

/* ═══════════════════════════════════════════════
   MAIN NAVBAR
═══════════════════════════════════════════════ */
export default function Navbar() {
  const { theme, toggleTheme, user, setLoginOpen, cartCount, favorites, logout, products } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Hồ Chí Minh');
  const searchRef = useRef<HTMLInputElement>(null);
  const { searchHistory, addSearchHistory } = useApp();

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return products
      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 6);
  }, [searchQuery, products]);

  const hotKeywords = ['iPhone 17 Pro', 'Galaxy S26 Ultra', 'MacBook Air M4', 'AirPods Pro 3', 'Xiaomi 15 Ultra'];
  const cities = ['Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'Huế', 'Nha Trang', 'Vũng Tàu', 'Đà Lạt', 'Biên Hòa', 'Bình Dương', 'Long An', 'Quảng Ninh'];

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (q: string) => {
    if (!q.trim()) return;
    addSearchHistory(q);
    setSearchOpen(false);
    setSearchQuery('');
    navigate(`/category?q=${encodeURIComponent(q)}`);
  };

  const isDark = theme === 'dark';
  const navBg = isDark ? 'rgba(10, 10, 10, 0.75)' : 'rgba(215, 0, 24, 0.85)';

  const isHome = location.pathname === '/';
  const isCategory = location.pathname.startsWith('/category');

  return (
    <>
      {/* ════════ NAVBAR ════════ */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: navBg, color: '#fff',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        transition: 'background 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 30px rgba(0,0,0,0.1)',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', height: 60, gap: 10 }}>

          {/* ── Logo ── */}
          <Link to="/" style={{
            display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, textDecoration: 'none',
            fontFamily: "'Plus Jakarta Sans', 'Be Vietnam Pro', sans-serif"
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 12,
              background: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              {/* Abstract 3D Cube / Tech Polygon Logo */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7.5V16.5L12 22L22 16.5V7.5L12 2Z" stroke="url(#logoGrad1)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 22V12" stroke="url(#logoGrad2)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 7.5L12 12L2 7.5" stroke="url(#logoGrad3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                  <linearGradient id="logoGrad1" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#b91c1c"/>
                    <stop offset="1" stopColor="#ef4444"/>
                  </linearGradient>
                  <linearGradient id="logoGrad2" x1="12" y1="12" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#dc2626"/>
                    <stop offset="1" stopColor="#b91c1c"/>
                  </linearGradient>
                  <linearGradient id="logoGrad3" x1="2" y1="7.5" x2="22" y2="7.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ef4444"/>
                    <stop offset="1" stopColor="#f87171"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ fontWeight: 900, fontSize: 18, color: '#fff', letterSpacing: 0.5, lineHeight: 1 }}>HKL</span>
              <span className="hide-mobile" style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: 2, lineHeight: 1, marginTop: 3 }}>STORE</span>
            </div>
          </Link>

          {/* ── Category button ── */}
          <button
            onClick={() => setCategoryOpen(!categoryOpen)}
            className="hide-mobile"
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.12)',
              color: '#fff', padding: '9px 18px', borderRadius: 14,
              fontSize: 14, fontWeight: 700, cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', whiteSpace: 'nowrap', flexShrink: 0,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05), inset 0 1px 1px rgba(255,255,255,0.15)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.2)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05), inset 0 1px 1px rgba(255,255,255,0.15)';
            }}
          >
            <Menu size={16} /> Danh mục
          </button>


          {/* ── Search bar ── */}
          <div
            onClick={() => setSearchOpen(true)}
            style={{
              flex: 1, minWidth: 0,
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.18)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 24, padding: '0 6px 0 18px',
              height: 42, cursor: 'text',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              backdropFilter: 'blur(10px)',
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.1)',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.25)';
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.3)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.18)';
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.15)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Bạn cần tìm gì?
            </span>
            <div style={{
              width: 32, height: 32, borderRadius: 16,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)',
              border: '1px solid rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}>
              <Search size={15} color="#fff" />
            </div>
          </div>

          {/* ── Nav links (desktop) ── */}
          <div className="hide-tablet" style={{ display: 'flex', alignItems: 'center', gap: 0, flexShrink: 0 }}>
            <NavLink to="/" label="Trang chủ" active={isHome} />
            <NavLink to="/category" label="Tất cả sản phẩm" active={isCategory} />
            <NavLink to="/warranty" label="Bảo hành" active={location.pathname === '/warranty'} />
          </div>

          {/* ── Theme toggle — Uiverse RiccardoRapelli ── */}
          <label
            className="rr-switch hide-tablet"
            title={isDark ? 'Chuyển sang sáng' : 'Chuyển sang tối'}
            style={{ margin: '0 6px', alignSelf: 'center' }}
          >
            <input id="rr-input" type="checkbox" checked={isDark} onChange={toggleTheme} />
            <div className="rr-slider rr-round">
              <div className="rr-sun-moon">
                <svg id="rr-moon-dot-1" className="rr-moon-dot" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-moon-dot-2" className="rr-moon-dot" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-moon-dot-3" className="rr-moon-dot" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-light-ray-1" className="rr-light-ray" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-light-ray-2" className="rr-light-ray" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-light-ray-3" className="rr-light-ray" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-cloud-1" className="rr-cloud-dark" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-cloud-2" className="rr-cloud-dark" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-cloud-3" className="rr-cloud-dark" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-cloud-4" className="rr-cloud-light" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-cloud-5" className="rr-cloud-light" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
                <svg id="rr-cloud-6" className="rr-cloud-light" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>
              </div>
              <div className="rr-stars">
                <svg id="rr-star-1" className="rr-star" viewBox="0 0 20 20"><path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"/></svg>
                <svg id="rr-star-2" className="rr-star" viewBox="0 0 20 20"><path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"/></svg>
                <svg id="rr-star-3" className="rr-star" viewBox="0 0 20 20"><path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"/></svg>
                <svg id="rr-star-4" className="rr-star" viewBox="0 0 20 20"><path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"/></svg>
              </div>
            </div>
          </label>

          {/* ── Right actions ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>

            {/* Favorites */}
            <NavIconBtn onClick={() => navigate('/profile?tab=favorites')} label="Yêu thích" badge={favorites.length}>
              <Heart size={17} />
            </NavIconBtn>

            {/* Cart */}
            <NavIconBtn onClick={() => navigate('/cart')} label="Giỏ hàng" badge={cartCount}>
              <ShoppingCart size={17} />
            </NavIconBtn>

            {/* Divider */}
            <div className="hide-mobile" style={{ width: 1, height: 30, background: 'rgba(255,255,255,0.2)', margin: '0 4px' }} />

            {/* ── User section ── */}
            {user ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', padding: '6px 14px 6px 6px', borderRadius: 16,
                    cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    backdropFilter: 'blur(8px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05), inset 0 1px 1px rgba(255,255,255,0.1)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.22)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.2)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05), inset 0 1px 1px rgba(255,255,255,0.1)';
                  }}
                >
                  <div style={{
                    width: 34, height: 34, borderRadius: 12,
                    background: 'linear-gradient(135deg, #f97316, #ef4444)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 15, fontWeight: 800, color: '#fff',
                    overflow: 'hidden', flexShrink: 0,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  }}>
                    {(user as any).avatar
                      ? <img src={(user as any).avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                      : user.name[0]}
                  </div>
                  <div className="hide-mobile" style={{ textAlign: 'left', lineHeight: 1.2 }}>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 1 }}>Xin chào</div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{user.name.split(' ').pop()}</div>
                  </div>
                </button>

                {userMenuOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 5 }} onClick={() => setUserMenuOpen(false)} />
                    <div className="animate-slideDown" style={{
                      position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                      background: 'var(--card)', borderRadius: 20,
                      boxShadow: '0 20px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08)',
                      minWidth: 260, overflow: 'hidden',
                      border: '1px solid var(--border)', zIndex: 10,
                    }}>
                      {/* Header gradient */}
                      <div style={{
                        background: 'linear-gradient(135deg, var(--primary) 0%, #991b1b 70%, #7c3aed 100%)',
                        padding: '20px 18px 22px', position: 'relative', overflow: 'hidden',
                      }}>
                        <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                        <div style={{ position: 'absolute', bottom: -10, left: 20, width: 50, height: 50, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 13, position: 'relative', zIndex: 1 }}>
                          <div style={{
                            width: 52, height: 52, borderRadius: 16, overflow: 'hidden', flexShrink: 0,
                            background: 'linear-gradient(135deg,#f97316,#ef4444)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 22, fontWeight: 900, color: '#fff',
                            border: '2.5px solid rgba(255,255,255,0.35)',
                            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
                          }}>
                            {(user as any).avatar
                              ? <img src={(user as any).avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                              : user.name[0]}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 15, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>{user.email || user.phone}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 12, position: 'relative', zIndex: 1 }}>
                          <span style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, backdropFilter: 'blur(8px)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Crown size={14} color="#fbbf24" strokeWidth={2.5} /> {user.rank}
                          </span>
                          {user.isStudent && (
                            <span style={{ background: 'rgba(16,185,129,0.25)', border: '1px solid rgba(16,185,129,0.4)', color: '#6ee7b7', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <GraduationCap size={14} color="#6ee7b7" strokeWidth={2.5} /> HKL-Student
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Points bar */}
                      <div style={{ padding: '12px 16px', background: 'var(--card2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Star size={16} color="#f59e0b" fill="#f59e0b" /> Điểm tích lũy
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--primary)' }}>{user.points.toLocaleString('vi-VN')} điểm</div>
                      </div>

                      {/* Menu items */}
                      <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {[
                          { label: 'Hồ sơ cá nhân', icon: <User size={18} strokeWidth={2.5} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', path: '/profile' },
                          { label: 'Đơn hàng của tôi', icon: <Package size={18} strokeWidth={2.5} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', path: '/profile?tab=orders' },
                          { label: 'Sản phẩm yêu thích', icon: <Heart size={18} strokeWidth={2.5} />, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', path: '/profile?tab=favorites' },
                          ...(user.role === 'admin' ? [{ label: 'Quản trị Admin', icon: <Settings size={18} strokeWidth={2.5} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)', path: '/admin' }] : []),
                          ...(user.role === 'support' ? [{ label: 'Hỗ trợ Chat', icon: <Headphones size={18} strokeWidth={2.5} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', path: '/support/chat' }] : []),
                        ].map(item => (
                          <button key={item.label} onClick={() => { navigate(item.path); setUserMenuOpen(false); }} style={{
                            width: '100%', background: 'none', border: 'none',
                            padding: '12px 14px', textAlign: 'left', cursor: 'pointer',
                            color: 'var(--text)', fontSize: 14, fontWeight: 600,
                            display: 'flex', alignItems: 'center', gap: 14,
                            borderRadius: 14, transition: 'all 0.2s',
                          }}
                            onMouseEnter={e => {
                              (e.currentTarget as HTMLButtonElement).style.background = 'var(--hover)';
                              (e.currentTarget.querySelector('.icon-wrapper') as HTMLDivElement).style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={e => {
                              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                              (e.currentTarget.querySelector('.icon-wrapper') as HTMLDivElement).style.transform = 'scale(1)';
                            }}
                          >
                            <div className="icon-wrapper" style={{ width: 38, height: 38, borderRadius: 12, background: item.bg, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'transform 0.2s' }}>
                              {item.icon}
                            </div>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>

                      {/* Logout */}
                      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
                        <button onClick={() => { setUserMenuOpen(false); logout(); }} style={{
                          width: '100%', background: 'var(--primary-bg)', border: '1px solid var(--primary-border)',
                          padding: '14px 16px', textAlign: 'left', cursor: 'pointer',
                          color: 'var(--primary)', fontSize: 14, fontWeight: 700,
                          display: 'flex', alignItems: 'center', gap: 14,
                          borderRadius: 16, transition: 'all 0.2s',
                        }}
                          onMouseEnter={e => { 
                            (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary)'; 
                            (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                            (e.currentTarget.querySelector('.logout-icon') as HTMLDivElement).style.color = '#fff';
                            (e.currentTarget.querySelector('.logout-icon') as HTMLDivElement).style.background = 'rgba(255,255,255,0.2)';
                          }}
                          onMouseLeave={e => { 
                            (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-bg)'; 
                            (e.currentTarget as HTMLButtonElement).style.color = 'var(--primary)';
                            (e.currentTarget.querySelector('.logout-icon') as HTMLDivElement).style.color = 'var(--primary)';
                            (e.currentTarget.querySelector('.logout-icon') as HTMLDivElement).style.background = 'rgba(220,38,38,0.1)';
                          }}
                        >
                          <div className="logout-icon" style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(220,38,38,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                            <LogOut size={18} strokeWidth={2.5} />
                          </div>
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* ── Not logged in ── */
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  onClick={() => setLoginOpen(true)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    background: '#fff', border: 'none',
                    color: navBg, padding: '8px 18px', borderRadius: 20,
                    fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
                    transition: 'transform 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.25)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.15)'; }}
                >
                  <User size={14} /> Đăng Nhập
                </button>
                <button
                  onClick={() => setLoginOpen(true)}
                  className="hide-mobile"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)',
                    color: '#fff', padding: '8px 14px', borderRadius: 20,
                    fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.25)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Mobile category strip ── */}
        <div className="mobile-category-nav" style={{
          background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          overflowX: 'auto', whiteSpace: 'nowrap',
          WebkitOverflowScrolling: 'touch',
          borderTop: '1px solid rgba(255,255,255,0.05)'
        }}>
          <div className="container" style={{ display: 'flex', gap: 0 }}>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => navigate(`/category?cat=${c.id}`)} style={{
                background: 'none', border: 'none', color: '#fff',
                padding: '8px 14px', cursor: 'pointer',
                fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap',
                opacity: 0.85, transition: 'opacity 0.2s',
              }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '0.85')}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <style>{`
          .mobile-category-nav { display: none !important; }
          @media (max-width: 768px) { .mobile-category-nav { display: block !important; } }

          /* ── Uiverse RiccardoRapelli Theme Switch ── */
          .rr-switch {
            position:relative;
            display:inline-flex;
            align-items:center;
            justify-content:center;
            width:52px;
            height:30px;
          }
          #rr-input { opacity:0; width:0; height:0; position:absolute; }
          .rr-slider {
            position:absolute; cursor:pointer;
            top:0; left:0; right:0; bottom:0;
            background-color:#2196f3;
            transition:0.4s; z-index:0; overflow:hidden;
          }
          .rr-sun-moon {
            position:absolute;
            height:22px; width:22px;
            left:4px; bottom:4px;
            background-color:yellow;
            transition:0.4s;
          }
          #rr-input:checked + .rr-slider { background-color:#1a1a2e; }
          #rr-input:checked + .rr-slider .rr-sun-moon {
            transform:translateX(22px);
            background-color:white;
            animation:rr-rotate .6s ease-in-out both;
          }
          .rr-moon-dot { opacity:0; transition:0.4s; fill:gray; }
          #rr-input:checked + .rr-slider .rr-sun-moon .rr-moon-dot { opacity:1; }
          .rr-round { border-radius:999px; }
          .rr-round .rr-sun-moon { border-radius:50%; }
          #rr-moon-dot-1 { left:8px;  top:2px;  position:absolute; width:5px; height:5px; z-index:4; }
          #rr-moon-dot-2 { left:2px;  top:8px;  position:absolute; width:8px; height:8px; z-index:4; }
          #rr-moon-dot-3 { left:14px; top:15px; position:absolute; width:3px; height:3px; z-index:4; }
          .rr-light-ray { position:absolute; z-index:-1; fill:white; opacity:0.1; }
          #rr-light-ray-1 { left:-6px;  top:-6px;  width:34px; height:34px; }
          #rr-light-ray-2 { left:-50%;  top:-50%;  width:44px; height:44px; }
          #rr-light-ray-3 { left:-14px; top:-14px; width:48px; height:48px; }
          .rr-cloud-light { position:absolute; fill:#eee; animation:rr-cloud-move 6s infinite; }
          .rr-cloud-dark  { position:absolute; fill:#ccc; animation:rr-cloud-move 6s infinite; animation-delay:1s; }
          #rr-cloud-1 { left:24px; top:12px; width:32px; }
          #rr-cloud-2 { left:35px; top:8px;  width:16px; }
          #rr-cloud-3 { left:14px; top:19px; width:24px; }
          #rr-cloud-4 { left:28px; top:14px; width:32px; }
          #rr-cloud-5 { left:38px; top:10px; width:16px; }
          #rr-cloud-6 { left:17px; top:20px; width:24px; }
          @keyframes rr-cloud-move {
            0%   { transform:translateX(0px); }
            40%  { transform:translateX(4px); }
            80%  { transform:translateX(-4px); }
            100% { transform:translateX(0px); }
          }
          .rr-stars { transform:translateY(-26px); opacity:0; transition:0.4s; }
          .rr-star  { fill:white; position:absolute; transition:0.4s; animation:rr-star-twinkle 2s infinite; }
          #rr-input:checked + .rr-slider .rr-stars { transform:translateY(0); opacity:1; }
          #rr-star-1 { width:16px; top:2px;  left:3px;  animation-delay:0.3s; }
          #rr-star-2 { width:5px;  top:13px; left:3px; }
          #rr-star-3 { width:10px; top:16px; left:8px; animation-delay:0.6s; }
          #rr-star-4 { width:14px; top:0px;  left:15px; animation-delay:1.3s; }
          @keyframes rr-star-twinkle {
            0%   { transform:scale(1); }
            40%  { transform:scale(1.2); }
            80%  { transform:scale(0.8); }
            100% { transform:scale(1); }
          }
          @keyframes rr-rotate {
            0%   { transform:translateX(22px) rotate(0deg); }
            100% { transform:translateX(22px) rotate(360deg); }
          }

          /* ── Navbar Mobile Responsive ── */
          @media (max-width: 768px) {
            .nav-icon-btn {
              width: 36px !important; height: 36px !important;
              border-radius: 10px !important;
            }
            .nav-icon-btn span { font-size: 0 !important; }
          }
          @media (max-width: 480px) {
            .nav-icon-btn {
              width: 32px !important; height: 32px !important;
              border-radius: 8px !important;
            }
          }
        `}</style>
      </nav>

      {/* ════════ CATEGORY MEGA MENU ════════ */}
      {categoryOpen && (
        <div className="overlay" style={{ zIndex: 999, backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '96px 16px 16px' }}
          onClick={() => setCategoryOpen(false)}>
          <div className="animate-slideDown" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 1000 }}>
            <CategoryMenu onClose={() => setCategoryOpen(false)} />
          </div>
        </div>
      )}

      {/* ════════ LOCATION PICKER ════════ */}
      {locationOpen && (
        <div className="overlay" style={{ zIndex: 1001, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '64px 16px 16px' }} onClick={() => setLocationOpen(false)}>
          <div className="animate-slideDown" onClick={e => e.stopPropagation()} style={{
            background: 'var(--card)', borderRadius: 16,
            boxShadow: 'var(--shadow-lg)', padding: 24, width: '100%', maxWidth: 480,
          }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} /> Chọn tỉnh thành
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {cities.map(c => (
                <button key={c} onClick={() => { setSelectedCity(c); setLocationOpen(false); }} style={{
                  background: selectedCity === c ? 'var(--primary)' : 'var(--card2)',
                  color: selectedCity === c ? '#fff' : 'var(--text)',
                  border: `1.5px solid ${selectedCity === c ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 20, padding: '7px 16px', fontSize: 13, fontWeight: 500,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}>{c}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ════════ SEARCH OVERLAY ════════ */}
      {searchOpen && (
        <div className="overlay" style={{ zIndex: 1002, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '72px 16px 16px' }} onClick={() => setSearchOpen(false)}>
          <div className="animate-scaleIn" onClick={e => e.stopPropagation()} style={{
            background: 'var(--card)', borderRadius: 18,
            boxShadow: 'var(--shadow-lg)', width: '100%', maxWidth: 640,
            maxHeight: '85vh', overflow: 'auto',
          }}>
            {/* Input */}
            <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <div style={{
                flex: 1, display: 'flex', alignItems: 'center', gap: 8,
                border: '2px solid var(--primary)', borderRadius: 12, padding: '0 12px',
                background: 'var(--bg)',
              }}>
                <Search size={18} style={{ color: 'var(--text3)', flexShrink: 0 }} />
                <input
                  ref={searchRef} value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch(searchQuery)}
                  placeholder="Tìm kiếm sản phẩm..."
                  style={{
                    flex: 1, border: 'none', outline: 'none', background: 'transparent',
                    color: 'var(--text)', fontSize: 15, padding: '11px 0',
                  }}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', display: 'flex', padding: 2 }}>
                    <X size={16} />
                  </button>
                )}
              </div>
              <button onClick={() => handleSearch(searchQuery)} className="btn-primary" style={{ padding: '0 20px', borderRadius: 12 }}>
                Tìm
              </button>
            </div>

            <div style={{ padding: 16 }}>
              {/* Suggestions */}
              {searchQuery && suggestions.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Gợi ý sản phẩm</div>
                  {suggestions.map(p => (
                    <div key={p.id} onClick={() => { setSearchOpen(false); navigate(`/product/${p.id}`); }}
                      style={{ padding: '10px 12px', cursor: 'pointer', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12, transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <img src={p.image} alt="" style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 8, background: 'var(--card2)' }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="line-clamp-1" style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</div>
                        <div style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 700 }}>{formatPrice(p.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* History + Trending */}
              {!searchQuery && (
                <>
                  {searchHistory.length > 0 && (
                    <div style={{ marginBottom: 18 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={13} /> Tìm kiếm gần đây
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {searchHistory.map((h, i) => (
                          <button key={i} onClick={() => handleSearch(h)} style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 20, padding: '6px 14px', fontSize: 13, cursor: 'pointer', color: 'var(--text)', fontWeight: 400, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Clock size={12} style={{ color: 'var(--text3)' }} /> {h}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <TrendingUp size={13} /> Xu hướng tìm kiếm
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {hotKeywords.map((k, i) => (
                        <button key={i} onClick={() => handleSearch(k)} style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 20, padding: '6px 14px', fontSize: 13, cursor: 'pointer', color: 'var(--primary)', fontWeight: 500 }}>🔥 {k}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
