import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Lock, CheckCircle, XCircle } from 'lucide-react';
import { useApp } from '../App';
import { authApi } from '../components/api';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { notify } = useApp();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ password: '', confirmPassword: '' });

  useEffect(() => {
    if (!token) {
      notify('Link không hợp lệ!', 'error');
      navigate('/');
    }
  }, [token]);

  const handleSubmit = async () => {
    if (!form.password || !form.confirmPassword) {
      notify('Vui lòng nhập đầy đủ thông tin!', 'error'); return;
    }
    if (form.password !== form.confirmPassword) {
      notify('Mật khẩu xác nhận không khớp!', 'error'); return;
    }
    if (form.password.length < 6) {
      notify('Mật khẩu phải có ít nhất 6 ký tự!', 'error'); return;
    }

    setLoading(true);
    const { data, error } = await authApi.resetPassword(token!, form.password);
    setLoading(false);

    if (error) { notify(error, 'error'); return; }
    setDone(true);
    notify(data?.message || 'Đặt lại mật khẩu thành công!');
  };

  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '24px 16px',
    }}>
      <div style={{
        background: 'var(--card)', borderRadius: 22, width: '100%', maxWidth: 440,
        boxShadow: 'var(--shadow-lg)', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), #f91a16)',
          padding: '32px 24px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', marginBottom: 4 }}>HKL STORE</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>Đặt lại mật khẩu</div>
        </div>

        <div style={{ padding: '32px 28px' }}>
          {done ? (
            /* ── Thành công ── */
            <div style={{ textAlign: 'center' }}>
              <CheckCircle size={56} color="#22c55e" style={{ margin: '0 auto 16px' }} />
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>
                Đặt lại thành công!
              </div>
              <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24, lineHeight: 1.6 }}>
                Mật khẩu của bạn đã được cập nhật. Bạn có thể đăng nhập với mật khẩu mới.
              </p>
              <button onClick={() => navigate('/')} className="btn-primary"
                style={{ padding: '13px 32px', borderRadius: 12, fontSize: 15 }}>
                Về trang chủ & Đăng nhập
              </button>
            </div>
          ) : (
            /* ── Form đặt lại mật khẩu ── */
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'linear-gradient(135deg, var(--primary), #f91a16)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Lock size={20} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>Tạo mật khẩu mới</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>Nhập mật khẩu mới của bạn bên dưới</div>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Mật khẩu mới *</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  placeholder="Tối thiểu 6 ký tự"
                  className="input-field"
                  autoFocus
                />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Xác nhận mật khẩu *</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => setForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  placeholder="Nhập lại mật khẩu mới"
                  className="input-field"
                />
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 13, color: '#ef4444' }}>
                    <XCircle size={14} /> Mật khẩu không khớp
                  </div>
                )}
                {form.confirmPassword && form.password === form.confirmPassword && form.password.length >= 6 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 13, color: '#22c55e' }}>
                    <CheckCircle size={14} /> Mật khẩu khớp
                  </div>
                )}
              </div>

              <button onClick={handleSubmit} disabled={loading} className="btn-primary"
                style={{
                  width: '100%', padding: 14, fontSize: 15, borderRadius: 12,
                  opacity: loading ? 0.7 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                {loading && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
                {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
              </button>

              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <span onClick={() => navigate('/')}
                  style={{ fontSize: 13, color: 'var(--primary)', cursor: 'pointer' }}>
                  ← Quay về trang chủ
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'block', color: 'var(--text2)',
};
