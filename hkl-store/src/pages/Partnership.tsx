import React, { useEffect } from 'react';
import { Mail, Phone, MapPin, Handshake, ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '../App';

export default function Partnership() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const { notify } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    notify('Cảm ơn bạn đã để lại thông tin. Đội ngũ đối tác của HKL Store sẽ liên hệ lại trong thời gian sớm nhất!', 'success');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', paddingBottom: 60 }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #172554 100%)',
        padding: '80px 20px', textAlign: 'center', color: '#fff', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', width: 400, height: 400, background: 'rgba(255,255,255,0.05)', borderRadius: '50%', top: -100, right: -100, pointerEvents: 'none' }} />
        
        <h1 style={{ fontSize: 42, fontWeight: 900, marginBottom: 16, animation: 'slideUp 0.6s ease' }}>
          Hợp Tác Kinh Doanh Cùng <span style={{ color: '#3b82f6' }}>HKL Store</span>
        </h1>
        <p style={{ maxWidth: 600, margin: '0 auto', fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', animation: 'slideUp 0.8s ease' }}>
          Mở rộng cơ hội kinh doanh, gia tăng doanh số và cùng nhau mang lại những giá trị công nghệ tốt nhất cho người dùng Việt Nam.
        </p>
      </div>

      <div className="container" style={{ marginTop: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40 }}>
          
          {/* Thông tin liên hệ */}
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 20 }}>Vì sao nên chọn chúng tôi?</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 40 }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Handshake size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Chiết khấu hấp dẫn</h3>
                  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>Chính sách hoa hồng và chiết khấu cao dành riêng cho đối tác doanh nghiệp lớn và nhỏ.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Hỗ trợ bảo hành</h3>
                  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>Cam kết bảo hành chính hãng, xử lý nhanh chóng mọi vấn đề kỹ thuật cho khách hàng.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(215, 0, 24, 0.1)', color: '#d70018', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Zap size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Marketing đồng hành</h3>
                  <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>Hỗ trợ các chương trình khuyến mãi, tài nguyên truyền thông giúp tối ưu doanh số.</p>
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Thông tin liên hệ trực tiếp</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text2)' }}>
                <Mail size={18} color="#d70018" /> <span style={{ fontWeight: 600 }}>partnership@hklstore.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text2)' }}>
                <Phone size={18} color="#d70018" /> <span style={{ fontWeight: 600 }}>0909 123 456 (Mr. HKL)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text2)' }}>
                <MapPin size={18} color="#d70018" /> <span>Trụ sở: Làng Đại Học, TP Thủ Đức, TP.HCM</span>
              </div>
            </div>
          </div>

          {/* Form đăng ký hợp tác */}
          <div style={{ background: 'var(--card)', padding: 32, borderRadius: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.05)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Gửi yêu cầu hợp tác</h2>
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>Vui lòng để lại thông tin, chúng tôi sẽ liên hệ lại ngay.</p>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Tên công ty / Đối tác *</label>
                <input required type="text" placeholder="Công ty TNHH ABC" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Người đại diện *</label>
                <input required type="text" placeholder="Nguyễn Văn A" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Số điện thoại *</label>
                  <input required type="tel" placeholder="09xxxx" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Email *</label>
                  <input required type="email" placeholder="email@gmail.com" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Lĩnh vực hợp tác / Nội dung đề xuất *</label>
                <textarea required rows={4} placeholder="Nhập nội dung đề xuất hợp tác..." style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none', resize: 'vertical' }} />
              </div>
              <button type="submit" style={{ padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', fontWeight: 700, border: 'none', cursor: 'pointer', marginTop: 8 }}>
                Gửi Đề Xuất Hợp Tác
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
