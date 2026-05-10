import React, { useEffect, useState } from 'react';
import { Briefcase, Heart, Coffee, TrendingUp, ChevronRight, MapPin, DollarSign, X, Upload, CheckCircle2 } from 'lucide-react';
import { useApp } from '../App';

export default function Careers() {
  const { notify } = useApp();
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', idCard: '', cv: null as File | null, photo: null as File | null });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const jobs = [
    { id: 1, title: 'Nhân viên bán hàng (Full-time)', location: 'Hồ Chí Minh', salary: '8 - 12 triệu', type: 'Toàn thời gian' },
    { id: 2, title: 'Kỹ thuật viên bảo hành', location: 'Hà Nội', salary: '10 - 15 triệu', type: 'Toàn thời gian' },
    { id: 3, title: 'Chuyên viên Marketing (Digital)', location: 'Hồ Chí Minh', salary: '15 - 20 triệu', type: 'Toàn thời gian' },
    { id: 4, title: 'Cộng tác viên Content', location: 'Remote', salary: 'Thỏa thuận', type: 'Bán thời gian' },
  ];

  const benefits = [
    { icon: <Heart size={28} color="#ef4444" />, title: 'Bảo hiểm y tế toàn diện', desc: 'Gói bảo hiểm cao cấp cho nhân viên và người thân.' },
    { icon: <Coffee size={28} color="#8b5cf6" />, title: 'Môi trường làm việc linh hoạt', desc: 'Thời gian làm việc linh động, cung cấp cà phê & snack miễn phí.' },
    { icon: <TrendingUp size={28} color="#10b981" />, title: 'Cơ hội thăng tiến', desc: 'Lộ trình thăng tiến rõ ràng, được đào tạo liên tục.' },
    { icon: <Briefcase size={28} color="#3b82f6" />, title: 'Cơ sở vật chất hiện đại', desc: 'Trang thiết bị làm việc tân tiến, không gian sáng tạo.' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.idCard) {
      notify('Vui lòng điền đầy đủ thông tin bắt buộc!', 'error');
      return;
    }
    if (!form.cv || !form.photo) {
      notify('Vui lòng đính kèm CV và ảnh chân dung 3x4!', 'error');
      return;
    }
    
    setSubmitting(true);
    // Giả lập gọi API gửi CV
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      notify('Gửi hồ sơ thành công! Chúng tôi sẽ liên hệ với bạn sớm nhất.', 'success');
      setTimeout(() => {
        setSelectedJob(null);
        setSubmitted(false);
        setForm({ name: '', phone: '', email: '', idCard: '', cv: null, photo: null });
      }, 2000);
    }, 1500);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', paddingBottom: 60, position: 'relative' }}>
      
      {/* ── Modal Ứng Tuyển ── */}
      {selectedJob && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }}>
          <div style={{
            background: 'var(--card)', width: '100%', maxWidth: 540,
            borderRadius: 24, padding: '32px', position: 'relative',
            boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
            animation: 'modalIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            maxHeight: '90vh', overflowY: 'auto'
          }}>
            <button 
              onClick={() => setSelectedJob(null)}
              style={{ position: 'absolute', top: 20, right: 20, background: 'var(--bg)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
            ><X size={20} /></button>

            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Ứng tuyển vị trí</h2>
            <p style={{ color: '#d70018', fontWeight: 700, fontSize: 16, marginBottom: 24 }}>{selectedJob.title}</p>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <CheckCircle2 size={64} color="#10b981" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Nộp hồ sơ thành công!</h3>
                <p style={{ color: 'var(--text2)', lineHeight: 1.6 }}>Cảm ơn bạn đã quan tâm đến HKL Store.<br/>HR sẽ liên hệ với bạn qua email và SĐT sớm nhất.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Họ và tên *</label>
                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} type="text" placeholder="Nguyễn Văn A" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Số điện thoại *</label>
                    <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} type="tel" placeholder="09xxxx" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Email *</label>
                    <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} type="email" placeholder="email@gmail.com" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Số CCCD / CMND *</label>
                  <input value={form.idCard} onChange={e => setForm({...form, idCard: e.target.value})} type="text" placeholder="012345678912" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }} />
                </div>

                <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Ảnh chân dung 3x4 *</label>
                    <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', border: '1.5px dashed var(--primary)', borderRadius: 12, background: 'var(--primary-bg)', cursor: 'pointer', textAlign: 'center' }}>
                      <Upload size={20} color="#d70018" style={{ marginBottom: 8 }} />
                      <span style={{ fontSize: 12, color: 'var(--text)', fontWeight: 600 }}>{form.photo ? form.photo.name : 'Tải ảnh lên'}</span>
                      <input type="file" accept="image/*" onChange={e => setForm({...form, photo: e.target.files?.[0] || null})} style={{ display: 'none' }} />
                    </label>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>Hồ sơ CV (PDF) *</label>
                    <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', border: '1.5px dashed var(--primary)', borderRadius: 12, background: 'var(--primary-bg)', cursor: 'pointer', textAlign: 'center' }}>
                      <Upload size={20} color="#d70018" style={{ marginBottom: 8 }} />
                      <span style={{ fontSize: 12, color: 'var(--text)', fontWeight: 600 }}>{form.cv ? form.cv.name : 'Tải CV lên'}</span>
                      <input type="file" accept=".pdf,.doc,.docx" onChange={e => setForm({...form, cv: e.target.files?.[0] || null})} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                  <button type="button" onClick={() => setSelectedJob(null)} style={{ flex: 1, padding: '14px', borderRadius: 12, background: 'var(--bg)', color: 'var(--text)', fontWeight: 700, border: '1px solid var(--border)', cursor: 'pointer' }}>Hủy bỏ</button>
                  <button type="submit" disabled={submitting} style={{ flex: 1, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #d70018, #a50012)', color: '#fff', fontWeight: 700, border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}>
                    {submitting ? 'Đang gửi...' : 'Nộp hồ sơ ngay'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
        padding: '80px 20px', textAlign: 'center', color: '#fff', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', width: 400, height: 400, background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%', top: -100, left: -100, pointerEvents: 'none' }} />
        
        <h1 style={{ fontSize: 42, fontWeight: 900, marginBottom: 16, animation: 'slideUp 0.6s ease' }}>
          Gia nhập đội ngũ <span style={{ color: '#ef4444' }}>HKL Store</span>
        </h1>
        <p style={{ maxWidth: 600, margin: '0 auto', fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', animation: 'slideUp 0.8s ease' }}>
          Bạn đam mê công nghệ? Bạn muốn làm việc trong một môi trường năng động, sáng tạo và luôn đổi mới? Hãy tìm kiếm cơ hội của bạn tại HKL Store.
        </p>
      </div>

      <div className="container" style={{ marginTop: 40 }}>
        {/* Benefits */}
        <h2 style={{ fontSize: 32, fontWeight: 800, textAlign: 'center', marginBottom: 40 }}>Đặc quyền nhân viên</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24, marginBottom: 80 }}>
          {benefits.map((b, i) => (
            <div key={i} style={{
              background: 'var(--card)', padding: '24px 20px', borderRadius: 20,
              border: '1px solid var(--border)', textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
              transition: 'transform 0.3s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-5px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none'; }}>
              <div style={{ width: 56, height: 56, margin: '0 auto 16px', borderRadius: 14, background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {b.icon}
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{b.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Jobs Openings */}
        <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 30 }}>Vị trí đang tuyển</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {jobs.map((job) => (
            <div key={job.id} onClick={() => setSelectedJob(job)} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'var(--card)', padding: '24px 32px', borderRadius: 20,
              border: '1px solid var(--border)', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#d70018'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 30px rgba(215,0,24,0.08)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}>
              
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>{job.title}</h3>
                <div style={{ display: 'flex', gap: 20, color: 'var(--text2)', fontSize: 14, fontWeight: 500 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={16} /> {job.location}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><DollarSign size={16} /> {job.salary}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--primary-bg)', color: '#d70018', padding: '2px 8px', borderRadius: 6 }}>{job.type}</span>
                </div>
              </div>
              
              <div style={{
                width: 44, height: 44, borderRadius: '50%', background: 'var(--primary-bg)', color: '#d70018',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <ChevronRight size={20} />
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
