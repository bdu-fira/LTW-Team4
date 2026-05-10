import { useState, useCallback, useMemo, createContext, useContext, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { type Product, type CartItem, type User, type Order, type Review, SAMPLE_REVIEWS } from './types';
import Navbar from './components/Navbar';
import LoginModal from './components/LoginModal';
import ChatWidget from './components/ChatWidget';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import UserProfile from './pages/UserProfile';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import OAuthSuccess from './pages/OAuthSuccess';
import ResetPassword from './pages/ResetPassword';
import OrderTracking from './pages/OrderTracking';
import SupportChat from './pages/SupportChat';
import SupportReviews from './pages/SupportReviews';
import WarrantyPage from './pages/WarrantyPage';
import About from './pages/About';
import Careers from './pages/Careers';
import Partnership from './pages/Partnership';
import PolicyPage from './pages/PolicyPage';
import TechNews from './pages/TechNews';
import TrackOrderInput from './pages/TrackOrderInput';
import { orderApi, authApi, getBaseUrl, accessoryApi } from './components/api';
import { useRealtimeEvents } from './hooks/useRealtimeEvents';
import SupportRoute from './components/SupportRoute';
/* ══════════════════════════════════════
   INITIAL LOADER
   ══════════════════════════════════════ */
function InitialLoader() {
  const { productsLoading, productsError } = useApp();
  const [fade, setFade] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    // Đảm bảo loader hiện ít nhất 600ms để không bị nháy giật
    const timer = setTimeout(() => setMinTimePassed(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Nếu ĐÃ TẢI XONG (productsLoading = false) 
    // VÀ KHÔNG LỖI (productsError = null) 
    // VÀ đã qua 600ms -> bắt đầu hiệu ứng fade out
    if (!productsLoading && !productsError && minTimePassed) {
      setFade(true);
      const timer = setTimeout(() => setRemoved(true), 400);
      return () => clearTimeout(timer);
    }
    // Nếu có lỗi (productsError) -> Sẽ không bao giờ gọi setFade(true) -> Loader hiện quài luôn
  }, [productsLoading, productsError, minTimePassed]);

  if (removed) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 999999,
      background: 'rgba(0, 0, 0, 0.4)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: fade ? 0 : 1, transition: 'opacity 0.4s ease',
      pointerEvents: 'none'
    }}>
      <style>{`
        @keyframes init-pulse {
          0% { transform: scale(0.9); opacity: 0.5; }
          50% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(0.9); opacity: 0.5; }
        }
      `}</style>
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 10px 30px rgba(220,38,38,0.2)',
        animation: 'init-pulse 1s infinite ease-in-out',
        marginBottom: 20
      }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7.5V16.5L12 22L22 16.5V7.5L12 2Z" stroke="url(#initGrad1)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M12 22V12" stroke="url(#initGrad2)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M22 7.5L12 12L2 7.5" stroke="url(#initGrad3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <defs>
            <linearGradient id="initGrad1" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#b91c1c"/><stop offset="1" stopColor="#ef4444"/>
            </linearGradient>
            <linearGradient id="initGrad2" x1="12" y1="12" x2="12" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#dc2626"/><stop offset="1" stopColor="#b91c1c"/>
            </linearGradient>
            <linearGradient id="initGrad3" x1="2" y1="7.5" x2="22" y2="7.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ef4444"/><stop offset="1" stopColor="#f87171"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div style={{ 
        fontWeight: 900, fontSize: 28, letterSpacing: 1,
        background: 'linear-gradient(135deg, #dc2626, #ea580c)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>HKL STORE</div>
      {productsError && (
        <div style={{ 
          marginTop: 16, fontSize: 13, fontWeight: 600, color: '#ef4444', 
          background: 'rgba(255,255,255,0.95)', padding: '6px 14px', borderRadius: 20,
          boxShadow: '0 4px 12px rgba(239,68,68,0.2)'
        }}>
          ⚠️ Đang chờ kết nối Database...
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   APP CONTEXT
   ══════════════════════════════════════ */
interface Notification {
  msg: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface ContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: User | null;
  setUser: (u: User | null) => void;
  cart: CartItem[];
  addToCart: (p: Product, qty?: number) => void;
  removeFromCart: (id: number) => void;
  updateCartQty: (id: number, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  favorites: Product[];
  toggleFavorite: (p: Product) => void;
  isFavorite: (id: number) => boolean;
  orders: Order[];
  addOrder: (o: Order) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  fetchOrders: () => void;
  reviews: Review[];
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  productsLoading: boolean;
  productsError: string | null;
  notify: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  searchHistory: string[];
  addSearchHistory: (q: string) => void;
  loginOpen: boolean;
  setLoginOpen: (v: boolean) => void;
  logout: () => void;
}

export const AppContext = createContext<ContextValue>(null!);
export const useApp = () => useContext(AppContext);

/* ══════════════════════════════════════
   FOOTER
   ══════════════════════════════════════ */
function Footer() {
  return (
    <footer style={{
      background: 'var(--footer-bg)', color: '#fff', padding: '48px 20px 24px',
      marginTop: 48,
    }}>
      <style>{`
        .uv-social-card { display:flex; height:56px; width:224px; gap:4px; }
        .uv-social-card a {
          position:relative; display:flex; align-items:center; justify-content:center;
          width:25%; color:#fff; text-decoration:none;
          transition:.25s; border-radius:14px; overflow:hidden;
        }
        .uv-social-card a svg {
          width:55%; height:auto; fill:#fff;
          transition:opacity .25s, transform .25s;
          z-index:2; pointer-events:none;
        }
        .uv-social-card a:hover { animation:uv-bounce .4s linear; }
        .uv-social-card a.sl-github:hover  { background:#1a1e22; }
        .uv-social-card a.sl-facebook:hover { background:#1877f2; }
        .uv-social-card a.sl-google:hover  { background:#ea4335; }
        .uv-social-card a.sl-youtube:hover  { background:#ff0000; }
        @keyframes uv-bounce {
          40% { transform:scale(1.35); }
          60% { transform:scale(0.82); }
          80% { transform:scale(1.18); }
          100% { transform:scale(1); }
        }
      `}</style>

      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 36, marginBottom: 36,
        }}>
          <div>
            <div style={{
              fontWeight: 900, fontSize: 22, marginBottom: 14,
              background: 'linear-gradient(135deg, #f97316, #ef4444)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>HKL STORE</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
              Hệ thống bán lẻ điện thoại, laptop và phụ kiện công nghệ hàng đầu Việt Nam.
              Cam kết hàng chính hãng, giá tốt nhất.
            </p>

            {/* Uiverse Social Card */}
            <div className="uv-social-card" style={{ marginTop: 18 }}>
              {/* GitHub */}
              <a className="sl-github" href="https://github.com" target="_blank" rel="noopener noreferrer" title="GitHub">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 496 512">
                  <path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8z"/>
                </svg>
              </a>
              {/* Facebook */}
              <a className="sl-facebook" href="https://facebook.com" target="_blank" rel="noopener noreferrer" title="Facebook">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                  <path d="M504 256C504 119 393 8 256 8S8 119 8 256c0 123.78 90.69 226.38 209.25 245V327.69h-63V256h63v-54.64c0-62.15 37-96.48 93.67-96.48 27.14 0 55.52 4.84 55.52 4.84v61h-31.28c-30.8 0-40.41 19.12-40.41 38.73V256h68.78l-11 71.69h-57.78V501C413.31 482.38 504 379.78 504 256z"/>
                </svg>
              </a>
              {/* Google */}
              <a className="sl-google" href="https://google.com" target="_blank" rel="noopener noreferrer" title="Google">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                  <path d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C315.3 96.4 286.8 80 248 80c-82.3 0-149 66.7-149 176s66.7 176 149 176c82.8 0 133.2-49.3 138.5-118H248v-85h236.1c2.3 12.7 3.9 24.9 3.9 41.8z"/>
                </svg>
              </a>
              {/* YouTube */}
              <a className="sl-youtube" href="https://youtube.com" target="_blank" rel="noopener noreferrer" title="YouTube">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
                  <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z"/>
                </svg>
              </a>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: '#f59e0b' }}>Về chúng tôi</h4>
            <Link to="/about" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Giới thiệu công ty</Link>
            <Link to="/careers" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Tuyển dụng</Link>
            <Link to="/partnership" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Liên hệ hợp tác kinh doanh</Link>
            <Link to="/privacy" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Chính sách bảo mật</Link>
            <Link to="/news" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Tin tức công nghệ</Link>
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: '#f59e0b' }}>Chính sách</h4>
            <Link to="/warranty" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Chính sách bảo hành</Link>
            <Link to="/return-policy" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Chính sách đổi trả</Link>
            <Link to="/shipping-policy" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Chính sách vận chuyển</Link>
            <Link to="/installment-policy" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Chính sách trả góp</Link>
            <Link to="/privacy" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Chính sách bảo mật thông tin</Link>
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: '#f59e0b' }}>Hỗ trợ khách hàng</h4>
            <Link to="/shopping-guide" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Hướng dẫn mua hàng online</Link>
            <Link to="/track" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Tra cứu đơn hàng</Link>
            <Link to="/payment-guide" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Hướng dẫn thanh toán</Link>
            <Link to="/warranty" style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Tra cứu bảo hành</Link>
            <div style={{ marginTop: 14, padding: '12px 16px', background: 'rgba(255,255,255,0.06)', borderRadius: 10 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Hotline hỗ trợ</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#f59e0b' }}>1800 2607</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Miễn phí, 8h-22h hàng ngày</div>
            </div>
          </div>
        </div>
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 20,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
        }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
            © 2026 HKL STORE. All rights reserved. Mua sắm dễ dàng — Ưu đãi ngập tràn.
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {['Điều khoản sử dụng', 'Chính sách cookie'].map(i => (
              <span key={i} style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}>{i}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ══════════════════════════════════════
   NOTIFICATION TOAST
   ══════════════════════════════════════ */
function Toast({ notification }: { notification: Notification }) {
  const bgMap = { success: 'var(--primary)', error: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };
  const iconMap = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
  return (
    <div className="toast" style={{ background: bgMap[notification.type] }}>
      <span style={{ fontSize: 16 }}>{iconMap[notification.type]}</span>
      {notification.msg}
    </div>
  );
}

/* ══════════════════════════════════════
   APP COMPONENT
   ══════════════════════════════════════ */
/* ── localStorage helpers ── */
function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// Guard: redirect admin away from user-only routes
function AdminRedirect({ children }: { children: React.ReactNode }) {
  const { user } = useApp();
  const isAdmin = user?.role === 'admin';
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

// Guard: redirect non-admin away from admin routes
function UserRedirect({ children }: { children: React.ReactNode }) {
  const { user } = useApp();
  const isAdmin = user?.role === 'admin';
  if (user && !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => load('hkl_theme', 'light'));
  const [user, setUserRaw] = useState<User | null>(() => load('hkl_user', null));
  const [cart, setCartRaw] = useState<CartItem[]>(() => load('hkl_cart', []));
  const [favorites, setFavoritesRaw] = useState<Product[]>(() => load('hkl_favs', []));
  const [orders, setOrdersRaw] = useState<Order[]>(() => load('hkl_orders', []));

  /* Wrappers that auto-save to localStorage */
  const setUser = useCallback((u: User | null) => { setUserRaw(u); save('hkl_user', u); }, []);
  const setCart = useCallback((fn: CartItem[] | ((prev: CartItem[]) => CartItem[])) => {
    setCartRaw(prev => { const next = typeof fn === 'function' ? fn(prev) : fn; save('hkl_cart', next); return next; });
  }, []);
  const setFavorites = useCallback((fn: Product[] | ((prev: Product[]) => Product[])) => {
    setFavoritesRaw(prev => { const next = typeof fn === 'function' ? fn(prev) : fn; save('hkl_favs', next); return next; });
  }, []);
  const setOrders = useCallback((fn: Order[] | ((prev: Order[]) => Order[])) => {
    setOrdersRaw(prev => { const next = typeof fn === 'function' ? fn(prev) : fn; save('hkl_orders', next); return next; });
  }, []);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [lockedMsg, setLockedMsg] = useState<string | null>(null);
  const [resolvedBaseUrl, setResolvedBaseUrl] = useState<string>('');

  // ── Auto-refresh profile từ server khi khởi động (giữ avatar & points) ──
  useEffect(() => {
    const token = localStorage.getItem('hkl_token');
    if (!token || !user) return;
    authApi.getProfile().then(({ data, error, status }: any) => {
      // ✅ Tài khoản bị khóa — buộc logout và hiện thông báo
      if (status === 403 || (error && error.includes('bị tạm khóa'))) {
        doLogout();
        setLockedMsg(error || 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ HKL Store để được hỗ trợ.');
        return;
      }
      if (error || !data) return;
      // Merge: server thắng rank/email/name/phone, localStorage thắng avatar/points nếu server trả về null/0
      const prev = load<User | null>('hkl_user', null);
      if (!prev) return;
      const merged: any = {
        ...prev,
        name:     data.name     || prev.name,
        email:    data.email    || prev.email,
        phone:    data.phone    || prev.phone,
        rank:     data.rank     || prev.rank,
        role:     data.role     || prev.role,
        dob:      data.dob      || (prev as any).dob      || '',
        joinDate: data.joinDate || (prev as any).joinDate || '',
        avatar: data.avatar || (prev as any).avatar || '',
        points: (data.points != null && data.points > 0) ? data.points : (prev.points || 0),
        addresses: data.addresses ?? (prev as any).addresses ?? [],
      };
      save('hkl_user', merged);
      setUserRaw(merged);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // only on mount

  // ── Resolve base URL một lần và lưu vào state ──
  useEffect(() => {
    getBaseUrl().then(url => setResolvedBaseUrl(url));
  }, []);

  // ── Khi API tự fallback NGROK → LOCAL (hoặc ngược lại), cập nhật baseUrl cho SSE ──
  useEffect(() => {
    const onBaseChanged = (e: Event) => {
      const ce = e as CustomEvent<{ baseUrl?: string }>;
      const next = ce?.detail?.baseUrl;
      if (next && typeof next === 'string') setResolvedBaseUrl(next);
    };
    window.addEventListener('hkl:api_base_changed', onBaseChanged as EventListener);
    return () => window.removeEventListener('hkl:api_base_changed', onBaseChanged as EventListener);
  }, []);

  // ── Fetch sản phẩm từ backend API ──
  useEffect(() => {

    // Brand name → slug
    const normBrand = (raw: string): string => {
      const map: Record<string, string> = {
        'apple':'apple','samsung':'samsung','xiaomi':'xiaomi','oppo':'oppo',
        'vivo':'vivo','realme':'realme','nothing':'nothing','honor':'honor',
        'acer':'acer','asus':'asus','dell':'dell','lenovo':'lenovo','hp':'hp',
        'msi':'msi','gopro':'gopro','insta360':'insta360','dji':'dji',
      };
      return map[(raw || '').toLowerCase()] || (raw || '').toLowerCase().replace(/\s+/g,'');
    };

    // Category name → slug (hỗ trợ dấu tiếng Việt + không dấu)
    const normCat = (raw: string): string => {
      const r = (raw || '').toLowerCase();
      // Bỏ dấu tiếng Việt để so sánh chính xác
      const noDiacritics = r.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
      // Phone: "điện thoại" / "dien thoai" / "phone"
      if (noDiacritics.includes('dien thoai') || noDiacritics.includes('phone') || r.includes('thoại') || r.includes('điện thoại')) return 'phone';
      // Laptop
      if (noDiacritics.includes('laptop')) return 'laptop';
      // Tablet: "máy tính bảng" / "tablet"
      if (noDiacritics.includes('tablet') || noDiacritics.includes('may tinh bang') || r.includes('bảng')) return 'tablet';
      // Camera
      if (noDiacritics.includes('camera') || noDiacritics.includes('flycam')) return 'camera';
      // Audio: "tai nghe" / "âm thanh" / "audio"  
      if (noDiacritics.includes('tai nghe') || noDiacritics.includes('am thanh') || noDiacritics.includes('audio') || r.includes('nghe') || r.includes('âm thanh')) return 'audio';
      // Watch: "đồng hồ" / "watch" / "smartwatch"
      if (noDiacritics.includes('dong ho') || noDiacritics.includes('watch') || r.includes('đồng hồ')) return 'watch';
      // PC & Monitor: "pc" / "màn hình"
      if (noDiacritics.includes('man hinh') || noDiacritics.includes('pc') || r.includes('màn hình')) return 'pc';
      // Accessory: "phụ kiện"
      if (noDiacritics.includes('phu kien') || noDiacritics.includes('accessory') || r.includes('phụ kiện')) return 'accessory';
      return 'accessory';
    };

    const parseSpecs = (desc: string, brandName: string, catName: string): Record<string, string> => {
      const s: Record<string, string> = {};
      if (!desc) return s;
      const chip = desc.match(/Chip\s+([\w\s]+?(?:Pro|Max|Ultra|Gen \d+[\+]?)?)/i);
      if (chip) s['Chip xử lý'] = chip[1].trim().replace(/\.$/, '');
      const ram = desc.match(/RAM\s+(\d+GB)/i);
      if (ram) s['RAM'] = ram[1];
      const store = desc.match(/(?:bộ nhớ|SSD|UFS)\s+(\d+(?:GB|TB))/i);
      if (store) s['Bộ nhớ'] = store[1];
      const screen = desc.match(/[\d.]+\s*inch/i);
      if (screen) s['Màn hình'] = screen[0];
      const cam = desc.match(/[Cc]amera\s+(?:chính\s+)?(\d+MP)/);
      if (cam) s['Camera chính'] = cam[1];
      const bat = desc.match(/[Pp]in\s+(\d+mAh)/);
      if (bat) s['Pin'] = bat[1];
      const charge = desc.match(/sạc\s+(?:nhanh\s+)?(\d+W)/i);
      if (charge) s['Sạc nhanh'] = charge[1];
      const water = desc.match(/IP\d+[a-zA-Z]*/);
      if (water) s['Kháng nước'] = water[0];
      if (brandName) s['Thương hiệu'] = brandName;
      if (catName) s['Danh mục'] = catName;
      return s;
    };

    const parseColors = (name: string, specsObj?: Record<string, string>): string[] => {
      const specColor = specsObj?.['Màu sắc'] || specsObj?.['Màu'] || specsObj?.['Color'] || '';
      if (specColor) return specColor.split(/[,，|/]/).map((c: string) => c.trim()).filter(Boolean);
      const ks = ['Đen', 'Trắng', 'Xanh', 'Đỏ', 'Vàng', 'Hồng', 'Tím', 'Xám', 'Bạc', 'Titan', 'Sa Mạc', 'Tự Nhiên'];
      const found = ks.filter(c => name.toLowerCase().includes(c.toLowerCase()));
      return found.length > 0 ? found : ['Đen', 'Trắng', 'Xanh', 'Bạc'];
    };

    const isUsableImage = (url: string) => /^https?:\/\//i.test(url) || /^data:image\//i.test(url) || /^\/(?!\/)/.test(url);

    setProductsLoading(true);
    setProductsError(null);

    // Dùng getBaseUrl() — tự động chọn ngrok hoặc localhost
    getBaseUrl().then(API => {
      fetch(`${API}/products`, {
        headers: { 'ngrok-skip-browser-warning': 'true' }
      })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status} — Kiểm tra backend tại: ${API}`);
        return r.json();
      })
      .then((data: any[]) => {
        if (!Array.isArray(data)) throw new Error('API trả về dữ liệu không hợp lệ');
        if (data.length === 0) {
          setProducts([]);
          setProductsError('Database chưa có sản phẩm nào');
          return;
        }
        const mapped: Product[] = data.map((p, i) => {
          const origPrice   = Number(p.price);
          const salePrice   = p.sale_price ? Number(p.sale_price) : null;
          const hasDiscount = salePrice !== null && salePrice < origPrice;
          const discPct     = p.discount_percent ? Number(p.discount_percent) : 0;
          // Chỉ nhận URL ảnh http/https hợp lệ từ DB
          const parsedImages = Array.isArray(p.images)
            ? p.images
            : typeof p.images === 'string'
              ? (() => { try { return JSON.parse(p.images); } catch { return []; } })()
              : [];
          const usableGallery = Array.isArray(parsedImages)
            ? parsedImages.filter((u: any) => typeof u === 'string' && isUsableImage(u))
            : [];
          const img = (p.image && isUsableImage(p.image)) ? p.image : (usableGallery[0] || '');
          const specsObj = p.specs
            ? (typeof p.specs === 'string' ? (() => { try { return JSON.parse(p.specs); } catch { return {}; } })() : p.specs)
            : parseSpecs(p.description || '', p.brand_name || '', p.category_name || '');
          return {
            id: p.id,
            name: p.name,        // ← Tên lấy 100% từ database
            brand: normBrand(p.brand_name),
            category: normCat(p.category_name),
            price: hasDiscount ? salePrice! : origPrice,
            oldPrice: hasDiscount ? origPrice : undefined,
            image: img,           // ← Ảnh lấy từ database
            images: usableGallery,
            rating: p.avg_rating ? Math.round(Number(p.avg_rating)) : 0,
            reviews: p.review_count ? Number(p.review_count) : 0,
            sales: p.sales ? Number(p.sales) : 0,
            specs: specsObj,
            colors: parseColors(p.name, specsObj),
            stock: p.stock ?? 99,
            description: p.description || '',
            isHot: i % 5 === 0,
            isNew: i % 4 === 0,
            isSale: hasDiscount || discPct > 0,
            salePercent: hasDiscount
              ? discPct || Math.round((1 - salePrice! / origPrice) * 100)
              : undefined,
          };
        });
        setProducts(mapped);
        setProductsError(null);

        // ✅ Sync favorites: xóa sản phẩm đã bị admin xóa/ẩn
        const activeIds = new Set(mapped.map(p => p.id));
        setFavorites(prev => {
          const filtered = prev.filter(f => activeIds.has(f.id));
          if (filtered.length !== prev.length) save('hkl_favs', filtered);
          return filtered;
        });

        // ✅ Fetch phụ kiện và merge vào danh sách sản phẩm
        accessoryApi.getAll().then(({ data: accData }) => {
          if (!Array.isArray(accData) || accData.length === 0) return;
          const accMapped: Product[] = accData
            .filter((a: any) => a.is_active !== 0)
            .map((a: any) => ({
              id: a.id + 100000, // offset để không trùng id với product thường
              _accessoryId: a.id, // lưu id thực để dùng khi thêm vào giỏ
              _productId: a.product_id, // sản phẩm đi kèm (nếu có)
              name: a.name,
              brand: (a.brand_name || '').toLowerCase().replace(/\s+/g, ''),
              category: 'accessory' as const,
              price: Number(a.price) || 0,
              image: a.image || '',
              images: a.image ? [a.image] : [],
              rating: 4,
              reviews: 0,
              specs: typeof a.specs === 'object' ? a.specs : {},
              colors: [],
              stock: 99,
              description: a.description || '',
              isHot: false,
              isNew: true,
              isSale: false,
            } as any));
          setProducts(prev => {
            // Bỏ các phụ kiện cũ (id >= 100000) rồi thêm mới
            const withoutOldAcc = prev.filter((p: any) => p.id < 100000);
            return [...withoutOldAcc, ...accMapped];
          });
        }).catch(() => {});
      })
      .catch((err) => {
        console.error('❌ [API] Không thể tải sản phẩm:', err.message);
        setProductsError(err.message || 'Không kết nối được backend');
      })
      .finally(() => setProductsLoading(false));
    }); // end getBaseUrl()
  }, []);

  // Fetch user orders when user context changes
  const fetchOrders = useCallback(() => {
    if (user && user.id) {
      orderApi.getMyOrders(user.id).then(({ data, error }) => {
        if (!error && Array.isArray(data)) {
          const mappedOrders: Order[] = data.map(o => ({
            id: `HKL-${o.id}`,
            date: new Date(o.created_at).toLocaleDateString('vi-VN'),
            items: [{
               name: o.first_item_name || 'Sản phẩm',
               qty: o.items_count,
               price: o.total_price,
               image: o.first_item_image || ''
            }],
            total: Number(o.total_price),
            status: o.status as any,
            payment: o.payment_method || 'Thanh toán',
            payment_status: o.payment_status || 'pending',
            address: o.shipping_address
          }));
          setOrders(mappedOrders);
        }
      });
    } else {
      setOrders([]); // clear if logged out
    }
  }, [user, setOrders]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const [notification, setNotification] = useState<Notification | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => load('hkl_search_history', []));
  const [loginOpen, setLoginOpen] = useState(false);
  const location = useLocation();

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      save('hkl_theme', next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Scroll to top on route change
  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);

  const notify = useCallback((msg: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const addToCart = useCallback((product: Product, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { ...product, qty }];
    });
    notify(`Đã thêm "${product.name}" vào giỏ hàng`);
  }, [notify]);

  const removeFromCart = useCallback((id: number) => {
    setCart(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateCartQty = useCallback((id: number, qty: number) => {
    if (qty < 1) { removeFromCart(id); return; }
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty } : i));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  const toggleFavorite = useCallback((product: Product) => {
    setFavorites(prev =>
      prev.find(f => f.id === product.id)
        ? prev.filter(f => f.id !== product.id)
        : [...prev, product]
    );
  }, []);

  const isFavorite = useCallback((id: number) => favorites.some(f => f.id === id), [favorites]);

  const addOrder = useCallback((order: Order) => {
    setOrders(prev => [order, ...prev]);
  }, []);

  const updateOrderStatus = useCallback((id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  }, []);

  const addSearchHistory = useCallback((q: string) => {
    if (!q.trim()) return;
    setSearchHistory(prev => {
      const next = [q, ...prev.filter(h => h !== q)].slice(0, 10);
      save('hkl_search_history', next);
      return next;
    });
  }, []);

  const doLogout = useCallback(() => {
    setUser(null);
    setCart([]);
    setFavorites([]);
    setOrdersRaw([]);
    ['hkl_user','hkl_cart','hkl_favs','hkl_orders','hkl_search_history','hkl_token'].forEach(k => localStorage.removeItem(k));
  }, [setUser]);

  const logout = doLogout;

  // ── SSE Real-time Events ──────────────────────────────────────────
  useRealtimeEvents({
    userId:  user?.id ?? null,
    role:    user?.role || 'user',
    baseUrl: resolvedBaseUrl,

    // Tài khoản bị KHÓA → logout ngay + hiện modal
    onUserLocked: (msg) => {
      doLogout();
      setLockedMsg(msg);
    },

    // Tài khoản được MỞ KHÓA → thông báo
    onUserUnlocked: (msg) => {
      notify(msg, 'success');
    },

    // Sản phẩm được cập nhật (ảnh, giá, v.v.) → patch state ngay
    onProductUpdated: (productId, changes) => {
      setProducts(prev => prev.map(p => {
        if (p.id !== productId) return p;
        const updated = { ...p };
        if (changes.image !== undefined) updated.image = changes.image as string;
        if (changes.name  !== undefined) updated.name  = changes.name  as string;
        if (changes.price !== undefined) updated.price = Number(changes.price);
        if (changes.sale_price !== undefined) {
          const sp = Number(changes.sale_price);
          updated.price    = sp > 0 && sp < p.price ? sp : p.price;
          updated.oldPrice = sp > 0 && sp < p.price ? p.price : undefined;
        }
        if (changes.stock !== undefined) updated.stock = Number(changes.stock);
        // Sản phẩm bị ẩn → xóa khỏi danh sách user
        if (changes.is_active !== undefined && !changes.is_active) return null as unknown as Product;
        return updated;
      }).filter(Boolean) as Product[]);

      // Phát custom DOM event để ProductDetail reload nếu đang xem
      window.dispatchEvent(new CustomEvent('hkl:product_updated', { detail: { productId, changes } }));
    },

    // Review của sản phẩm thay đổi → ProductDetail tự reload
    onProductReviewsUpdated: (productId) => {
      window.dispatchEvent(new CustomEvent('hkl:reviews_updated', { detail: { productId } }));
    },

    // Review bị ẩn → thông báo cho tác giả
    onReviewHidden: (msg) => {
      notify(msg, 'warning');
    },

    // Backend / DB tắt → kick NGAY tất cả (user + admin)
    // Không cần check if (user) vì hook đã đảm bảo chỉ gọi khi userId != null
    onBackendOffline: () => {
      doLogout();
      setLockedMsg(
        '⚡ Mất kết nối với máy chủ. Bạn đã được đăng xuất để bảo vệ tài khoản. ' +
        'Vui lòng thử lại sau hoặc liên hệ HKL Store nếu vấn đề tiếp diễn.'
      );
    },

    onNotify: notify,
  });

  const computedUser = useMemo(() => {
    if (!user) return null;
    if (user.role === 'admin' || user.role === 'support') return user;
    const computedRank = (user.points || 0) >= 1000 ? 'HKL-VIP' : 'HKL-Member';
    return { ...user, rank: computedRank };
  }, [user]);

  const ctx: ContextValue = {
    theme, toggleTheme, user: computedUser as User, setUser,
    cart, addToCart, removeFromCart, updateCartQty, clearCart, cartTotal, cartCount,
    favorites, toggleFavorite, isFavorite,
    orders, addOrder, updateOrderStatus, fetchOrders,
    reviews, setReviews,
    products, setProducts, productsLoading, productsError,
    notify, searchHistory, addSearchHistory,
    logout,
    loginOpen, setLoginOpen,
  };

  const isAdmin = user?.role === 'admin';

  const isSupport = user?.role === 'support';

  return (
    <AppContext.Provider value={ctx}>
      <InitialLoader />
      {notification && <Toast notification={notification} />}

      {/* ✅ Modal thông báo khóa tài khoản / mất kết nối */}
      {lockedMsg && (() => {
        const isOffline = lockedMsg.startsWith('⚡');
        return (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
            animation: 'fadeInModal 0.25s ease',
          }}>
            <style>{`@keyframes fadeInModal { from{opacity:0;transform:scale(.94)} to{opacity:1;transform:scale(1)} }`}</style>
            <div style={{
              background: 'var(--card)', borderRadius: 24, padding: '44px 40px',
              maxWidth: 460, width: '100%', textAlign: 'center',
              boxShadow: `0 32px 80px ${isOffline ? 'rgba(239,68,68,0.3)' : 'rgba(0,0,0,0.4)'}`,
              border: `2px solid ${isOffline ? 'rgba(239,68,68,0.4)' : 'var(--border)'}`,
            }}>
              <div style={{
                fontSize: 56, marginBottom: 18,
                filter: isOffline ? 'drop-shadow(0 4px 12px rgba(239,68,68,0.5))' : 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))',
              }}>
                {isOffline ? '🌐' : '🔒'}
              </div>
              <h2 style={{
                fontSize: 22, fontWeight: 900, marginBottom: 12,
                color: isOffline ? '#ef4444' : 'var(--text)',
              }}>
                {isOffline ? 'Mất kết nối máy chủ' : 'Tài khoản bị tạm khóa'}
              </h2>
              <p style={{
                fontSize: 14, color: 'var(--text2)', lineHeight: 1.75, marginBottom: 28,
                background: 'var(--card2)', padding: '14px 18px', borderRadius: 14,
                border: '1px solid var(--border)',
              }}>
                {isOffline ? lockedMsg.replace('⚡ ', '') : lockedMsg}
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                {isOffline ? (
                  <button onClick={() => { setLockedMsg(null); window.location.reload(); }} style={{
                    padding: '12px 28px', borderRadius: 12, fontSize: 14, fontWeight: 800,
                    background: 'linear-gradient(135deg,#3b82f6,#6366f1)', color: '#fff',
                    border: 'none', cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
                  }}>🔄 Thử lại</button>
                ) : (
                  <a href="mailto:support@hklstore.vn" style={{
                    padding: '12px 28px', borderRadius: 12, fontSize: 13, fontWeight: 700,
                    background: 'linear-gradient(135deg,var(--primary),#f97316)', color: '#fff',
                    textDecoration: 'none', display: 'inline-block',
                    boxShadow: '0 4px 16px rgba(215,0,24,0.35)',
                  }}>📧 Liên hệ hỗ trợ</a>
                )}
                <button onClick={() => setLockedMsg(null)} style={{
                  padding: '12px 24px', borderRadius: 12, fontSize: 13, fontWeight: 700,
                  background: 'var(--hover)', color: 'var(--text)',
                  border: '1px solid var(--border)', cursor: 'pointer',
                }}>Đóng</button>
              </div>
            </div>
          </div>
        );
      })()}


      {isAdmin ? (
        /* ══════ ADMIN LAYOUT ══════ */
        <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
          <Routes>
            <Route path="/admin" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/products" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/orders" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/accounts" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/sale"     element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/weekend-sale" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/filters" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/accessories" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/warranty" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            <Route path="/admin/vouchers" element={<UserRedirect><AdminDashboard /></UserRedirect>} />
            {/* Any other route → redirect to /admin */}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      ) : isSupport ? (
        /* ══════ SUPPORT LAYOUT ══════ */
        <SupportRoute>
          <Routes>
            <Route path="/support/chat" element={<SupportChat />} />
            <Route path="/support/reviews" element={<SupportReviews />} />
            {/* Any other route → redirect support to chat */}
            <Route path="*" element={<Navigate to="/support/chat" replace />} />
          </Routes>
        </SupportRoute>
      ) : (
        /* ══════ USER LAYOUT ══════ */
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          {loginOpen && <LoginModal />}
          <ChatWidget />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/category" element={<CategoryPage />} />
              <Route path="/category/:brandId" element={<CategoryPage />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/warranty" element={<WarrantyPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/partnership" element={<Partnership />} />
              <Route path="/news" element={<TechNews />} />
              <Route path="/privacy" element={<PolicyPage />} />
              <Route path="/return-policy" element={<PolicyPage />} />
              <Route path="/shipping-policy" element={<PolicyPage />} />
              <Route path="/installment-policy" element={<PolicyPage />} />
              <Route path="/shopping-guide" element={<PolicyPage />} />
              <Route path="/payment-guide" element={<PolicyPage />} />
              <Route path="/track" element={<TrackOrderInput />} />
              <Route path="/track/:orderId" element={<OrderTracking />} />
              <Route path="/oauth-success" element={<OAuthSuccess />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              {/* Admin routes → redirect non-admin to home */}
              <Route path="/admin/*" element={<Navigate to="/" replace />} />
              {/* Support routes → redirect non-support to home */}
              <Route path="/support/*" element={<Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      )}
    </AppContext.Provider>
  );
}
