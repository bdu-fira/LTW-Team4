import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../App';
import {
  LayoutDashboard, ShoppingBag, Users,
  Package, LogOut, ChevronRight, Menu, X, Sun, Moon, Shield, ShieldCheck, Zap, Ticket,
} from 'lucide-react';

interface Props { children: ReactNode }

const ADMIN_NAV = [
  { path: '/admin',          label: 'Tổng quan',  icon: LayoutDashboard, color: '#6366f1' },
  { path: '/admin/products', label: 'Sản phẩm',   icon: Package,          color: '#f59e0b' },
  { path: '/admin/sale',     label: '🔥 Sale',     icon: ShoppingBag,      color: '#ef4444' },
  { path: '/admin/weekend-sale', label: 'Flash Sale', icon: Zap,          color: '#f97316' },
  { path: '/admin/orders',   label: 'Đơn hàng',   icon: ShoppingBag,      color: '#10b981' },
  { path: '/admin/accounts', label: 'Tài khoản',  icon: Users,            color: '#8b5cf6' },
  { path: '/admin/filters',  label: 'Bộ lọc',     icon: Package,          color: '#06b6d4' },
  { path: '/admin/accessories', label: 'Phụ kiện', icon: ShoppingBag,     color: '#ec4899' },
  { path: '/admin/warranty', label: 'Bảo hành',   icon: ShieldCheck,      color: '#10b981' },
  { path: '/admin/vouchers', label: 'Vouchers',   icon: Ticket,           color: '#facc15' },
];

