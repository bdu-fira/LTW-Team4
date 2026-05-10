import React, { useEffect } from 'react';
import { Clock, ArrowRight } from 'lucide-react';

export default function TechNews() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const newsList = [
    { id: 1, title: 'Apple chính thức ra mắt iPhone 17 Pro với thiết kế Titanium mới', date: '04/05/2026', img: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&q=80&w=800', category: 'Tin tức Apple' },
    { id: 2, title: 'Đánh giá chi tiết Galaxy S26 Ultra: Vua camera Zoom đã trở lại', date: '01/05/2026', img: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=800', category: 'Review Công nghệ' },
    { id: 3, title: 'MacBook Air M4 lộ diện với thời lượng pin kỷ lục 24 giờ', date: '28/04/2026', img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800', category: 'Tin đồn rò rỉ' },
    { id: 4, title: 'Top 5 laptop đồ họa giá tốt nhất dành cho sinh viên năm 2026', date: '20/04/2026', img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800', category: 'Tư vấn mua sắm' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', paddingBottom: 60 }}>
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        padding: '60px 20px', textAlign: 'center', color: '#fff'
      }}>
        <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 12 }}>Tin Tức Công Nghệ</h1>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>Cập nhật những xu hướng công nghệ mới nhất cùng HKL Store</p>
      </div>

      <div className="container" style={{ marginTop: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {newsList.map(news => (
            <div key={news.id} style={{
              background: 'var(--card)', borderRadius: 20, overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid var(--border)',
              cursor: 'pointer', transition: 'transform 0.3s'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-5px)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none' }}>
              <img src={news.img} alt={news.title} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
              <div style={{ padding: 20 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#d70018', background: 'var(--primary-bg)', padding: '4px 10px', borderRadius: 20 }}>{news.category}</span>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: '12px 0', lineHeight: 1.5, color: 'var(--text)' }}>
                  {news.title}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
                    <Clock size={14} /> {news.date}
                  </span>
                  <span style={{ color: '#3b82f6', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700 }}>
                    Xem chi tiết <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
