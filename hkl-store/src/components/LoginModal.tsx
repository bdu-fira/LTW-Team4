import { useState } from 'react';
import { X, Loader2, Mail, ArrowLeft, Truck, Gift, RefreshCw, ShieldCheck, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useApp } from '../App';
import { authApi } from './api';

export default function LoginModal() {
  const { setLoginOpen, setUser, notify } = useApp();
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', forgotEmail: '' });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  const isReg = view === 'register';

  const handleLogin = async () => {
    if (!form.email || !form.password) { notify('Vui lòng nhập email và mật khẩu!', 'error'); return; }
    setLoading(true);
    const { data, error, status } = await authApi.login(form.email, form.password);
    setLoading(false);
    if (status === 403) { notify('🔒 ' + (error || 'Tài khoản bị tạm khóa.'), 'error'); return; }
    if (error) { notify(error, 'error'); return; }
    const profile = await authApi.getProfile();
    const prev = (() => { try { const v = localStorage.getItem('hkl_user'); return v ? JSON.parse(v) : null; } catch { return null; } })();
    const role = ((): 'admin' | 'support' | 'user' => {
      const r = (profile.data?.role || data?.role || 'user').toString().toLowerCase();
      return r === 'admin' ? 'admin' : r === 'support' ? 'support' : 'user';
    })();
    setUser({ id: profile.data?.id?.toString() || '', name: profile.data?.name || form.email.split('@')[0], phone: profile.data?.phone || '', email: form.email, rank: profile.data?.rank || (role === 'admin' ? 'HKL-VIP' : 'HKL-Member'), role, points: (profile.data?.points != null && profile.data.points > 0) ? profile.data.points : (prev?.points || 0), dob: profile.data?.dob || '', avatar: profile.data?.avatar || prev?.avatar || '', addresses: profile.data?.addresses || (data?.user as any)?.addresses || prev?.addresses || [] } as any);
    setLoginOpen(false);
    notify(data?.message || 'Đăng nhập thành công!');
  };

  const handleRegister = async () => {
    if (!form.email || !form.password) { notify('Vui lòng nhập đầy đủ!', 'error'); return; }
    if (form.password !== form.confirm) { notify('Mật khẩu không khớp!', 'error'); return; }
    if (form.password.length < 6) { notify('Mật khẩu ít nhất 6 ký tự!', 'error'); return; }
    setLoading(true);
    const { data, error } = await authApi.register({ email: form.email, password: form.password, name: form.name });
    setLoading(false);
    if (error) { notify(error, 'error'); return; }
    notify(data?.message || 'Đăng ký thành công!');
    setView('login');
    setForm(p => ({ ...p, password: '', confirm: '' }));
  };

  const handleForgot = async () => {
    if (!form.forgotEmail) { notify('Vui lòng nhập email!', 'error'); return; }
    setLoading(true);
    const { data, error } = await authApi.forgotPassword(form.forgotEmail);
    setLoading(false);
    if (error) { notify(error, 'error'); return; }
    setForgotSent(true);
  };

  const submit = () => isReg ? handleRegister() : view === 'forgot' ? handleForgot() : handleLogin();
  const kd = (e: React.KeyboardEvent) => e.key === 'Enter' && submit();

  const usps = [
    { icon: <Truck size={20} color="#fff" strokeWidth={2} />, title: 'Giao hàng siêu tốc', sub: 'Nhận hàng trong 2h tại nội thành' },
    { icon: <Gift size={20} color="#fff" strokeWidth={2} />, title: 'Ưu đãi thành viên', sub: 'Tích điểm đổi quà, voucher mỗi ngày' },
    { icon: <RefreshCw size={20} color="#fff" strokeWidth={2} />, title: 'Đổi trả dễ dàng', sub: '1 đổi 1 trong 30 ngày nếu lỗi NSX' },
    { icon: <ShieldCheck size={20} color="#fff" strokeWidth={2} />, title: 'Bảo hành chính hãng', sub: 'Hỗ trợ tận nơi, cam kết trọn đời' },
  ];

  return (
    <div onClick={() => setLoginOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)' }}>
      <style>{`
        @keyframes modalIn { from { opacity:0; transform:scale(0.92) translateY(16px) } to { opacity:1; transform:scale(1) translateY(0) } }
        @keyframes spin { to { transform:rotate(360deg) } }
        .lm-inp { width:100%; padding:11px 14px; font-size:14px; color:var(--text); background:var(--card2,#f9fafb); border:1.5px solid var(--border); border-radius:10px; outline:none; box-sizing:border-box; transition:border-color .2s,background .2s; }
        .lm-inp:focus { border-color:#d70018; background:#fff; }
        .lm-inp::placeholder { color:#bbb; }
        .lm-btn-primary { width:100%; padding:13px; border-radius:12px; font-size:15px; font-weight:700; background:linear-gradient(135deg,#d70018,#a50012); color:#fff; border:none; cursor:pointer; box-shadow:0 6px 20px rgba(215,0,24,.28); display:flex; align-items:center; justify-content:center; gap:8px; transition:opacity .2s,transform .15s; }
        .lm-btn-primary:hover:not(:disabled) { opacity:.88; transform:translateY(-1px); }
        .lm-btn-primary:disabled { opacity:.6; cursor:not-allowed; }
        .lm-btn-ghost { flex:1; padding:11px 8px; border-radius:10px; font-size:14px; font-weight:600; background:var(--card); border:1.5px solid var(--border); cursor:pointer; color:var(--text); display:flex; align-items:center; justify-content:center; gap:8px; transition:background .2s; }
        .lm-btn-ghost:hover { background:var(--card2,#f4f4f4); }
        .lm-link { cursor:pointer; font-weight:700; color:#d70018; transition:opacity .2s; }
        .lm-link:hover { opacity:.75; }
        .lm-slot { width: 50%; min-width: 0; }
        @media(max-width:650px) {
          .lm-panel-info { display:none !important; }
          .lm-slot { width:100% !important; }
          .lm-slot-hidden { display:none !important; }
          .lm-links-row { flex-direction:column !important; align-items:flex-start !important; gap:6px !important; }
        }
      `}</style>

      {/* ── Modal shell ── */}
      <div
        onClick={e => e.stopPropagation()}
        style={{ position: 'relative', display: 'flex', width: '100%', maxWidth: 840, borderRadius: 24, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,.35)', animation: 'modalIn .28s cubic-bezier(.34,1.56,.64,1)', minHeight: 520, background: 'var(--card)' }}
      >
        {/* ══ LEFT SLOT: Login / Forgot ══ */}
        <div
          className={`lm-slot${isReg ? ' lm-slot-hidden' : ''}`}
          style={{ display: 'flex', flexDirection: 'column', padding: '28px 32px', opacity: isReg ? 0 : 1, pointerEvents: isReg ? 'none' : 'auto', transition: 'opacity .3s', zIndex: 1 }}
        >
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {view === 'forgot' && (
                  <button onClick={() => { setView('login'); setForgotSent(false); }} style={{ background: 'var(--card2,#f4f4f4)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={16} />
                  </button>
                )}
                <div style={{ fontWeight: 800, fontSize: 20, color: 'var(--text)' }}>
                  {view === 'forgot' ? 'Quên mật khẩu' : 'Đăng nhập'}
                </div>
              </div>
              <button onClick={() => setLoginOpen(false)} style={{ background: 'var(--card2,#f4f4f4)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text3,#9ca3af)' }}>
              {view === 'forgot' ? 'Nhập email để nhận link đặt lại' : 'Chào mừng trở lại HKL Store!'}
            </div>
          </div>

          {/* Forgot */}
          {view === 'forgot' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
              {forgotSent ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <div style={{ width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg,#d70018,#a50012)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', boxShadow: '0 8px 24px rgba(215,0,24,.25)' }}>
                    <Mail size={28} color="#fff" strokeWidth={1.8} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 10 }}>Email đã gửi!</div>
                  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, marginBottom: 20 }}>Kiểm tra hộp thư (kể cả <strong>Spam</strong>). Link có hiệu lực <strong>30 phút</strong>.</p>
                  <button className="lm-btn-primary" onClick={() => { setView('login'); setForgotSent(false); }}>Quay lại đăng nhập</button>
                </div>
              ) : (
                <>
                  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.65, margin: 0 }}>Nhập email đã đăng ký. Chúng tôi sẽ gửi link đặt lại trong vài phút.</p>
                  <LmField label="Email *"><input className="lm-inp" type="email" value={form.forgotEmail} onChange={e => set('forgotEmail', e.target.value)} onKeyDown={kd} placeholder="email@example.com" autoFocus /></LmField>
                  <button className="lm-btn-primary" onClick={handleForgot} disabled={loading}>
                    {loading ? <Loader2 size={16} style={{ animation: 'spin .8s linear infinite' }} /> : <Mail size={15} />}
                    {loading ? 'Đang gửi...' : 'Gửi link đặt lại'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Login */}
          {view === 'login' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <LmField label="Email *"><input className="lm-inp" type="email" value={form.email} onChange={e => set('email', e.target.value)} onKeyDown={kd} placeholder="email@example.com" autoFocus /></LmField>
              <LmField label="Mật khẩu *">
                <div style={{ position: 'relative' }}>
                  <input className="lm-inp" type={showPw ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} onKeyDown={kd} placeholder="Nhập mật khẩu" style={{ paddingRight: 42 }} />
                  <button type="button" onClick={() => setShowPw(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#999', display: 'flex', alignItems: 'center' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </LmField>
              <button className="lm-btn-primary" onClick={handleLogin} disabled={loading} style={{ marginTop: 4 }}>
                {loading && <Loader2 size={16} style={{ animation: 'spin .8s linear infinite' }} />}
                {loading ? 'Đang xử lý...' : 'Đăng nhập'}
              </button>
              <div className="lm-links-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14 }}>
                <span style={{ color: 'var(--text2)' }}>Chưa có tài khoản? <span className="lm-link" onClick={() => setView('register')}>Đăng ký</span></span>
                <span className="lm-link" onClick={() => setView('forgot')} style={{ fontSize: 13, whiteSpace: 'nowrap' }}>Quên mật khẩu?</span>
              </div>
              <SocialDivider />
              <SocialBtns notify={notify} />
            </div>
          )}
        </div>

        {/* ══ RIGHT SLOT: Register ══ */}
        <div
          className={`lm-slot${!isReg ? ' lm-slot-hidden' : ''}`}
          style={{ display: 'flex', flexDirection: 'column', padding: '28px 32px', opacity: isReg ? 1 : 0, pointerEvents: isReg ? 'auto' : 'none', transition: 'opacity .3s .25s', zIndex: 1 }}
        >
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ fontWeight: 800, fontSize: 20, color: 'var(--text)' }}>Tạo tài khoản</div>
              <button onClick={() => setLoginOpen(false)} style={{ background: 'var(--card2,#f4f4f4)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text3,#9ca3af)' }}>Điền thông tin để bắt đầu mua sắm</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
            <LmField label="Họ và tên"><input className="lm-inp" value={form.name} onChange={e => set('name', e.target.value)} onKeyDown={kd} placeholder="Nguyễn Văn A" /></LmField>
            <LmField label="Email *"><input className="lm-inp" type="email" value={form.email} onChange={e => set('email', e.target.value)} onKeyDown={kd} placeholder="email@example.com" /></LmField>
            <LmField label="Mật khẩu *">
              <div style={{ position: 'relative' }}>
                <input className="lm-inp" type={showPw ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} onKeyDown={kd} placeholder="Ít nhất 6 ký tự" style={{ paddingRight: 42 }} />
                <button type="button" onClick={() => setShowPw(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#999', display: 'flex', alignItems: 'center' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </LmField>
            <LmField label="Xác nhận mật khẩu *"><input className="lm-inp" type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} onKeyDown={kd} placeholder="Nhập lại mật khẩu" /></LmField>
            <button className="lm-btn-primary" onClick={handleRegister} disabled={loading} style={{ marginTop: 4 }}>
              {loading && <Loader2 size={16} style={{ animation: 'spin .8s linear infinite' }} />}
              {loading ? 'Đang tạo...' : 'Tạo tài khoản'}
            </button>
            <div style={{ textAlign: 'center', fontSize: 14, color: 'var(--text2)' }}>
              Đã có tài khoản? <span className="lm-link" onClick={() => setView('login')}>Đăng nhập</span>
            </div>
            <SocialDivider />
            <SocialBtns notify={notify} />
          </div>
        </div>

        {/* ══ SLIDING INFO PANEL ══ */}
        <div
          className="lm-panel-info"
          style={{
            position: 'absolute', top: 0, left: 0, width: '50%', height: '100%', zIndex: 10,
            background: 'linear-gradient(150deg, #c8001a 0%, #7b0011 100%)',
            transform: isReg ? 'translateX(0%)' : 'translateX(100%)',
            transition: 'transform 0.65s cubic-bezier(0.77,0,0.175,1)',
            display: 'flex', flexDirection: 'column', padding: '40px 32px',
            overflow: 'hidden',
          }}
        >
          {/* Decorative blobs */}
          <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', top: -80, right: -80, pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', bottom: -50, left: -50, pointerEvents: 'none' }} />

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, position: 'relative', zIndex: 1 }}>
            <div style={{ width: 44, height: 44, background: '#fff', borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(0,0,0,0.18)', flexShrink: 0 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7.5V16.5L12 22L22 16.5V7.5L12 2Z" stroke="#d70018" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 22V12" stroke="#b30015" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M22 7.5L12 12L2 7.5" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 18, color: '#fff', letterSpacing: 0.5 }}>HKL STORE</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Công nghệ chính hãng</div>
            </div>
          </div>

          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, margin: '0 0 28px', position: 'relative', zIndex: 1 }}>
            {isReg ? 'Bạn đã có tài khoản? Đăng nhập để khám phá hàng ngàn sản phẩm công nghệ chính hãng.' : 'Đăng ký thành viên để nhận hàng ngàn đặc quyền hấp dẫn chỉ dành cho bạn.'}
          </p>

          {/* USPs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1, position: 'relative', zIndex: 1 }}>
            {usps.map((u, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {u.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#fff', marginBottom: 1 }}>{u.title}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{u.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust */}
          <div style={{ marginTop: 24, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 12, padding: '11px 14px', display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 1 }}>
            <CheckCircle2 size={17} color="#fff" strokeWidth={2.2} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.88)', lineHeight: 1.45 }}>
              Hơn <strong style={{ color: '#fff' }}>50.000+</strong> khách hàng tin tưởng HKL Store
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LmField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)' }}>{label}</label>
      {children}
    </div>
  );
}

function SocialDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      <span style={{ fontSize: 12, color: 'var(--text3,#aaa)', whiteSpace: 'nowrap' }}>hoặc tiếp tục với</span>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  );
}

function SocialBtns({ notify }: { notify: (m: string, t?: any) => void }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <button className="lm-btn-ghost" onClick={() => authApi.loginWithGoogle()}>
        <svg width="17" height="17" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        Google
      </button>
      <button className="lm-btn-ghost" onClick={() => notify('Tính năng đang phát triển!', 'warning')}>
        <svg width="17" height="17" viewBox="0 0 48 48">
          <path d="M24 4C12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20S35.05 4 24 4z" fill="#1877F2" />
          <path d="M34 26.5l1-6.5h-6v-4c0-1.8.9-3.5 3.7-3.5H35.5V7.1S32.7 6.5 30 6.5c-5.5 0-9 3.3-9 9.3V20h-5.5v6.5H21V44h7.5V26.5H34z" fill="#fff" />
        </svg>
        Facebook
      </button>
    </div>
  );
}