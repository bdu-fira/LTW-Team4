import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../App';
import {
  Headphones,
  MessageSquare,
  MessageSquareText,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
  Shield,
} from 'lucide-react';

interface Props { children: ReactNode }

const SUPPORT_NAV = [
  { path: '/support/chat', label: 'Chat hỗ trợ', icon: MessageSquare, color: '#3b82f6' },
  { path: '/support/reviews', label: 'Trả lời bình luận', icon: MessageSquareText, color: '#22c55e' },
];

export default function SupportRoute({ children }: Props) {
  const { user, logout, theme, toggleTheme } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isDark = theme === 'dark';

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
          <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 8, color: 'var(--text)' }}>Yêu cầu đăng nhập</div>
          <div style={{ fontSize: 14, color: 'var(--text2)' }}>Vui lòng đăng nhập bằng tài khoản hỗ trợ để tiếp tục</div>
        </div>
      </div>
    );
  }

  const isAllowed = user.role === 'support' || user.role === 'admin';
  if (!isAllowed) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🚫</div>
          <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 8, color: '#ef4444' }}>Không có quyền truy cập</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 16 }}>
            Trang này chỉ dành cho tài khoản <strong>Support</strong> / <strong>Admin</strong>.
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
  }

  const SIDEBAR_W = 240;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        :root { --support-sidebar: ${SIDEBAR_W}px; }
        .support-shell { display:flex; flex:1; }
        .support-sidebar-panel {
          width: var(--support-sidebar);
          flex-shrink: 0;
          background: var(--card);
          border-right: 1px solid var(--border);
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          display:flex;
          flex-direction:column;
        }
        .support-main-content { flex: 1; min-width: 0; padding: 22px 22px 60px; overflow-y: auto; }
        .support-mobile-overlay {
          display:none;
          position:fixed; inset:0; z-index:198;
          background: rgba(0,0,0,0.55); backdrop-filter: blur(3px);
        }
        .support-sidebar-mobile {
          position: fixed; top: 0; left: 0; height: 100vh; z-index: 199;
          width: var(--support-sidebar); background: var(--card);
          border-right: 1px solid var(--border);
          display:flex; flex-direction:column;
          transform: translateX(-100%);
          transition: transform 0.25s cubic-bezier(0.4,0,0.2,1);
        }
        .support-sidebar-mobile.open { transform: translateX(0); }
        @media (max-width: 900px) {
          .support-sidebar-panel { display:none !important; }
          .support-mobile-overlay { display:block; }
          .support-main-content { padding: 14px 12px 60px; }
        }
      `}</style>

      <header style={{
        height: 60, background: isDark ? '#0f0f0f' : '#0b1220',
        display: 'flex', alignItems: 'center', padding: '0 18px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        position: 'sticky', top: 0, zIndex: 100, gap: 12,
      }}>
        <button
          onClick={() => setSidebarOpen(v => !v)}
          style={{
            display: 'none', background: 'rgba(255,255,255,0.08)', border: 'none',
            color: '#fff', width: 36, height: 36, borderRadius: 10,
            alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
          className="support-hamburger"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <style>{`@media (max-width: 900px) { .support-hamburger { display:flex !important; } }`}</style>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #22c55e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 900, color: '#fff',
            boxShadow: '0 2px 10px rgba(59,130,246,0.35)',
          }}>
            <Headphones size={16} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>SUPPORT</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', lineHeight: 1 }}>HKL Store</div>
          </div>
        </div>

        <div style={{
          marginLeft: 10, display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(59,130,246,0.16)', border: '1px solid rgba(59,130,246,0.28)',
          borderRadius: 20, padding: '4px 12px',
        }}>
          <Shield size={12} color="#60a5fa" />
          <span style={{ fontSize: 11, fontWeight: 800, color: '#60a5fa' }}>
            {user.role === 'admin' ? 'ADMIN' : 'SUPPORT'}
          </span>
        </div>

        <div style={{ flex: 1 }} />

        <button onClick={toggleTheme} style={{
          background: 'rgba(255,255,255,0.08)', border: 'none',
          color: '#fff', width: 36, height: 36, borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
        }}>
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#fff' }}>{user.name}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)' }}>{user.email || user.phone}</div>
          </div>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #22c55e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, fontWeight: 900, color: '#fff',
          }}>
            {user.name?.[0]?.toUpperCase()}
          </div>
        </div>

        <button onClick={logout} style={{
          background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)',
          color: '#ef4444', padding: '7px 14px', borderRadius: 10,
          fontSize: 12, fontWeight: 800, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 7,
        }}>
          <LogOut size={14} /> <span className="hide-mobile">Đăng xuất</span>
        </button>
      </header>

      <div className="support-shell">
        <aside className="support-sidebar-panel">
          <SidebarContent pathname={location.pathname} onNav={() => {}} />
        </aside>

        {sidebarOpen && <div className="support-mobile-overlay" onClick={() => setSidebarOpen(false)} />}
        <div className={`support-sidebar-mobile${sidebarOpen ? ' open' : ''}`}>
          <SidebarContent pathname={location.pathname} onNav={() => setSidebarOpen(false)} />
        </div>

        <main className="support-main-content">
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ pathname, onNav }: { pathname: string; onNav: () => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '14px 10px' }}>
      <div style={{
        fontSize: 10, fontWeight: 800, color: 'var(--text3)',
        textTransform: 'uppercase', letterSpacing: 1,
        padding: '0 6px', marginBottom: 10,
      }}>
        Hỗ trợ
      </div>

      {SUPPORT_NAV.map(item => {
        const Icon = item.icon;
        const active = pathname === item.path;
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
              fontWeight: active ? 800 : 600, fontSize: 13,
              textDecoration: 'none', transition: 'all 0.15s',
              border: `1px solid ${active ? `${item.color}30` : 'transparent'}`,
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
              background: active ? `${item.color}18` : 'var(--card2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: active ? item.color : 'var(--text3)',
            }}>
              <Icon size={16} />
            </div>
            <span style={{ flex: 1 }}>{item.label}</span>
            {active && <ChevronRight size={14} style={{ opacity: 0.5 }} />}
          </Link>
        );
      })}

      <div style={{ flex: 1 }} />

      <div style={{
        margin: '10px 4px 0', padding: '12px 10px',
        background: 'var(--card2)', borderRadius: 12,
        border: '1px solid var(--border)',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', marginBottom: 4 }}>HKL Store</div>
        <div style={{ fontSize: 10, color: 'var(--text3)' }}>Support Console</div>
        <div style={{ fontSize: 10, color: 'var(--green)', marginTop: 4, fontWeight: 700 }}>✓ Kết nối Database</div>
      </div>
    </div>
  );
}

