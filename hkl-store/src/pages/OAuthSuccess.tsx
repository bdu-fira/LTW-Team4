import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { authApi } from '../components/api';

export default function OAuthSuccess() {
  const navigate = useNavigate();
  const { setUser, notify } = useApp();
  const hasRun = useRef(false); // ← chống React Strict Mode chạy 2 lần

  useEffect(() => {
    if (hasRun.current) return; // ← chặn Strict Mode chạy lần 2
    hasRun.current = true;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
      notify('Đăng nhập thất bại!', 'error');
      navigate('/');
      return;
    }

    // Lưu token vào localStorage
    localStorage.setItem('hkl_token', token);

    const loadUser = async () => {
      // Thử decode JWT trước
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload && (payload.id || payload.email)) {
          setUser({
            id: payload.id?.toString() || '',
            name: payload.name || payload.email?.split('@')[0] || 'User',
            email: payload.email || '',
            phone: payload.phone || '',
            rank: payload.rank || 'HKL-Member',
            role: payload.role === 'admin' ? 'admin' : 'user',
            points: payload.points || 0,
          });
          notify('Đăng nhập Google thành công!');
          navigate('/');
          return;
        }
      } catch {
        // JWT decode thất bại, thử gọi API profile
      }

      // Fallback: gọi API /auth/profile để lấy thông tin user
      try {
        const profile = await authApi.getProfile();
        if (profile.data) {
          setUser({
            id: profile.data.id?.toString() || '',
            name: profile.data.name || profile.data.email?.split('@')[0] || 'User',
            email: profile.data.email || '',
            phone: profile.data.phone || '',
            rank: profile.data.rank || 'HKL-Member',
            role: profile.data.role === 'admin' ? 'admin' : 'user',
            points: profile.data.points || 0,
          });
          notify('Đăng nhập Google thành công!');
        } else {
          notify('Đăng nhập thất bại! Không lấy được thông tin tài khoản.', 'error');
        }
      } catch {
        notify('Đăng nhập thất bại!', 'error');
      }

      navigate('/');
    };

    loadUser();
  }, []);

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '60vh', flexDirection: 'column', gap: 16,
    }}>
      <div style={{
        width: 48, height: 48,
        border: '4px solid var(--primary)',
        borderTopColor: 'transparent',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ color: 'var(--text2)', fontSize: 15 }}>Đang xử lý đăng nhập...</p>
    </div>
  );
}