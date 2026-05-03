import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, Plus, ChevronRight, Clock, CheckCircle, AlertCircle, XCircle, Package, Wrench, X, Upload, Calendar, Camera } from 'lucide-react';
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
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 14,
          background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          display: 'grid', placeItems: 'center', color: '#fff',
        }}>
          <ShieldCheck size={22} />
        </div>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, margin: 0 }}>Bảo hành sản phẩm</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', margin: 0 }}>Quản lý và theo dõi bảo hành của bạn</p>
        </div>
        {tab !== 'register' && (
          <button onClick={() => setTab('register')} className="btn-primary"
            style={{ marginLeft: 'auto', padding: '8px 16px', borderRadius: 10, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={15} /> Đăng ký bảo hành
          </button>
        )}
        {tab !== 'list' && (
          <button onClick={() => { setTab('list'); setSelected(null); setShowRequestForm(false); }}
            style={{ marginLeft: 'auto', background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
            ← Quay lại
          </button>
        )}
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
        <div className="card" style={{ padding: '24px 20px' }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 20, margin: '0 0 20px' }}>Đăng ký bảo hành</h2>

          <div style={{ marginBottom: 16 }}>
            <label style={labelSt}>Chọn đơn hàng đã giao</label>
            <select className="input-field" value={regForm.order_id} onChange={e => setRegForm(p => ({ ...p, order_id: e.target.value, product_id: '' }))}>
              <option value="">— Chọn đơn hàng —</option>
              {myOrders.map(o => (
                <option key={o.id} value={o.id}>
                  Đơn #{o.id} — {new Date(o.created_at).toLocaleDateString('vi-VN')} — {formatPrice(o.total_price)}
                </option>
              ))}
            </select>
            {myOrders.length === 0 && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>Chỉ hiện đơn hàng đã giao thành công</p>}
          </div>

          {orderItems.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <label style={labelSt}>Chọn sản phẩm cần bảo hành *</label>
              <select className="input-field" value={regForm.product_id} onChange={e => setRegForm(p => ({ ...p, product_id: e.target.value }))}>
                <option value="">— Chọn sản phẩm —</option>
                {orderItems.map((item: any) => (
                  <option key={item.product_id} value={item.product_id}>{item.name || item.product_name}</option>
                ))}
              </select>
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={labelSt}>Số serial (IMEI / S/N) — nếu có</label>
            <input className="input-field" placeholder="VD: 354812091234567" value={regForm.serial_number}
              onChange={e => setRegForm(p => ({ ...p, serial_number: e.target.value }))} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label style={labelSt}>Ngày mua *</label>
              <input type="date" className="input-field" value={regForm.purchase_date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={e => setRegForm(p => ({ ...p, purchase_date: e.target.value }))} />
            </div>
            <div>
              <label style={labelSt}>Thời hạn bảo hành</label>
              <select className="input-field" value={regForm.warranty_months} onChange={e => setRegForm(p => ({ ...p, warranty_months: e.target.value }))}>
                <option value="6">6 tháng</option>
                <option value="12">12 tháng</option>
                <option value="24">24 tháng</option>
                <option value="36">36 tháng</option>
              </select>
            </div>
          </div>

          <button onClick={handleRegister} disabled={regLoading} className="btn-primary"
            style={{ width: '100%', padding: 14, borderRadius: 12, fontSize: 15, opacity: regLoading ? .7 : 1 }}>
            {regLoading ? 'Đang xử lý...' : '✅ Đăng ký bảo hành'}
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