export default function AdminRoute({ children }: Props) {
  const { user, logout, theme, toggleTheme } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isDark = theme === 'dark';

  /* ── Chưa đăng nhập ── */
  if (!user) return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🔒</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>Yêu cầu đăng nhập</div>
        <div style={{ fontSize: 14, color: 'var(--text2)' }}>Vui lòng đăng nhập bằng tài khoản Admin để tiếp tục</div>
      </div>
    </div>
  );

  /* ── Không phải admin ── */
  if (user.role !== 'admin') return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🚫</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8, color: '#ef4444' }}>Không có quyền truy cập</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 20 }}>
          Trang này chỉ dành cho tài khoản <strong>Admin</strong>.
        </div>
        <div style={{
          fontSize: 12, color: 'var(--text3)', background: 'var(--card2)',
          display: 'inline-block', padding: '6px 16px', borderRadius: 20, border: '1px solid var(--border)',
        }}>
          Tài khoản: <strong>{user.name}</strong> — Role: <strong>{user.role || 'user'}</strong>
        </div>
      </div>
    </div>
  );

  /* ── Admin layout ── */
  const SIDEBAR_W = 220;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        :root { --admin-sidebar: ${SIDEBAR_W}px; }
        .admin-shell { display: flex; flex: 1; }

        /* Sidebar */
        .admin-sidebar-panel {
          width: var(--admin-sidebar); flex-shrink: 0;
          background: var(--card); border-right: 1px solid var(--border);
          display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh; overflow-y: auto;
        }

        /* Content */
        .admin-main-content { flex: 1; min-width: 0; padding: 28px 28px 60px; overflow-y: auto; }

        /* Mobile overlay */
        .admin-mobile-overlay {
          display: none;
          position: fixed; inset: 0; z-index: 198;
          background: rgba(0,0,0,0.55); backdrop-filter: blur(3px);
        }
        .admin-sidebar-mobile {
          position: fixed; top: 0; left: 0; height: 100vh; z-index: 199;
          width: var(--admin-sidebar); background: var(--card);
          border-right: 1px solid var(--border);
          display: flex; flex-direction: column;
          transform: translateX(-100%);
          transition: transform 0.25s cubic-bezier(0.4,0,0.2,1);
        }
        .admin-sidebar-mobile.open { transform: translateX(0); }

        @media (max-width: 900px) {
          .admin-sidebar-panel { display: none !important; }
          .admin-mobile-overlay { display: block; }
          .admin-main-content { padding: 16px 12px 60px; }
        }
        @media (max-width: 640px) {
          /* Ẩn cột phụ trên mobile nhỏ */
          .admin-col-hide-sm { display: none !important; }
          /* Card bình luận và bảng cuộn ngang */
          .admin-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
          /* Meta text ận */
          .hide-mobile { display: none !important; }
        }
        @keyframes admin-fade { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
        .admin-page-animate { animation: admin-fade 0.25s ease both; }
        /* Responsive card grid dùng chung trong admin */
        .admin-stat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }
      `}</style>

      {/* ═══ TOP HEADER ═══ */}
      <header style={{
        height: 60, background: isDark ? '#0f0f0f' : '#1e1e2e',
        display: 'flex', alignItems: 'center', padding: '0 20px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        position: 'sticky', top: 0, zIndex: 100,
        gap: 12,
      }}>
        {/* Mobile menu toggle */}
        <button
          onClick={() => setSidebarOpen(v => !v)}
          style={{
            display: 'none', background: 'rgba(255,255,255,0.08)', border: 'none',
            color: '#fff', width: 36, height: 36, borderRadius: 10,
            alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
          className="admin-hamburger"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <style>{`
          @media (max-width: 900px) { .admin-hamburger { display: flex !important; } }
        `}</style>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: 'linear-gradient(135deg, #ef4444, #f97316)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 900, color: '#fff',
            boxShadow: '0 2px 10px rgba(239,68,68,0.4)',
          }}>HKL</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>ADMIN PANEL</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', lineHeight: 1 }}>HKL Store Dashboard</div>
          </div>
        </div>

        {/* Admin badge */}
        <div style={{
          marginLeft: 12, display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 20, padding: '4px 12px',
        }}>
          <Shield size={12} color='#ef4444' />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#ef4444' }}>ADMIN</span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Theme toggle */}
        <button onClick={toggleTheme} style={{
          background: 'rgba(255,255,255,0.08)', border: 'none',
          color: '#fff', width: 36, height: 36, borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'background 0.2s',
        }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Admin user info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{user.name}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{user.email || user.phone}</div>
          </div>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: 'linear-gradient(135deg, #ef4444, #f97316)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, fontWeight: 900, color: '#fff', overflow: 'hidden',
          }}>
            {(user as any).avatar
              ? <img src={(user as any).avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
              : user.name[0]}
          </div>
        </div>

        {/* Logout */}
        <button onClick={logout} style={{
          background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)',
          color: '#ef4444', padding: '7px 14px', borderRadius: 10,
          fontSize: 12, fontWeight: 700, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 7,
          transition: 'all 0.2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#ef4444'; }}
        >
          <LogOut size={14} /> <span className="hide-mobile">Đăng xuất</span>
        </button>
      </header>

      {/* ═══ BODY ═══ */}
      <div className="admin-shell">
        {/* ── Sidebar (desktop) ── */}
        <aside className="admin-sidebar-panel">
          <SidebarContent location={location} onNav={() => {}} />
        </aside>

        {/* ── Mobile overlay & sidebar ── */}
        {sidebarOpen && (
          <div className="admin-mobile-overlay" onClick={() => setSidebarOpen(false)} />
        )}
        <div className={`admin-sidebar-mobile${sidebarOpen ? ' open' : ''}`}>
          <SidebarContent location={location} onNav={() => setSidebarOpen(false)} />
        </div>

        {/* ── Main content ── */}
        <main className="admin-main-content">
          <div className="admin-page-animate" key={location.pathname}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ── Sidebar Nav Content ── */
function SidebarContent({ location, onNav }: { location: { pathname: string }; onNav: () => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 10px' }}>
      <div style={{
        fontSize: 10, fontWeight: 700, color: 'var(--text3)',
        textTransform: 'uppercase', letterSpacing: 1,
        padding: '0 6px', marginBottom: 10,
      }}>Quản lý</div>

      {ADMIN_NAV.map(item => {
        const Icon = item.icon;
        const active = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onNav}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '11px 12px', borderRadius: 12, marginBottom: 3,
              background: active ? `${item.color}18` : 'transparent',
              color: active ? item.color : 'var(--text2)',
              fontWeight: active ? 700 : 500, fontSize: 13,
              textDecoration: 'none', transition: 'all 0.15s',
              border: `1px solid ${active ? `${item.color}30` : 'transparent'}`,
            }}
            onMouseEnter={e => {
              if (!active) {
                (e.currentTarget as HTMLAnchorElement).style.background = 'var(--hover)';
                (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text)';
              }
            }}
            onMouseLeave={e => {
              if (!active) {
                (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text2)';
              }
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
              background: active ? `${item.color}18` : 'var(--card2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: active ? item.color : 'var(--text3)',
              transition: 'all 0.15s',
            }}>
              <Icon size={16} />
            </div>
            <span style={{ flex: 1 }}>{item.label}</span>
            {active && <ChevronRight size={14} style={{ opacity: 0.5 }} />}
          </Link>
        );
      })}

      <div style={{ flex: 1 }} />

      {/* Bottom info */}
      <div style={{
        margin: '10px 4px 0', padding: '12px 10px',
        background: 'var(--card2)', borderRadius: 12,
        border: '1px solid var(--border)',
      }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', marginBottom: 4 }}>HKL Store</div>
        <div style={{ fontSize: 10, color: 'var(--text3)' }}>Admin Dashboard v1.0</div>
        <div style={{ fontSize: 10, color: 'var(--green)', marginTop: 4, fontWeight: 600 }}>✓ Kết nối Database</div>
      </div>
    </div>
  );
}
