import React, { useEffect } from 'react';
import { Target, Award, Users, ShieldCheck, Zap } from 'lucide-react';

export default function About() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const stats = [
    { num: '50.000+', label: 'Khách hàng tin tưởng' },
    { num: '50+', label: 'Cửa hàng toàn quốc' },
    { num: '100%', label: 'Sản phẩm chính hãng' },
    { num: '24/7', label: 'Hỗ trợ khách hàng' },
  ];

  const values = [
    { icon: <Target size={32} color="#d70018" />, title: 'Tầm nhìn', desc: 'Trở thành hệ thống bán lẻ công nghệ số 1 Việt Nam, mang đến những sản phẩm công nghệ tiên tiến nhất với trải nghiệm mua sắm tuyệt vời.' },
    { icon: <Award size={32} color="#f59e0b" />, title: 'Sứ mệnh', desc: 'Không ngừng nâng cao chất lượng dịch vụ, mang lại giá trị thực cho khách hàng qua từng sản phẩm chính hãng.' },
    { icon: <Users size={32} color="#3b82f6" />, title: 'Đội ngũ', desc: 'HKL Store tự hào với đội ngũ nhân viên trẻ trung, nhiệt huyết, giàu kinh nghiệm và luôn tận tâm với khách hàng.' },
    { icon: <ShieldCheck size={32} color="#10b981" />, title: 'Uy tín', desc: 'Cam kết 100% sản phẩm chính hãng, chính sách bảo hành minh bạch và chế độ hậu mãi chu đáo nhất.' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', paddingBottom: 60 }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #d70018 0%, #7b0011 100%)',
        padding: '80px 20px', textAlign: 'center', color: '#fff', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', width: 400, height: 400, background: 'rgba(255,255,255,0.05)', borderRadius: '50%', top: -100, right: -100, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, background: 'rgba(255,255,255,0.03)', borderRadius: '50%', bottom: -50, left: -50, pointerEvents: 'none' }} />
        
        <h1 style={{ fontSize: 42, fontWeight: 900, marginBottom: 16, animation: 'slideUp 0.6s ease' }}>
          Về HKL Store
        </h1>
        <p style={{ maxWidth: 600, margin: '0 auto', fontSize: 16, lineHeight: 1.6, opacity: 0.9, animation: 'slideUp 0.8s ease' }}>
          Khởi nguồn từ niềm đam mê công nghệ, HKL Store ra đời với sứ mệnh mang đến cho người dùng Việt Nam những sản phẩm công nghệ chất lượng nhất với dịch vụ hoàn hảo.
        </p>
      </div>

      <div className="container" style={{ marginTop: -40, position: 'relative', zIndex: 10 }}>
        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20,
          background: 'var(--card)', padding: '32px 24px', borderRadius: 24,
          boxShadow: '0 20px 40px rgba(0,0,0,0.08)', marginBottom: 60
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{ textAlign: 'center', animation: `slideUp 0.5s ease ${i * 0.1}s both` }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: '#d70018', marginBottom: 4 }}>{s.num}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Story */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'center', marginBottom: 80 }}>
          <div style={{ flex: '1 1 400px' }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 20 }}>Câu chuyện của chúng tôi</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text2)', marginBottom: 16 }}>
              HKL Store được thành lập vào năm 2020 bởi ba kỹ sư đam mê công nghệ. Nhận thấy thị trường đang thiếu một hệ thống bán lẻ tập trung vào trải nghiệm thực tế và dịch vụ chăm sóc khách hàng chuyên sâu, chúng tôi đã quyết định xây dựng HKL Store.
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text2)' }}>
              Từ một cửa hàng nhỏ lẻ tại TP.HCM, HKL Store đã không ngừng phát triển và mở rộng mạng lưới ra toàn quốc. Bí quyết của chúng tôi không chỉ nằm ở sản phẩm chất lượng mà còn ở sự trung thực, tận tâm trong từng giao dịch với khách hàng.
            </p>
          </div>
          <div style={{ flex: '1 1 400px', borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
            <img src="/three_founders.png" alt="3 Founders of HKL Store" style={{ width: '100%', height: '350px', objectFit: 'cover', display: 'block' }} />
          </div>
        </div>

        {/* Values */}
        <h2 style={{ fontSize: 32, fontWeight: 800, textAlign: 'center', marginBottom: 40 }}>Giá trị cốt lõi</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {values.map((v, i) => (
            <div key={i} style={{
              background: 'var(--card)', padding: 32, borderRadius: 24,
              boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
              border: '1px solid var(--border)',
              transition: 'transform 0.3s, box-shadow 0.3s'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-5px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 20px 40px rgba(0,0,0,0.1)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 30px rgba(0,0,0,0.05)'; }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                {v.icon}
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>{v.title}</h3>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text2)' }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
