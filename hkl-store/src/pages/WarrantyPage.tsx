import { useEffect, useState, useCallback, useRef } from 'react';
import { ShieldCheck, Plus, ChevronRight, Clock, CheckCircle, AlertCircle, XCircle, Package, Wrench, X, Upload, Calendar, Camera, ChevronDown } from 'lucide-react';
import { warrantyApi, orderApi } from '../components/api';
import { useApp } from '../App';
import { formatPrice } from '../types';

/* ── Types ── */
type Warranty = {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  brand_name: string;
  order_id: number | null;
  serial_number: string | null;
  purchase_date: string;
  warranty_end_date: string;
  warranty_months: number;
  status: 'active' | 'claimed' | 'expired';
  requests?: WarrantyRequest[];
};

type WarrantyRequest = {
  id: number;
  issue_description: string;
  status: 'pending' | 'processing' | 'resolved' | 'rejected';
  admin_note: string | null;
  created_at: string;
  photos?: string[];
};

type OrderItem = {
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
};

/* ── Status badge ── */
const STATUS_CONFIG = {
  active:     { label: 'Đang bảo hành', color: '#22c55e', bg: 'rgba(34,197,94,.12)', icon: <CheckCircle size={12} /> },
  claimed:    { label: 'Đang xử lý',   color: '#f59e0b', bg: 'rgba(245,158,11,.12)', icon: <Clock size={12} /> },
  expired:    { label: 'Hết hạn',      color: '#6b7280', bg: 'rgba(107,114,128,.12)', icon: <AlertCircle size={12} /> },
  pending:    { label: 'Chờ xử lý',   color: '#f59e0b', bg: 'rgba(245,158,11,.12)', icon: <Clock size={12} /> },
  processing: { label: 'Đang xử lý',  color: '#3b82f6', bg: 'rgba(59,130,246,.12)', icon: <Wrench size={12} /> },
  resolved:   { label: 'Đã giải quyết', color: '#22c55e', bg: 'rgba(34,197,94,.12)', icon: <CheckCircle size={12} /> },
  rejected:   { label: 'Từ chối',     color: '#ef4444', bg: 'rgba(239,68,68,.12)', icon: <XCircle size={12} /> },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 700,
      color: cfg.color, background: cfg.bg,
    }}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

