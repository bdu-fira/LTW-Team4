import { useState } from 'react';
import { X, Loader2, Mail, ArrowLeft } from 'lucide-react';
import { useApp } from '../App';
import { authApi } from './api';

export default function LoginModal() {
  const { setLoginOpen, setUser, notify } = useApp();
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', forgotEmail: '',
  });

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      notify('Vui lòng nhập email và mật khẩu!', 'error');
      return;
    }
    setLoading(true);
    const { data, error, status } = await authApi.login(form.email, form.password);
    setLoading(false);

    // ✅ Tài khoản bị khóa — hiện thông báo đặc biệt
    if (status === 403) {
      notify('🔒 ' + (error || 'Tài khoản đang bị tạm khóa. Vui lòng liên hệ HKL Store để được hỗ trợ.'), 'error');
      return;
    }

    if (error) { notify(error, 'error'); return; }

    const profile = await authApi.getProfile();
    // Lấy user cũ từ localStorage để giữ lại avatar/points nếu server không trả về
    const prevUser = (() => { try { const v = localStorage.getItem('hkl_user'); return v ? JSON.parse(v) : null; } catch { return null; } })();
    const resolvedRole = ((): 'admin' | 'support' | 'user' => {
      const r = (profile.data?.role || data?.role || 'user').toString().toLowerCase();
      if (r === 'admin') return 'admin';
      if (r === 'support') return 'support';
      return 'user';
    })();
    setUser({
      id: profile.data?.id?.toString() || '',
      name: profile.data?.name || form.email.split('@')[0],
      phone: profile.data?.phone || '',
      email: form.email,
      rank: profile.data?.rank || (resolvedRole === 'admin' ? 'HKL-VIP' : 'HKL-Member'),
      role: resolvedRole,
      points: (profile.data?.points != null && profile.data.points > 0) ? profile.data.points : (prevUser?.points || 0),
      dob: profile.data?.dob || '',
      avatar: profile.data?.avatar || prevUser?.avatar || '',
      addresses: profile.data?.addresses || (data?.user as any)?.addresses || prevUser?.addresses || [],
    } as any);
    setLoginOpen(false);
    notify(data?.message || 'Đăng nhập thành công!');
  };

  const handleRegister = async () => {
    if (!form.email || !form.password) {
      notify('Vui lòng nhập đầy đủ thông tin!', 'error'); return;
    }
    if (form.password !== form.confirmPassword) {
      notify('Mật khẩu xác nhận không khớp!', 'error'); return;
    }
    if (form.password.length < 6) {
      notify('Mật khẩu phải có ít nhất 6 ký tự!', 'error'); return;
    }
    setLoading(true);
    const { data, error } = await authApi.register({
      email: form.email, password: form.password, name: form.name,
    });
    setLoading(false);
    if (error) { notify(error, 'error'); return; }
    notify(data?.message || 'Đăng ký thành công! Hãy đăng nhập.');
    setView('login');
    setForm(prev => ({ ...prev, password: '', confirmPassword: '' }));
  };

  const handleForgotPassword = async () => {
    if (!form.forgotEmail) { notify('Vui lòng nhập email!', 'error'); return; }
    setLoading(true);
    const { data, error } = await authApi.forgotPassword(form.forgotEmail);
    setLoading(false);
    if (error) { notify(error, 'error'); return; }
    setForgotSent(true);
    notify(data?.message || 'Đã gửi email!');
  };

  const handleSubmit = () => {
    if (view === 'register') handleRegister();
    else if (view === 'login') handleLogin();
    else handleForgotPassword();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  const headerTitle =
    view === 'register' ? 'Tạo tài khoản mới' :
    view === 'forgot' ? 'Quên mật khẩu' : 'Đăng nhập tài khoản';

  return (
    <div className="overlay" onClick={() => setLoginOpen(false)}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
      <div className="animate-scaleIn" onClick={e => e.stopPropagation()} style={{
        background: 'var(--card)', borderRadius: 22, width: '92%', maxWidth: 420,
        boxShadow: 'var(--shadow-lg)', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), #f91a16)',
          padding: '28px 24px 24px', textAlign: 'center', position: 'relative',
        }}>
          {view === 'forgot' && (
            <button onClick={() => { setView('login'); setForgotSent(false); }} style={{
              position: 'absolute', top: 12, left: 12,
              background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8,
              width: 32, height: 32, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}><ArrowLeft size={18} /></button>
          )}
          <button onClick={() => setLoginOpen(false)} style={{
            position: 'absolute', top: 12, right: 12,
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8,
            width: 32, height: 32, color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}><X size={18} /></button>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', marginBottom: 4 }}>HKL STORE</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{headerTitle}</div>
        </div>

        {/* Form Body */}
        <div style={{ padding: '24px 24px 20px' }}>

          {/* ── VIEW: QUÊN MẬT KHẨU ── */}
          {view === 'forgot' && (
            forgotSent ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📧</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
                  Email đã được gửi!
                </div>
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
                  Kiểm tra hộp thư (kể cả thư mục <strong>Spam</strong>) và click link để đặt lại mật khẩu.<br />
                  Link sẽ hết hạn sau <strong>30 phút</strong>.
                </p>
                <button onClick={() => { setView('login'); setForgotSent(false); }}
                  className="btn-primary"
                  style={{ marginTop: 20, padding: '12px 24px', borderRadius: 10, fontSize: 14 }}>
                  Quay lại đăng nhập
                </button>
              </div>
            ) : (
              <>
                <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.6 }}>
                  Nhập email đã đăng ký. Chúng tôi sẽ gửi link đặt lại mật khẩu trong vài phút.
                </p>
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>Email *</label>
                  <input type="email" value={form.forgotEmail}
                    onChange={e => update('forgotEmail', e.target.value)}
                    onKeyDown={handleKeyDown} placeholder="email@example.com"
                    className="input-field" autoFocus />
                </div>
                <button onClick={handleForgotPassword} disabled={loading}
                  className="btn-primary" style={{
                    width: '100%', padding: 14, fontSize: 15, borderRadius: 12,
                    opacity: loading ? 0.7 : 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}>
                  {loading && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
                  <Mail size={16} />
                  {loading ? 'Đang gửi...' : 'Gửi link đặt lại mật khẩu'}
                </button>
              </>
            )
          )}

          {/* ── VIEW: ĐĂNG NHẬP / ĐĂNG KÝ ── */}
          {view !== 'forgot' && (
            <>
              {view === 'register' && (
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Họ và tên</label>
                  <input value={form.name} onChange={e => update('name', e.target.value)}
                    onKeyDown={handleKeyDown} placeholder="Nguyễn Văn A" className="input-field" />
                </div>
              )}

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Email *</label>
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                  onKeyDown={handleKeyDown} placeholder="email@example.com"
                  className="input-field" autoFocus />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Mật khẩu *</label>
                <input type="password" value={form.password} onChange={e => update('password', e.target.value)}
                  onKeyDown={handleKeyDown} placeholder="Nhập mật khẩu" className="input-field" />
              </div>

              {view === 'register' && (
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Xác nhận mật khẩu *</label>
                  <input type="password" value={form.confirmPassword}
                    onChange={e => update('confirmPassword', e.target.value)}
                    onKeyDown={handleKeyDown} placeholder="Nhập lại mật khẩu" className="input-field" />
                </div>
              )}

              <button onClick={handleSubmit} disabled={loading}
                className="btn-primary" style={{
                  width: '100%', padding: 14, fontSize: 15, borderRadius: 12, marginTop: 4,
                  opacity: loading ? 0.7 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                {loading && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
                {loading ? 'Đang xử lý...' : (view === 'register' ? 'Đăng ký' : 'Đăng nhập')}
              </button>

              {view === 'login' && (
                <div style={{ textAlign: 'right', marginTop: 10 }}>
                  <span onClick={() => setView('forgot')}
                    style={{ fontSize: 13, color: 'var(--primary)', cursor: 'pointer' }}>
                    Quên mật khẩu?
                  </span>
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: 'var(--text2)' }}>
                {view === 'register' ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
                <span
                  onClick={() => {
                    setView(view === 'register' ? 'login' : 'register');
                    setForm(prev => ({ ...prev, password: '', confirmPassword: '' }));
                  }}
                  style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>
                  {view === 'register' ? 'Đăng nhập' : 'Đăng ký ngay'}
                </span>
              </div>

              <div style={{ margin: '20px 0 0', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Hoặc</span>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button className="btn-ghost" onClick={() => authApi.loginWithGoogle()}
                  style={{ flex: 1, padding: 11, borderRadius: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Google
                </button>
                <button className="btn-ghost"
                  onClick={() => notify('Tính năng đang phát triển, vui lòng thử lại sau!', 'warning')}
                  style={{ flex: 1, padding: 11, borderRadius: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
                  <svg width="18" height="18" viewBox="0 0 48 48">
                    <path d="M24 4C12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20S35.05 4 24 4z" fill="#0068FF"/>
                    <path d="M34 26.5l1-6.5h-6v-4c0-1.8.9-3.5 3.7-3.5H35.5V7.1S32.7 6.5 30 6.5c-5.5 0-9 3.3-9 9.3V20h-5.5v6.5H21V44h7.5V26.5H34z" fill="#fff"/>
                  </svg>
                  Facebook
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, marginBottom: 5, display: 'block', color: 'var(--text2)',
};