/* ── Custom Dropdown ── */
function CustomSelect({ value, onChange, options, placeholder }: { value: string, onChange: (v: string) => void, options: {value: string, label: string}[], placeholder: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);
  
  const selectedOpt = options.find(o => String(o.value) === String(value));
  
  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      <div onClick={() => setOpen(!open)} 
        style={{ 
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
          padding: '14px 16px', background: open ? '#fff' : 'var(--card2)', 
          border: `1.5px solid ${open ? 'var(--primary)' : 'var(--border)'}`,
          boxShadow: open ? '0 0 0 4px rgba(220,38,38,0.1), inset 0 2px 4px rgba(0,0,0,0.01)' : 'inset 0 2px 4px rgba(0,0,0,0.02)', 
          color: selectedOpt ? 'var(--text)' : 'var(--text3)', cursor: 'pointer', borderRadius: 14,
          transition: 'all 0.2s', fontSize: 14, fontWeight: selectedOpt ? 600 : 400
        }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedOpt ? selectedOpt.label : placeholder}
        </span>
        <ChevronDown size={18} style={{ color: open ? 'var(--primary)' : 'var(--text3)', transform: open ? 'rotate(180deg)' : 'none', transition: 'all 0.2s', flexShrink: 0 }} />
      </div>
      {open && (
        <div style={{ 
          position: 'absolute', top: 'calc(100% + 8px)', left: 0, width: '100%', 
          background: '#fff', borderRadius: 14, boxShadow: '0 10px 40px rgba(0,0,0,0.15)', 
          border: '1px solid var(--border)', zIndex: 100, maxHeight: 260, overflowY: 'auto', padding: 6 
        }}>
          {options.length === 0 ? (
            <div style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text3)', textAlign: 'center' }}>Trống</div>
          ) : options.map(o => (
            <div key={o.value} onClick={() => { onChange(String(o.value)); setOpen(false); }}
              style={{ 
                padding: '12px 16px', borderRadius: 10, fontSize: 14, cursor: 'pointer', 
                background: String(value) === String(o.value) ? 'rgba(220,38,38,0.08)' : 'transparent', 
                color: String(value) === String(o.value) ? 'var(--primary)' : 'var(--text)', 
                fontWeight: String(value) === String(o.value) ? 700 : 500, transition: 'all 0.15s' 
              }}
              onMouseEnter={e => { if (String(value) !== String(o.value)) e.currentTarget.style.background = 'var(--card2)'; }}
              onMouseLeave={e => { if (String(value) !== String(o.value)) e.currentTarget.style.background = 'transparent'; }}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Custom Date Picker ── */
function CustomDatePicker({ value, onChange }: { value: string, onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  
  const [curr, setCurr] = useState(() => value ? new Date(value) : new Date());
  
  useEffect(() => {
    const handleClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const daysInMonth = new Date(curr.getFullYear(), curr.getMonth() + 1, 0).getDate();
  const firstDay = new Date(curr.getFullYear(), curr.getMonth(), 1).getDay();
  const blanks = Array.from({ length: firstDay === 0 ? 6 : firstDay - 1 }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handleDay = (d: number) => {
    const m = curr.getMonth() + 1;
    const dateStr = `${curr.getFullYear()}-${m < 10 ? '0'+m : m}-${d < 10 ? '0'+d : d}`;
    onChange(dateStr);
    setOpen(false);
  };

  const valDate = value ? new Date(value) : null;

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      <div onClick={() => setOpen(!open)} 
        style={{ 
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
          padding: '14px 16px', background: open ? '#fff' : 'var(--card2)', 
          border: `1.5px solid ${open ? 'var(--primary)' : 'var(--border)'}`,
          boxShadow: open ? '0 0 0 4px rgba(220,38,38,0.1), inset 0 2px 4px rgba(0,0,0,0.01)' : 'inset 0 2px 4px rgba(0,0,0,0.02)', 
          color: valDate ? 'var(--text)' : 'var(--text3)', cursor: 'pointer', borderRadius: 14,
          transition: 'all 0.2s', fontSize: 14, fontWeight: valDate ? 600 : 400
        }}>
        <span>{valDate ? valDate.toLocaleDateString('vi-VN') : 'DD/MM/YYYY'}</span>
        <Calendar size={18} style={{ color: open ? 'var(--primary)' : 'var(--text3)' }} />
      </div>
      {open && (
        <div style={{ 
          position: 'absolute', top: 'calc(100% + 8px)', left: 0, width: 280, 
          background: '#fff', borderRadius: 14, boxShadow: '0 10px 40px rgba(0,0,0,0.15)', 
          border: '1px solid var(--border)', zIndex: 100, padding: 16 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <button onClick={(e) => { e.preventDefault(); setCurr(new Date(curr.getFullYear(), curr.getMonth() - 1, 1)); }} 
              style={{ background:'var(--card2)', border:'none', cursor:'pointer', width: 32, height: 32, borderRadius: 8, display:'grid', placeItems:'center', color: 'var(--text2)' }}>
              <ChevronRight size={18} style={{ transform: 'rotate(180deg)' }} />
            </button>
            <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--text)' }}>Tháng {curr.getMonth() + 1}, {curr.getFullYear()}</span>
            <button onClick={(e) => { e.preventDefault(); setCurr(new Date(curr.getFullYear(), curr.getMonth() + 1, 1)); }} 
              style={{ background:'var(--card2)', border:'none', cursor:'pointer', width: 32, height: 32, borderRadius: 8, display:'grid', placeItems:'center', color: 'var(--text2)' }}>
              <ChevronRight size={18} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text3)', marginBottom: 8 }}>
            {['T2','T3','T4','T5','T6','T7','CN'].map(d => <div key={d}>{d}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {blanks.map(b => <div key={`b-${b}`} />)}
            {days.map(d => {
              const isSel = valDate?.getDate() === d && valDate?.getMonth() === curr.getMonth() && valDate?.getFullYear() === curr.getFullYear();
              const isToday = new Date().getDate() === d && new Date().getMonth() === curr.getMonth() && new Date().getFullYear() === curr.getFullYear();
              return (
                <div key={d} onClick={() => handleDay(d)}
                  style={{ 
                    aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, cursor: 'pointer', borderRadius: '50%',
                    background: isSel ? 'var(--primary)' : isToday ? 'var(--card2)' : 'transparent',
                    color: isSel ? '#fff' : 'var(--text)',
                    fontWeight: isSel || isToday ? 700 : 500,
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = 'var(--hover)'; }}
                  onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = isToday ? 'var(--card2)' : 'transparent'; }}
                >
                  {d}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════ */
export default function WarrantyPage() {
  const { user, notify } = useApp();
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'list' | 'register' | 'detail'>('list');
  const [selected, setSelected] = useState<Warranty | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);

  /* ── Register form ── */
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [regForm, setRegForm] = useState({
    order_id: '', product_id: '', serial_number: '',
    purchase_date: new Date().toISOString().slice(0, 10), warranty_months: '12',
  });
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [regLoading, setRegLoading] = useState(false);

  /* ── Request form ── */
  const [reqForm, setReqForm] = useState({ issue_description: '', photos: [] as string[] });
  const [reqLoading, setReqLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await warrantyApi.getMyWarranties();
    setWarranties((data as any)?.data || data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  /* Load orders khi mở tab đăng ký */
  useEffect(() => {
    if (tab === 'register' && user?.id) {
      orderApi.getMyOrders(String(user.id)).then(({ data }) => {
        const orders = (data as any)?.data || data || [];
        setMyOrders(orders.filter((o: any) => o.status === 'delivered'));
      });
    }
  }, [tab, user]);

  /* Khi chọn order → load items */
  useEffect(() => {
    if (!regForm.order_id) { setOrderItems([]); return; }
    // Fetch chi tiết đơn hàng để lấy items vì getMyOrders có thể không trả về items
    orderApi.getOrderDetail(regForm.order_id).then(({ data }) => {
      const items = (data as any)?.items || (data as any)?.data?.items || [];
      const orderInfo = (data as any)?.order || (data as any)?.data?.order || (data as any)?.data || data;

      if (items && items.length > 0) {
        setOrderItems(items);
        const createdDate = orderInfo?.created_at ? new Date(orderInfo.created_at).toISOString().slice(0, 10) : '';
        
        setRegForm(p => ({ 
          ...p, 
          purchase_date: createdDate,
          product_id: items.length === 1 ? String(items[0].product_id) : p.product_id
        }));
      }
    });
  }, [regForm.order_id]);

  const handleRegister = async () => {
    if (!regForm.product_id || !regForm.purchase_date) {
      notify('Vui lòng chọn sản phẩm và ngày mua', 'error'); return;
    }
    setRegLoading(true);
    const { error } = await warrantyApi.register({
      order_id: regForm.order_id ? Number(regForm.order_id) : undefined,
      product_id: Number(regForm.product_id),
      serial_number: regForm.serial_number || undefined,
      purchase_date: regForm.purchase_date,
      warranty_months: Number(regForm.warranty_months),
    });
    setRegLoading(false);
    if (error) { notify(error, 'error'); return; }
    notify('Đăng ký bảo hành thành công! 🎉', 'success');
    setTab('list');
    load();
  };

  const handleSubmitRequest = async () => {
    if (!selected || !reqForm.issue_description) {
      notify('Vui lòng mô tả vấn đề gặp phải', 'error'); return;
    }
    setReqLoading(true);
    const { error } = await warrantyApi.submitRequest(selected.id, reqForm);
    setReqLoading(false);
    if (error) { notify(error, 'error'); return; }
    notify('Đã gửi yêu cầu bảo hành! Chúng tôi sẽ liên hệ sớm. 📨', 'success');
    setShowRequestForm(false);
    setReqForm({ issue_description: '', photos: [] });
    load();
    // Reload detail
    const { data } = await warrantyApi.getDetail(selected.id);
    setSelected((data as any)?.data || data);
  };

  const openDetail = async (w: Warranty) => {
    const { data } = await warrantyApi.getDetail(w.id);
    setSelected((data as any)?.data || data || w);
    setTab('detail');
  };

  if (!user) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text3)' }}>
      Vui lòng đăng nhập để xem bảo hành
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 16px 60px' }}>
      <style>{`
        .w-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
        .w-header-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
        .w-header-icon { width: 44px; height: 44px; border-radius: 14px; flex-shrink: 0; background: linear-gradient(135deg,#6366f1,#8b5cf6); display: grid; place-items: center; color: #fff; }
        .w-header-text { min-width: 0; }
        .w-title { font-size: 22px; font-weight: 900; margin: 0; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .w-subtitle { font-size: 13px; color: var(--text3); margin: 4px 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .w-actions { flex-shrink: 0; display: flex; gap: 8px; }
        
        .modern-form-group { margin-bottom: 20px; position: relative; }
        .modern-label { display: block; font-size: 13px; font-weight: 700; color: var(--text2); margin-bottom: 8px; letter-spacing: 0.3px; }
        .modern-input, .modern-select { width: 100%; padding: 14px 16px; font-size: 14px; font-weight: 500; color: var(--text); background: var(--card2); border: 1.5px solid var(--border); border-radius: 14px; }
        .modern-input:focus { border-color: var(--primary); background-color: #fff; box-shadow: 0 0 0 4px rgba(220,38,38,0.1), inset 0 2px 4px rgba(0,0,0,0.01); outline: none; }
        .modern-input::placeholder { color: var(--text3); font-weight: 400; }
        
        .warranty-date-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 8px; }
        
        @media (max-width: 768px) {
          .warranty-date-grid { grid-template-columns: 1fr; gap: 16px; }
          .w-header { flex-wrap: wrap; gap: 12px; }
          .w-header-left { flex-basis: 100%; }
          .w-title { font-size: 18px; white-space: normal; }
          .w-subtitle { white-space: normal; }
          .w-actions { width: 100%; justify-content: flex-start; }
          .w-actions button { flex: 1; justify-content: center; }
          .register-card { padding: 24px 16px !important; }
        }
      `}</style>

      {/* Header */}
      <div className="w-header">
        <div className="w-header-left">
          <div className="w-header-icon">
            <ShieldCheck size={22} />
          </div>
          <div className="w-header-text">
            <h1 className="w-title">Bảo hành sản phẩm</h1>
            <p className="w-subtitle">Quản lý và theo dõi bảo hành của bạn</p>
          </div>
        </div>
        
        <div className="w-actions">
          {tab !== 'register' && (
            <button onClick={() => setTab('register')} className="btn-primary"
              style={{ padding: '8px 16px', borderRadius: 10, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={15} /> Đăng ký bảo hành
            </button>
          )}
          {tab !== 'list' && (
            <button onClick={() => { setTab('list'); setSelected(null); setShowRequestForm(false); }}
              style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
              ← Quay lại
            </button>
          )}
        </div>
      </div>

      {/* ══ TAB: LIST ══ */}
      {tab === 'list' && (
        <>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)' }}>Đang tải...</div>
          ) : warranties.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
              <ShieldCheck size={48} style={{ color: 'var(--text3)', marginBottom: 12 }} />
              <p style={{ color: 'var(--text3)', marginBottom: 16 }}>Bạn chưa có bảo hành nào</p>
              <button onClick={() => setTab('register')} className="btn-primary" style={{ padding: '10px 20px', borderRadius: 10 }}>
                Đăng ký bảo hành ngay
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {warranties.map(w => {
                const daysLeft = Math.ceil((new Date(w.warranty_end_date).getTime() - Date.now()) / 86400000);
                return (
                  <div key={w.id} className="card" onClick={() => openDetail(w)}
                    style={{ padding: '16px 18px', cursor: 'pointer', transition: 'all .15s', display: 'flex', gap: 14, alignItems: 'center' }}
                    onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 32px rgba(99,102,241,.15)')}
                    onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}>
                    <img src={w.product_image || '/placeholder.jpg'} alt={w.product_name}
                      style={{ width: 60, height: 60, borderRadius: 10, objectFit: 'cover', flexShrink: 0, background: 'var(--card2)' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 4 }}>{w.product_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 6 }}>
                        {w.brand_name && `${w.brand_name} · `}
                        {w.serial_number ? `S/N: ${w.serial_number}` : 'Chưa có serial'}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <StatusBadge status={w.status} />
                        {w.status === 'active' && daysLeft > 0 && (
                          <span style={{ fontSize: 11, color: daysLeft < 30 ? '#f59e0b' : 'var(--text3)' }}>
                            <Calendar size={10} style={{ verticalAlign: -1 }} /> Còn {daysLeft} ngày
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>Hết hạn</div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {new Date(w.warranty_end_date).toLocaleDateString('vi-VN')}
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text3)', marginTop: 4 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ══ TAB: REGISTER ══ */}
      {tab === 'register' && (
        <div className="card register-card" style={{ padding: '30px 26px', position: 'relative', overflow: 'visible' }}>
          <h2 style={{ fontSize: 18, fontWeight: 900, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, background: 'rgba(220,38,38,0.1)', color: 'var(--primary)', borderRadius: 10 }}><Plus size={18} /></span>
            Đăng ký bảo hành mới
          </h2>

          <div className="modern-form-group">
            <label className="modern-label">Chọn đơn hàng đã giao *</label>
            <CustomSelect 
              value={regForm.order_id} 
              onChange={v => setRegForm(p => ({ ...p, order_id: v, product_id: '' }))}
              placeholder="— Bấm để chọn đơn hàng —"
              options={myOrders.map(o => ({ 
                value: String(o.id), 
                label: `Đơn #${o.id} — ${new Date(o.created_at).toLocaleDateString('vi-VN')} — ${formatPrice(o.total_price)}` 
              }))} 
            />
            {myOrders.length === 0 && <p style={{ fontSize: 12, color: 'var(--primary)', marginTop: 8, fontWeight: 600 }}>Bạn chưa có đơn hàng nào đã hoàn thành để bảo hành.</p>}
          </div>

          {orderItems.length > 0 && (
            <div className="modern-form-group">
              <label className="modern-label">Sản phẩm cần bảo hành *</label>
              <CustomSelect 
                value={regForm.product_id} 
                onChange={v => setRegForm(p => ({ ...p, product_id: v }))}
                placeholder="— Bấm để chọn sản phẩm —"
                options={orderItems.map((item: any) => ({ 
                  value: String(item.product_id), 
                  label: item.name || item.product_name 
                }))} 
              />
            </div>
          )}

          <div className="modern-form-group">
            <label className="modern-label">Số serial / IMEI (tùy chọn)</label>
            <input className="modern-input" placeholder="Nhập số Serial/IMEI trên thân máy hoặc hộp..." value={regForm.serial_number}
              onChange={e => setRegForm(p => ({ ...p, serial_number: e.target.value }))} />
          </div>

          <div className="warranty-date-grid">
            <div className="modern-form-group">
              <label className="modern-label">Ngày mua *</label>
              <CustomDatePicker 
                value={regForm.purchase_date}
                onChange={v => setRegForm(p => ({ ...p, purchase_date: v }))} 
              />
            </div>
            <div className="modern-form-group">
              <label className="modern-label">Thời hạn bảo hành *</label>
              <CustomSelect 
                value={regForm.warranty_months} 
                onChange={v => setRegForm(p => ({ ...p, warranty_months: v }))}
                placeholder="Chọn thời hạn"
                options={[
                  { value: "6", label: "6 tháng chính hãng" },
                  { value: "12", label: "12 tháng chính hãng" },
                  { value: "24", label: "24 tháng chính hãng" },
                  { value: "36", label: "36 tháng chính hãng" },
                ]} 
              />
            </div>
          </div>

          <button onClick={handleRegister} disabled={regLoading} className="btn-primary"
            style={{ width: '100%', padding: '16px', borderRadius: 14, fontSize: 16, fontWeight: 800, marginTop: 12, opacity: regLoading ? .7 : 1, transition: 'all 0.2s', boxShadow: '0 8px 20px rgba(220,38,38,0.2)' }}>
            {regLoading ? 'Đang gửi thông tin...' : 'Xác nhận Đăng ký'}
          </button>
        </div>
      )}

      {/* ══ TAB: DETAIL ══ */}
      {tab === 'detail' && selected && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Info card */}
          <div className="card" style={{ padding: '20px 18px' }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 18 }}>
              <img src={selected.product_image || '/placeholder.jpg'} alt={selected.product_name}
                style={{ width: 72, height: 72, borderRadius: 12, objectFit: 'cover', background: 'var(--card2)' }} />
              <div>
                <div style={{ fontWeight: 900, fontSize: 16 }}>{selected.product_name}</div>
                <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 8 }}>{selected.brand_name}</div>
                <StatusBadge status={selected.status} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Số Serial', value: selected.serial_number || '—' },
                { label: 'Ngày mua', value: new Date(selected.purchase_date).toLocaleDateString('vi-VN') },
                { label: 'Bảo hành', value: `${selected.warranty_months} tháng` },
                { label: 'Hết hạn', value: new Date(selected.warranty_end_date).toLocaleDateString('vi-VN') },
              ].map(info => (
                <div key={info.label} style={{ background: 'var(--card2)', borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>{info.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{info.value}</div>
                </div>
              ))}
            </div>

            {selected.status !== 'expired' && (
              <button onClick={() => setShowRequestForm(true)} className="btn-primary"
                style={{ width: '100%', marginTop: 16, padding: 12, borderRadius: 12, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Wrench size={16} /> Gửi yêu cầu bảo hành / sửa chữa
              </button>
            )}
          </div>

          {/* Request history */}
          {selected.requests && selected.requests.length > 0 && (
            <div className="card" style={{ padding: '18px 18px' }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, margin: '0 0 14px' }}>Lịch sử yêu cầu</h3>
              {selected.requests.map(r => (
                <div key={r.id} style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 12, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <StatusBadge status={r.status} />
                    <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                      {new Date(r.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, margin: '0 0 4px', color: 'var(--text)' }}>{r.issue_description}</p>
                  {r.admin_note && (
                    <div style={{ background: 'var(--card2)', borderRadius: 8, padding: '8px 10px', fontSize: 12, color: 'var(--text2)', marginTop: 6 }}>
                      <strong>Phản hồi:</strong> {r.admin_note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══ Request modal ══ */}
      {showRequestForm && selected && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)',
          zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 480, padding: '24px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Gửi yêu cầu bảo hành</h3>
              <button onClick={() => setShowRequestForm(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelSt}>Mô tả vấn đề *</label>
              <textarea className="input-field" rows={4} placeholder="Mô tả chi tiết lỗi/hư hỏng bạn gặp phải..."
                value={reqForm.issue_description}
                onChange={e => setReqForm(p => ({ ...p, issue_description: e.target.value }))}
                style={{ resize: 'vertical' }} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={labelSt}>
                <Camera size={12} style={{ verticalAlign: -1, marginRight: 4 }} /> Ảnh/Video đính kèm lỗi (tùy chọn)
              </label>
              
              {/* Nút Upload */}
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                border: '2px dashed var(--border)', borderRadius: 12, padding: 24,
                cursor: 'pointer', background: 'var(--card2)', transition: 'border 0.2s',
              }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                 onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <Upload size={24} style={{ color: 'var(--text3)', marginBottom: 8 }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)' }}>Nhấn để tải ảnh lên</span>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>Hỗ trợ JPG, PNG (tối đa 5MB)</span>
                <input type="file" accept="image/*" multiple style={{ display: 'none' }}
                  onChange={e => {
                    if (!e.target.files) return;
                    Array.from(e.target.files).forEach(file => {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        if (ev.target?.result) {
                          setReqForm(p => ({ ...p, photos: [...p.photos, ev.target!.result as string] }));
                        }
                      };
                      reader.readAsDataURL(file);
                    });
                  }} />
              </label>

              {/* Grid hiển thị ảnh đã upload */}
              {reqForm.photos.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                  {reqForm.photos.map((ph, i) => (
                    <div key={i} style={{ position: 'relative', width: 70, height: 70, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <img src={ph} alt={`Lỗi ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button onClick={() => setReqForm(p => ({ ...p, photos: p.photos.filter((_, idx) => idx !== i) }))}
                        style={{
                          position: 'absolute', top: 2, right: 2, width: 20, height: 20, borderRadius: '50%',
                          background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button onClick={handleSubmitRequest} disabled={reqLoading} className="btn-primary"
              style={{ width: '100%', padding: 13, borderRadius: 12, fontSize: 14, opacity: reqLoading ? .7 : 1 }}>
              {reqLoading ? 'Đang gửi...' : '📨 Gửi yêu cầu'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const labelSt: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'block', color: 'var(--text)',
};
