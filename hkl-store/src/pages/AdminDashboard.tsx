import { useState, useEffect, useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  Edit3, Trash2, Save, X, ShoppingBag, Search,
  Star, Eye, EyeOff, RefreshCw, Users, Plus, ToggleLeft, ToggleRight, PlusCircle, ChevronDown
} from 'lucide-react';
import { useApp } from '../App';
import { formatPrice, getStatusLabel } from '../types';
import AdminRoute from '../components/AdminRoute';
import { adminApi, reviewApi, flashSaleApi, accessoryApi, warrantyApi } from '../components/api';
import ProductEditModal from '../components/ProductEditModal';

/* ── Mini SVG bar chart ── */
function MiniBar({ data, labels, color = 'var(--primary)', h = 160 }: { data: number[]; labels: string[]; color?: string; h?: number }) {
  const max = Math.max(...data, 1);
  const W = 560, PL = 52, PB = 30, PT = 10, PR = 6;
  const bw = (W - PL - PR) / data.length;
  const bp = bw * 0.2;
  const yOf = (v: number) => PT + (1 - v / max) * (h - PT - PB);
  const fmt = (v: number) => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : `${v}`;
  return (
    <svg viewBox={`0 0 ${W} ${h}`} style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      {[0, 0.5, 1].map((t, i) => {
        const y = yOf(t * max);
        return (
          <g key={i}>
            <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="var(--border)" strokeWidth={t === 0 ? 1.5 : 1} strokeDasharray={t === 0 ? '' : '4 3'} />
            <text x={PL - 5} y={y + 4} textAnchor="end" fontSize={9} fill="var(--text3)">{fmt(t * max)}</text>
          </g>
        );
      })}
      {data.map((v, i) => {
        const bH = (v / max) * (h - PT - PB);
        const x = PL + i * bw + bp / 2;
        const y = yOf(v);
        return (
          <g key={i}>
            <rect x={x} y={PT} width={bw - bp} height={h - PT - PB} fill="var(--card2)" rx={4} />
            {bH > 0 && <rect x={x} y={y} width={bw - bp} height={bH} fill={color} rx={4} opacity={0.85} />}
            {bH > 16 && <text x={x + (bw - bp) / 2} y={y - 3} textAnchor="middle" fontSize={8} fontWeight="700" fill={color}>{fmt(v)}</text>}
            <text x={x + (bw - bp) / 2} y={h - 8} textAnchor="middle" fontSize={8} fill="var(--text3)">{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = getStatusLabel(status as any);
  return <span style={{ padding: '3px 10px', borderRadius: 8, background: `${s.color}14`, color: s.color, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{s.text}</span>;
}

/* ══════════════════════════════════════════════════════
   Tab 1: Tổng quan — fetch stats từ API
══════════════════════════════════════════════════════ */
function TabOverview() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const MONTHS = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];

  useEffect(() => {
    adminApi.getStats().then(({ data }) => {
      if (data) setStats(data);
      setLoading(false);
    });
  }, []);

  const monthlyRevenue = useMemo(() => {
    const arr = Array(12).fill(0);
    if (stats?.monthly_revenue) {
      stats.monthly_revenue.forEach((r: any) => {
        if (r.month >= 1 && r.month <= 12) {
          arr[r.month - 1] += Number(r.revenue) || 0;
        }
      });
    }
    return arr;
  }, [stats]);

  const statCards = [
    { label: 'Tổng sản phẩm',  value: stats?.total_products ?? '…', color: 'var(--blue)',    bg: '#3b82f618' },
    { label: 'Tổng đơn hàng',  value: stats?.total_orders ?? '…',   color: 'var(--green)',   bg: '#22c55e18' },
    { label: 'Doanh thu',       value: stats ? formatPrice(Number(stats.total_revenue)) : '…', color: 'var(--gold)', bg: '#f59e0b18' },
    { label: 'Chờ xác nhận',   value: stats?.pending_orders ?? '…', color: 'var(--primary)', bg: 'var(--primary-bg)' },
    { label: 'Tổng người dùng', value: stats?.total_users ?? '…',   color: '#8b5cf6',        bg: '#8b5cf618' },
    { label: 'Đơn hôm nay',     value: stats?.orders_today ?? '…',  color: '#06b6d4',        bg: '#06b6d418' },
  ];

  const statusBreakdown = [
    { key: 'delivered',  label: 'Đã giao',      color: 'var(--green)' },
    { key: 'pending',    label: 'Chờ xác nhận', color: 'var(--gold)' },
    { key: 'confirmed',  label: 'Đã xác nhận',  color: 'var(--blue)' },
    { key: 'shipping',   label: 'Đang giao',    color: '#8b5cf6' },
    { key: 'cancelled',  label: 'Đã hủy',       color: 'var(--primary)' },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, marginBottom: 22 }}>
        {statCards.map((s, i) => (
          <div key={i} className="card" style={{ padding: '16px 18px' }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: s.color }}>
              {loading ? <span style={{ opacity: 0.3 }}>…</span> : s.value}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 16 }}>
        <div className="card" style={{ padding: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Doanh thu theo tháng</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 16 }}>
            {stats ? '✓ Từ Database' : 'Đang tải...'}
          </div>
          <MiniBar data={monthlyRevenue} labels={MONTHS} color="var(--primary)" />
        </div>

        <div className="card" style={{ padding: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Trạng thái đơn hàng</div>
          {statusBreakdown.map(({ key, label, color }) => {
            const count = stats?.[`${key}_count`] || 0;
            const total = stats?.total_orders || 1;
            const pct = Math.round(count / total * 100);
            return (
              <div key={key} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 12 }}>
                  <span style={{ color: 'var(--text2)', fontWeight: 500 }}>{label}</span>
                  <span style={{ fontWeight: 700, color }}>{count} ({pct}%)</span>
                </div>
                <div style={{ height: 6, background: 'var(--card2)', borderRadius: 3 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.8s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab 2: Sản phẩm — fetch từ adminApi.getProducts()
══════════════════════════════════════════════════════ */
function TabProducts() {
  const { notify } = useApp();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalId, setEditModalId] = useState<number | null>(null);
  const [createModal, setCreateModal] = useState(false); // ← Thêm mới
  const [searchQuery, setSearchQuery] = useState('');
  const [toggling, setToggling] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await adminApi.getProducts();
    if (data?.data) setProducts(data.data);
    else if (Array.isArray(data)) setProducts(data);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  // ✅ toggleActive: gọi PUT /admin/products/:id/toggle qua adminApi
  const toggleActive = async (id: number) => {
    setToggling(id);
    const { data, error } = await adminApi.toggleProduct(id);
    setToggling(null);
    if (error) { notify(error, 'error'); return; }
    const newActive = (data as any)?.is_active;
    setProducts(prev => prev.map(p => p.id === id ? { ...p, is_active: newActive } : p));
    notify(newActive ? '✅ Sản phẩm đã hiện trên cửa hàng' : '⚠ Sản phẩm đã bị ẩn', newActive ? 'success' : 'warning');
  };

  // ✅ deleteProduct: smart delete — xóa thật nếu chưa có đơn hàng, ẩn nếu đã có
  const deleteProduct = async (id: number, name: string) => {
    if (!confirm(`Xác nhận XÓA sản phẩm:\n"${name}"\n\nNếu sản phẩm chưa có trong đơn hàng nào → xóa vĩnh viễn.\nNếu đã có trong đơn hàng → sản phẩm sẽ được ẩn để bảo toàn lịch sử.`)) return;
    setDeleting(id);
    const { data, error } = await adminApi.deleteProduct(id);
    setDeleting(null);
    if (error) { notify(error, 'error'); return; }
    const result = data as any;
    if (result?.deleted) {
      // Xóa thật → xóa khỏi list
      setProducts(prev => prev.filter(p => p.id !== id));
      notify('🗑 Đã xóa sản phẩm vĩnh viễn!', 'warning');
    } else {
      // Soft delete → cập nhật is_active = 0, vẫn giữ trong list (ẩn)
      setProducts(prev => prev.map(p => p.id === id ? { ...p, is_active: 0 } : p));
      notify('⚠ Sản phẩm đã được ẩn (có trong lịch sử đơn hàng)', 'warning');
    }
  };

  const filtered = searchQuery
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : products;

  return (
    <>
      {/* Modal SỬA sản phẩm */}
      {editModalId !== null && (
        <ProductEditModal
          productId={editModalId}
          onClose={() => setEditModalId(null)}
          onSaved={(updated) => {
            setProducts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
            setEditModalId(null);
          }}
        />
      )}
      {/* Modal THÊM MỚI sản phẩm */}
      {createModal && (
        <ProductEditModal
          productId={null}
          onClose={() => setCreateModal(false)}
          onSaved={() => {
            // Reload list và clear search để sản phẩm mới hiện ra
            setSearchQuery('');
            fetchProducts();
            setCreateModal(false);
          }}
        />
      )}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
            Quản lý sản phẩm <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>({filtered.length} / {products.length})</span>
          </h3>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', borderRadius: 10, padding: '0 12px', border: '1px solid var(--border)' }}>
              <Search size={14} color="var(--text3)" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Tìm sản phẩm..." style={{ border: 'none', outline: 'none', background: 'transparent', padding: '8px 0', fontSize: 13, color: 'var(--text)', width: 180 }} />
            </div>
            <button onClick={fetchProducts} disabled={loading} style={{ padding: '6px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Tải lại DB
            </button>
            <button onClick={() => setCreateModal(true)} style={{
              padding: '7px 16px', borderRadius: 10, border: 'none',
              background: '#22c55e', color: '#fff', cursor: 'pointer',
              fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5,
              boxShadow: '0 2px 8px rgba(34,197,94,0.35)',
            }}>
              <Plus size={13} /> Thêm sản phẩm
            </button>
          </div>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <div style={{ color: 'var(--text3)' }}>Đang tải sản phẩm từ Database...</div>
          </div>
        ) : (
          <div className="admin-table-wrap" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 560 }}>
              <thead>
                <tr style={{ background: 'var(--card2)' }}>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }} className="admin-col-hide-sm">ID</th>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Sản phẩm</th>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Giá bán</th>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }} className="admin-col-hide-sm">Giá KM</th>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }} className="admin-col-hide-sm">Tồn kho</th>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Hiển thị</th>
                  <th style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => {
                  const isBusy = toggling === p.id || deleting === p.id;
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', opacity: isBusy ? 0.4 : 1, transition: 'opacity .2s', background: !p.is_active ? 'rgba(239,68,68,0.03)' : undefined }}>
                      <td style={{ padding: '10px 14px', color: 'var(--text3)', fontSize: 12 }} className="admin-col-hide-sm">{p.id}</td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={p.image} alt="" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 6, background: 'var(--card2)', flexShrink: 0, opacity: p.is_active ? 1 : 0.35 }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          <div>
                            <div style={{ fontWeight: 600, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: p.is_active ? 'var(--text)' : 'var(--text3)', fontSize: 13 }}>{p.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }} className="admin-col-hide-sm">{p.brand_name || ''}{p.category_name ? ` · ${p.category_name}` : ''}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{ color: 'var(--primary)', fontWeight: 700, whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</span>
                      </td>
                      <td style={{ padding: '10px 14px' }} className="admin-col-hide-sm">
                        <span style={{ color: 'var(--text3)', fontSize: 12 }}>{p.sale_price ? formatPrice(p.sale_price) : '—'}</span>
                      </td>
                      <td style={{ padding: '10px 14px' }} className="admin-col-hide-sm">
                        <span style={{ padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: p.stock > 20 ? '#22c55e14' : p.stock > 0 ? '#f59e0b14' : 'var(--primary-bg)', color: p.stock > 20 ? 'var(--green)' : p.stock > 0 ? 'var(--gold)' : 'var(--primary)' }}>{p.stock ?? 0}</span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: p.is_active ? '#22c55e14' : 'var(--card2)', color: p.is_active ? 'var(--green)' : 'var(--text3)', whiteSpace: 'nowrap' }}>
                          {p.is_active ? '● Hiện' : '○ Ẩn'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button onClick={() => setEditModalId(p.id)} disabled={isBusy} title="Sửa chi tiết đầy đủ" style={{ background: '#3b82f610', border: '1px solid #3b82f620', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600, color: 'var(--blue)' }}>
                            <Edit3 size={12} /> Sửa
                          </button>
                          <button onClick={() => toggleActive(p.id)} disabled={isBusy} title={p.is_active ? 'Ẩn sản phẩm' : 'Hiện sản phẩm'} style={{ background: p.is_active ? '#f59e0b10' : '#22c55e10', border: `1px solid ${p.is_active ? '#f59e0b30' : '#22c55e30'}`, borderRadius: 8, padding: '5px 9px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            {toggling === p.id ? <div style={{ width: 13, height: 13, border: '2px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} /> : p.is_active ? <EyeOff size={13} color="var(--gold)" /> : <Eye size={13} color="var(--green)" />}
                          </button>
                          <button onClick={() => deleteProduct(p.id, p.name)} disabled={isBusy} title="Xóa sản phẩm" style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 8, padding: '5px 9px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            {deleting === p.id ? <div style={{ width: 13, height: 13, border: '2px solid #ef4444', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} /> : <Trash2 size={13} color="var(--primary)" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </>
  );
}


/* ══════════════════════════════════════════════════════
   Tab 3: Đơn hàng — fetch từ adminApi.getOrders()
══════════════════════════════════════════════════════ */
function TabOrders() {
  const { notify } = useApp();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState<string | null>(null);
  const [expandId, setExpandId] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<Record<string, any>>({});
  const [loadingDetail, setLoadingDetail] = useState<string | null>(null);
  const [proofModal, setProofModal] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await adminApi.getOrders();
    setLoading(false);
    if (!error && Array.isArray(data)) {
      setOrders(data.map((o: any) => ({
        id: String(o.id),
        date: new Date(o.created_at).toLocaleDateString('vi-VN'),
        total: Number(o.total_price),
        status: o.status,
        payment: o.payment_method || 'cod',
        payment_status: o.payment_status,
        payment_proof: o.payment_proof || null,
        paid_at: o.paid_at || null,
        address: o.shipping_address,
        customer: o.customer_name || 'Khách',
        email: o.customer_email,
        phone: o.customer_phone,
        items_count: o.items_count,
        first_item_image: o.first_item_image,
        first_item_name: o.first_item_name,
        note: o.note,
        user_id: o.user_id,
      })));
    }
  };

  const fetchOrderDetail = async (id: string) => {
    if (orderDetails[id]) return;
    setLoadingDetail(id);
    const { data } = await adminApi.getOrderDetail(id);
    setLoadingDetail(null);
    if (data) setOrderDetails(prev => ({ ...prev, [id]: data }));
  };

  useEffect(() => { fetchOrders(); }, []);

  // Auto-refresh mỗi 30s để bắt ảnh minh chứng mới
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders();
      setOrderDetails({});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const statusOpts = [
    { value: 'all', label: 'Tất cả' },
    { value: 'pending',    label: 'Chờ xác nhận' },
    { value: 'processing', label: 'Đã thanh toán' },
    { value: 'confirmed',  label: 'Đã xác nhận' },
    { value: 'shipping',   label: 'Đang giao' },
    { value: 'delivered',  label: 'Đã giao' },
    { value: 'cancelled',  label: 'Đã hủy' },
  ];
  const nextStatus: Record<string, string> = { pending: 'confirmed', processing: 'shipping', confirmed: 'shipping', shipping: 'delivered' };
  const nextLabel:  Record<string, string> = { pending: '✓ Xác nhận', processing: '🚚 Giao hàng', confirmed: '🚚 Giao hàng', shipping: '✅ Đã nhận' };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const handleStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    const { error } = await adminApi.updateOrderStatus(id, newStatus);
    if (error) { notify(error, 'error'); setUpdating(null); return; }
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    setUpdating(null);
    notify(`✅ Đơn #${id} → ${newStatus}${newStatus === 'cancelled' ? ' (Tồn kho đã hoàn trả)' : ''}`);
  };

  const isTransferPayment = (method: string) =>
    ['transfer', 'qr', 'bank', 'momo', 'zalopay'].includes((method || '').toLowerCase());

  const paymentLabel: Record<string, string> = {
    cod: '💵 COD', transfer: '🏦 Chuyển khoản', card: '💳 Thẻ', installment: '📅 Trả góp',
  };

  const paymentProofCount = orders.filter(o => o.payment_proof).length;
  const pendingProofCount = orders.filter(o => o.payment_proof && o.status === 'pending').length;

  return (
    <div>
      {/* Proof Image Modal */}
      {proofModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,.88)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={() => setProofModal(null)}>
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
            <img src={proofModal} alt="Ảnh minh chứng" style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: 16, objectFit: 'contain', boxShadow: '0 20px 60px rgba(0,0,0,.6)' }} />
            <button onClick={() => setProofModal(null)} style={{
              position: 'absolute', top: -14, right: -14,
              width: 36, height: 36, borderRadius: '50%', border: 'none',
              background: 'var(--primary)', color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900,
            }}>×</button>
          </div>
        </div>
      )}

      {/* Alert: đơn chờ xác nhận có ảnh minh chứng */}
      {pendingProofCount > 0 && (
        <div style={{ background: 'linear-gradient(135deg,rgba(37,99,235,.12),rgba(99,102,241,.08))', border: '1.5px solid rgba(37,99,235,.3)', borderRadius: 14, padding: '12px 16px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 22 }}>🔔</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: '#2563eb' }}>Có {pendingProofCount} đơn chờ xác nhận đã gửi ảnh minh chứng!</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Kiểm tra ảnh minh chứng thanh toán và xác nhận đơn hàng.</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        {statusOpts.map(o => (
          <button key={o.value} onClick={() => setFilter(o.value)} style={{
            padding: '6px 14px', borderRadius: 20, cursor: 'pointer', fontSize: 12, fontWeight: 600,
            background: filter === o.value ? 'var(--primary)' : 'var(--card)',
            color: filter === o.value ? '#fff' : 'var(--text2)',
            border: `1px solid ${filter === o.value ? 'var(--primary)' : 'var(--border)'}`,
          }}>{o.label}</button>
        ))}
        <button onClick={() => { fetchOrders(); setOrderDetails({}); }} disabled={loading} style={{ marginLeft: 'auto', padding: '6px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text2)' }}>
          <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Tải lại
        </button>
        <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>✓ Từ Database ({orders.length})</span>
        {paymentProofCount > 0 && (
          <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 700, background: 'rgba(37,99,235,.08)', padding: '3px 8px', borderRadius: 6 }}>
            🖼 {paymentProofCount} ảnh minh chứng
          </span>
        )}
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--text3)' }}>Đang tải đơn hàng...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <ShoppingBag size={40} color="var(--text3)" style={{ marginBottom: 12 }} />
          <div style={{ color: 'var(--text2)' }}>Không có đơn hàng nào</div>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--card2)' }}>
                  <th style={{ padding: '12px 6px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Mã đơn</th>
                  <th style={{ padding: '12px 6px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Ngày</th>
                  <th style={{ padding: '12px 6px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Sản phẩm</th>
                  <th style={{ padding: '12px 6px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Khách hàng</th>
                  <th style={{ padding: '12px 6px', textAlign: 'right', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Tổng tiền</th>
                  <th style={{ padding: '12px 6px', textAlign: 'center', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Thanh toán</th>
                  <th style={{ padding: '12px 6px', textAlign: 'center', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Trạng thái</th>
                  <th style={{ padding: '12px 6px', textAlign: 'center', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o, i) => {
                  const isExpanded = expandId === o.id;
                  const detail = orderDetails[o.id];
                  const hasProof = !!o.payment_proof;
                  const isTransfer = isTransferPayment(o.payment);
                  const proofPendingHighlight = hasProof && o.status === 'pending';
                  return (
                    <>
                      <tr key={o.id} style={{
                        borderBottom: isExpanded ? 'none' : '1px solid var(--border)',
                        opacity: updating === o.id ? 0.5 : 1, transition: 'opacity .2s,background .2s',
                        animation: `slideUp 0.3s ease ${i * 0.03}s both`, cursor: 'pointer',
                        background: proofPendingHighlight ? 'rgba(37,99,235,.04)' : undefined,
                      }} onClick={() => { if (isExpanded) setExpandId(null); else { setExpandId(o.id); fetchOrderDetail(o.id); } }}>
                        {/* Mã đơn */}
                        <td style={{ padding: '16px 6px', verticalAlign: 'top' }}>
                          <div style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: 'var(--blue)' }}>#{o.id}</div>
                          {hasProof && <div style={{ marginTop: 6 }}><span style={{ fontSize: 9, fontWeight: 700, color: '#2563eb', background: 'rgba(37,99,235,.1)', border: '1px solid rgba(37,99,235,.25)', borderRadius: 4, padding: '2px 4px', whiteSpace: 'nowrap' }}>📎 MC</span></div>}
                        </td>
                        {/* Ngày */}
                        <td style={{ padding: '16px 6px', color: 'var(--text2)', whiteSpace: 'nowrap', fontSize: 11, verticalAlign: 'top' }}>{o.date}</td>
                        {/* Sản phẩm */}
                        <td style={{ padding: '16px 6px', verticalAlign: 'top' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                            {o.first_item_image && (
                              <img src={o.first_item_image} alt="" style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 8, background: 'var(--card2)', border: '1px solid var(--border)', flexShrink: 0 }}
                                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            )}
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 700, maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.first_item_name || '—'}</div>
                              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>{o.items_count} SP</div>
                            </div>
                          </div>
                        </td>
                        {/* Khách hàng */}
                        <td style={{ padding: '16px 6px', verticalAlign: 'top' }}>
                          <div style={{ fontWeight: 700, fontSize: 11 }}>{o.customer}</div>
                          {o.phone && <div style={{ fontSize: 10, color: 'var(--blue)', marginTop: 4 }}>📱 {o.phone}</div>}
                          {o.email && <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis' }}>✉ {o.email}</div>}
                        </td>
                        {/* Tổng tiền */}
                        <td style={{ padding: '16px 6px', fontWeight: 900, color: 'var(--primary)', whiteSpace: 'nowrap', fontSize: 13, textAlign: 'right', verticalAlign: 'top' }}>{formatPrice(o.total)}</td>
                        {/* Thanh toán */}
                        <td style={{ padding: '16px 6px', fontSize: 11, textAlign: 'center', verticalAlign: 'top' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text2)' }}>{paymentLabel[o.payment] || o.payment}</div>
                          {hasProof ? (
                            <div style={{ fontSize: 9, marginTop: 4, color: '#16a34a', fontWeight: 700, display: 'inline-block', background: '#16a34a15', padding: '2px 4px', borderRadius: 6 }}>✅ Đã gửi MC</div>
                          ) : o.payment_status === 'paid' ? (
                            <div style={{ fontSize: 9, marginTop: 4, color: '#16a34a', fontWeight: 700, display: 'inline-block', background: '#16a34a15', padding: '2px 4px', borderRadius: 6 }}>✅ Đã TT</div>
                          ) : isTransfer ? (
                            <div style={{ fontSize: 9, marginTop: 4, color: '#f59e0b', fontWeight: 600, display: 'inline-block', background: '#f59e0b15', padding: '2px 4px', borderRadius: 6 }}>⏳ Chờ MC</div>
                          ) : null}
                        </td>
                        {/* Trạng thái */}
                        <td style={{ padding: '16px 6px', textAlign: 'center', verticalAlign: 'top' }}><div style={{ display: 'inline-block' }}><StatusBadge status={o.status} /></div></td>
                        {/* Hành động */}
                        <td style={{ padding: '16px 6px', verticalAlign: 'top' }} onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 76, margin: '0 auto' }}>
                            {nextStatus[o.status] && (
                              <button onClick={() => handleStatus(o.id, nextStatus[o.status])} disabled={updating === o.id}
                                style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--green)', background: '#22c55e12', color: 'var(--green)', fontSize: 10, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', textAlign: 'center' }}>
                                {nextLabel[o.status]}
                              </button>
                            )}
                            {o.status !== 'cancelled' && o.status !== 'delivered' && (
                              <button onClick={() => handleStatus(o.id, 'cancelled')} disabled={updating === o.id}
                                style={{ padding: '5px 8px', borderRadius: 8, border: '1px solid var(--primary-border)', background: 'var(--primary-bg)', color: 'var(--primary)', fontSize: 10, fontWeight: 700, cursor: 'pointer', textAlign: 'center' }}>
                                Hủy đơn
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Detail Row */}
                      {isExpanded && (
                        <tr key={`${o.id}-det`} style={{ background: 'var(--card2)', borderBottom: '2px solid var(--border)' }}>
                          <td colSpan={8} style={{ padding: 0 }}>
                            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                              {/* Customer + Payment info */}
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
                                <div style={{ background: 'var(--card)', borderRadius: 12, padding: '12px 14px', border: '1px solid var(--border)' }}>
                                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>👤 Khách hàng</div>
                                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{o.customer}</div>
                                  {o.phone && <div style={{ fontSize: 12, color: 'var(--blue)', marginBottom: 3 }}>📱 {o.phone}</div>}
                                  {o.email && <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 3, wordBreak: 'break-all' }}>✉️ {o.email}</div>}
                                  {o.address && <div style={{ fontSize: 12, color: 'var(--text2)' }}>📍 {o.address}</div>}
                                </div>
                                <div style={{ background: 'var(--card)', borderRadius: 12, padding: '12px 14px', border: '1px solid var(--border)' }}>
                                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>💳 Thanh toán</div>
                                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{paymentLabel[o.payment] || o.payment}</div>
                                  <div style={{ fontSize: 12, marginBottom: 3 }}>Tổng: <b style={{ color: 'var(--primary)' }}>{formatPrice(o.total)}</b></div>
                                  {o.payment_status && <div style={{ fontSize: 11, color: o.payment_status === 'paid' ? 'var(--green)' : 'var(--text3)' }}>Trạng thái: {o.payment_status === 'paid' ? '✅ Đã thanh toán' : o.payment_status}</div>}
                                  {o.paid_at && <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 3 }}>✅ {new Date(o.paid_at).toLocaleString('vi-VN')}</div>}
                                  {o.note && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 6, background: 'var(--card2)', borderRadius: 8, padding: '6px 10px' }}>📝 {o.note}</div>}
                                </div>
                              </div>

                              {/* Payment Proof Section */}
                              {isTransfer && (
                                <div style={{ background: (hasProof || o.payment_status === 'paid') ? 'rgba(22,163,74,.06)' : 'rgba(245,158,11,.06)', borderRadius: 12, padding: '14px 16px', border: `1.5px solid ${(hasProof || o.payment_status === 'paid') ? 'rgba(22,163,74,.25)' : 'rgba(245,158,11,.25)'}` }}>
                                  {o.payment_status === 'paid' && !hasProof ? (
                                    /* SePay đã xác nhận thanh toán — không cần ảnh minh chứng */
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                      <div style={{ width: 60, height: 60, borderRadius: 10, background: 'rgba(22,163,74,.1)', border: '2px solid rgba(22,163,74,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>✅</div>
                                      <div>
                                        <div style={{ fontSize: 13, fontWeight: 700, color: '#16a34a', marginBottom: 4 }}>Đã thanh toán thành công qua SePay</div>
                                        <div style={{ fontSize: 12, color: 'var(--text2)' }}>Hệ thống tự động xác nhận nhận tiền chuyển khoản. Không cần ảnh minh chứng.</div>
                                        {o.paid_at && <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 4 }}>🕒 {new Date(o.paid_at).toLocaleString('vi-VN')}</div>}
                                      </div>
                                    </div>
                                  ) : (
                                    /* Logic cũ: hiện ảnh minh chứng hoặc chờ gửi */
                                    <>
                                      <div style={{ fontSize: 10, fontWeight: 800, color: hasProof ? '#16a34a' : '#d97706', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
                                        🖼 Ảnh minh chứng thanh toán — {hasProof ? 'ĐÃ CÓ ✅' : 'CHƯ̆A CÓ ⏳'}
                                      </div>
                                      {hasProof ? (
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                                          <div style={{ position: 'relative', flexShrink: 0 }}>
                                            <img src={o.payment_proof} alt="Minh chứng"
                                              style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: 12, border: '2px solid rgba(22,163,74,.4)', cursor: 'zoom-in', boxShadow: '0 4px 16px rgba(0,0,0,.15)' }}
                                              onClick={e => { e.stopPropagation(); setProofModal(o.payment_proof); }}
                                              onError={e => { (e.target as HTMLImageElement).alt = 'Không tải được ảnh'; }} />
                                            <div style={{ position: 'absolute', bottom: 6, right: 6, background: 'rgba(0,0,0,.7)', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: 4, padding: '2px 6px' }}>🔍 Xem lớn</div>
                                          </div>
                                          <div style={{ flex: 1, minWidth: 160 }}>
                                            <div style={{ fontSize: 13, fontWeight: 700, color: '#16a34a', marginBottom: 6 }}>✅ Khách đã gửi xác nhận chuyển khoản</div>
                                            {o.paid_at && <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>🕐 {new Date(o.paid_at).toLocaleString('vi-VN')}</div>}
                                            <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 10 }}>Kiểm tra ảnh và xác nhận nếu chuyển khoản hợp lệ.</div>
                                            {o.status === 'pending' && (
                                              <button onClick={e => { e.stopPropagation(); handleStatus(o.id, 'confirmed'); }} disabled={updating === o.id}
                                                style={{ padding: '8px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#15803d)', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(22,163,74,.4)' }}>
                                                ✓ Xác nhận đã nhận tiền
                                              </button>
                                            )}
                                            {o.status !== 'pending' && o.status !== 'cancelled' && (
                                              <span style={{ fontSize: 12, fontWeight: 700, color: '#16a34a', background: 'rgba(22,163,74,.1)', padding: '6px 12px', borderRadius: 8, display: 'inline-block' }}>✅ Đã xác nhận</span>
                                            )}
                                          </div>
                                        </div>
                                      ) : (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                          <div style={{ width: 60, height: 60, borderRadius: 10, background: 'rgba(245,158,11,.1)', border: '2px dashed rgba(245,158,11,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🏦</div>
                                          <div>
                                            <div style={{ fontSize: 13, fontWeight: 700, color: '#d97706', marginBottom: 4 }}>Chờ khách gửi ảnh minh chứng</div>
                                            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Hệ thống tự động xác nhận khi khách upload ảnh trong trang đơn hàng.</div>
                                          </div>
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              )}



                              {/* Product items detail */}
                              <div style={{ background: 'var(--card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden' }}>
                                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', fontSize: 10, fontWeight: 800, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5 }}>📦 Chi tiết sản phẩm</div>
                                {loadingDetail === o.id ? (
                                  <div style={{ padding: 20, textAlign: 'center' }}>
                                    <div style={{ width: 20, height: 20, border: '2px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
                                  </div>
                                ) : detail?.items?.length > 0 ? (
                                  <div style={{ padding: '6px 14px' }}>
                                    {detail.items.map((item: any) => (
                                      <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                                        {item.image ? (
                                          <img src={item.image} alt="" style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 8, background: 'var(--card2)', border: '1px solid var(--border)', flexShrink: 0 }}
                                            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                        ) : (
                                          <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--card2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>📦</div>
                                        )}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                          <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                                          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>SL: {item.quantity} × {formatPrice(item.price)}</div>
                                        </div>
                                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--primary)', flexShrink: 0 }}>{formatPrice(item.quantity * item.price)}</div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text3)' }}>
                                    {detail ? 'Không có sản phẩm' : `${o.first_item_name || '—'}${o.items_count > 1 ? ` +${o.items_count - 1} khác` : ''}`}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes slideUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }`}</style>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab 5: Tài khoản — fetch từ adminApi.getUsers()
══════════════════════════════════════════════════════ */
function TabAccounts() {
  const { notify } = useApp();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toggling, setToggling] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [roleChanging, setRoleChanging] = useState<number | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await adminApi.getUsers();
    setLoading(false);
    if (!error && Array.isArray(data)) {
      setAccounts(data.map(u => ({
        id: u.id,
        name: u.name || u.email,
        email: u.email,
        phone: u.phone || '—',
        role: u.role,
        orders: u.total_orders || 0,
        status: u.is_active ? 'active' : 'inactive',
        joined: new Date(u.created_at).toLocaleDateString('vi-VN'),
      })));
    } else {
      if (error && !error.includes('403')) notify('Không thể tải tài khoản: ' + error, 'warning');
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleStatus = async (id: number) => {
    setToggling(id);
    const { error } = await adminApi.toggleUserStatus(id);
    setToggling(null);
    if (error) { notify(error, 'error'); return; }
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, status: a.status === 'active' ? 'inactive' : 'active' } : a));
    notify('✅ Cập nhật trạng thái tài khoản thành công');
  };

  const del = async (id: number) => {
    if (!confirm('Xác nhận xóa tài khoản này? Không thể khôi phục!')) return;
    setDeleting(id);
    const { error } = await adminApi.deleteUser(id);
    setDeleting(null);
    if (error) { notify(error, 'error'); return; }
    setAccounts(prev => prev.filter(a => a.id !== id));
    notify('Đã xóa tài khoản');
  };

  const setRole = async (id: number, role: 'user' | 'support' | 'admin') => {
    setRoleChanging(id);
    const { error, data } = await adminApi.setUserRole(id, role);
    setRoleChanging(null);
    if (error) { notify(error, 'error'); return; }
    const newRole = (data as any)?.role || role;
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, role: newRole } : a));
    notify(`✅ Đã cập nhật role: ${newRole}`);
  };

  const filtered = search
    ? accounts.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.email.includes(search))
    : accounts;

  return (
    <div>
      <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 14, color: 'var(--text2)' }}>
            {accounts.length} tài khoản ·{' '}
            <span style={{ color: 'var(--green)' }}>{accounts.filter(a => a.status === 'active').length} hoạt động</span>
          </div>
          {!loading && <span style={{ fontSize: 11, background: 'rgba(16,185,129,.1)', color: 'var(--green)', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>✓ Từ Database</span>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--card)', borderRadius: 10, padding: '0 12px', border: '1px solid var(--border)' }}>
            <Search size={14} color="var(--text3)" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm tài khoản..." style={{ border: 'none', outline: 'none', background: 'transparent', padding: '8px 0', fontSize: 13, color: 'var(--text)', width: 160 }} />
          </div>
          <button onClick={fetchUsers} disabled={loading} style={{ padding: '6px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text2)' }}>
            <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--text3)' }}>Đang tải tài khoản...</div>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--card2)' }}>
                  {['Tài khoản', 'Liên hệ', 'Vai trò', 'Đơn hàng', 'Ngày tham gia', 'Trạng thái', 'Hành động'].map(h => (
                    <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, i) => (
                  <tr key={a.id} style={{ borderBottom: '1px solid var(--border)', opacity: toggling === a.id || deleting === a.id ? 0.4 : 1, transition: 'opacity .2s', animation: `slideUp 0.3s ease ${i * 0.04}s both` }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 11, background: a.role === 'admin' ? 'linear-gradient(135deg,#ef4444,#f97316)' : 'linear-gradient(135deg,var(--primary),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>{(a.name || '?')[0]}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{a.name}</div>
                          <div style={{ fontSize: 10, color: a.role === 'admin' ? 'var(--primary)' : 'var(--text3)', fontWeight: a.role === 'admin' ? 700 : 400 }}>{a.role === 'admin' ? '⚙ Admin' : 'Người dùng'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontSize: 12 }}>{a.email}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{a.phone}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: 8,
                        background: a.role === 'admin' ? 'var(--primary-bg)' : a.role === 'support' ? 'rgba(59,130,246,.10)' : 'var(--card2)',
                        color: a.role === 'admin' ? 'var(--primary)' : a.role === 'support' ? '#2563eb' : 'var(--text2)',
                        fontSize: 11, fontWeight: 800,
                        border: a.role === 'support' ? '1px solid rgba(59,130,246,.25)' : undefined,
                      }}>{a.role}</span>
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{a.orders}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text2)' }}>{a.joined}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, background: a.status === 'active' ? '#22c55e14' : 'var(--card2)', color: a.status === 'active' ? 'var(--green)' : 'var(--text3)' }}>
                        {a.status === 'active' ? '● Hoạt động' : '○ Bị khóa'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button onClick={() => toggleStatus(a.id)} disabled={toggling === a.id} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--border)', background: a.status === 'active' ? '#f59e0b10' : '#22c55e10', cursor: 'pointer', fontSize: 11, fontWeight: 600, color: a.status === 'active' ? 'var(--gold)' : 'var(--green)', whiteSpace: 'nowrap' }}>
                          {a.status === 'active' ? 'Khóa' : 'Mở khóa'}
                        </button>
                        {a.role !== 'admin' && (
                          <button
                            onClick={() => setRole(a.id, a.role === 'support' ? 'user' : 'support')}
                            disabled={roleChanging === a.id}
                            style={{
                              padding: '5px 10px', borderRadius: 8,
                              border: '1px solid rgba(59,130,246,.25)',
                              background: 'rgba(59,130,246,.10)',
                              cursor: 'pointer',
                              fontSize: 11, fontWeight: 800, color: '#2563eb', whiteSpace: 'nowrap',
                              opacity: roleChanging === a.id ? 0.6 : 1,
                            }}
                            title="Đổi role Support/User"
                          >
                            {a.role === 'support' ? 'Bỏ Support' : 'Set Support'}
                          </button>
                        )}
                        {a.role !== 'admin' && (
                          <button onClick={() => del(a.id)} disabled={deleting === a.id} style={{ padding: '5px 9px', borderRadius: 8, border: '1px solid var(--primary-border)', background: 'var(--primary-bg)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <Trash2 size={13} color="var(--primary)" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab 6 (SALE): Quản lý khuyến mãi — chỉnh sale_price trực tiếp
══════════════════════════════════════════════════════ */
function TabSale() {
  const { notify } = useApp();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<number | null>(null);
  const [saleInput, setSaleInput] = useState('');
  const [saving, setSaving] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await adminApi.getProducts();
    setLoading(false);
    const list = Array.isArray(data) ? data : (data as any)?.data || [];
    setProducts(list);
  };
  useEffect(() => { fetchProducts(); }, []);

  const openEdit = (id: number, currentSalePrice?: number | null) => {
    setEditId(id);
    setSaleInput(currentSalePrice ? String(currentSalePrice) : '');
  };

  const handleSave = async (p: any) => {
    const salePrice = Number(saleInput);
    if (isNaN(salePrice) || salePrice <= 0 || salePrice >= Number(p.price)) {
      notify(`Giá sale phải lớn hơn 0 và nhỏ hơn giá gốc (${formatPrice(p.price)})`, 'error');
      return;
    }
    setSaving(p.id);
    const { error } = await adminApi.updateProduct(p.id, { sale_price: salePrice });
    setSaving(null);
    if (error) { notify(error, 'error'); return; }
    setProducts(prev => prev.map(x => x.id === p.id ? { ...x, sale_price: salePrice } : x));
    setEditId(null);
    notify(`✅ Đã đặt giá sale ${formatPrice(salePrice)} cho "${p.name}"`);
  };

  const handleRemoveSale = async (p: any) => {
    if (!confirm(`Xóa giá sale của "${p.name}"?`)) return;
    setSaving(p.id);
    const { error } = await adminApi.updateProduct(p.id, { sale_price: null });
    setSaving(null);
    if (error) { notify(error, 'error'); return; }
    setProducts(prev => prev.map(x => x.id === p.id ? { ...x, sale_price: null } : x));
    notify(`✅ Đã xóa giá sale của "${p.name}"`);
  };

  const filtered = searchQuery
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : products;
  const onSaleList  = filtered.filter(p => p.sale_price && Number(p.sale_price) > 0);
  const regularList = filtered.filter(p => !p.sale_price || Number(p.sale_price) <= 0);

  /* Reusable inline row (không phải component con — tránh remount mất focus) */
  const imgCell = (p: any) => (
    <td style={{ padding: '10px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <img src={p.image} alt="" style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6, background: 'var(--card2)', flexShrink: 0 }}
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        <span style={{ fontWeight: 600, fontSize: 13, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
      </div>
    </td>
  );

  const inputCell = (p: any, accentColor: string, placeholder = '') => (
    <td style={{ padding: '10px 14px' }}>
      {editId === p.id ? (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            autoFocus
            type="number"
            value={saleInput}
            onChange={e => setSaleInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSave(p); if (e.key === 'Escape') setEditId(null); }}
            style={{ width: 130, padding: '6px 10px', border: `1.5px solid ${accentColor}`, borderRadius: 8, fontSize: 13, background: 'var(--bg)', color: 'var(--text)', outline: 'none' }}
            placeholder={placeholder || `VD: ${Math.round(p.price * 0.9)}`}
          />
          <button onClick={() => handleSave(p)} disabled={saving === p.id}
            style={{ background: accentColor, border: 'none', color: '#fff', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
            {saving === p.id ? '...' : p.sale_price ? 'Lưu' : 'Đặt Sale'}
          </button>
          <button onClick={() => setEditId(null)}
            style={{ background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text2)', padding: '6px 10px', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>
            Hủy
          </button>
          {saleInput && Number(saleInput) > 0 && Number(saleInput) < p.price && (
            <span style={{ fontSize: 11, color: accentColor, fontWeight: 600 }}>
              {formatPrice(Number(saleInput))} · -{Math.round((1 - Number(saleInput)/p.price)*100)}%
            </span>
          )}
        </div>
      ) : null}
    </td>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 10, padding: '6px 14px', fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>
            🔥 {onSaleList.length} sản phẩm đang sale
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--card)', borderRadius: 10, padding: '0 12px', border: '1px solid var(--border)' }}>
            <Search size={13} color="var(--text3)" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Tìm sản phẩm..." style={{ border: 'none', outline: 'none', background: 'transparent', padding: '7px 0', fontSize: 13, color: 'var(--text)', width: 160 }} />
          </div>
        </div>
        <button onClick={fetchProducts} disabled={loading}
          style={{ padding: '6px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text2)' }}>
          <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Tải lại
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--text3)' }}>Đang tải dữ liệu sale...</div>
        </div>
      ) : (
        <>
          {/* ── Đang sale ── */}
          {onSaleList.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                🔥 Đang khuyến mãi ({onSaleList.length})
              </div>
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 540 }}>
                    <thead>
                      <tr style={{ background: 'var(--card2)' }}>
                        {['Sản phẩm', 'Giá gốc', 'Giá sale hiện tại', 'Sửa giá sale', '% Giảm', 'Thao tác'].map(h => (
                          <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--primary)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4, whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {onSaleList.map(p => {
                        const pct = Math.round((1 - Number(p.sale_price) / Number(p.price)) * 100);
                        return (
                          <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', opacity: saving === p.id ? 0.5 : 1, transition: 'opacity .2s' }}>
                            {imgCell(p)}
                            <td style={{ padding: '10px 14px', color: 'var(--text3)', fontWeight: 600, textDecoration: 'line-through', fontSize: 12, whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</td>
                            <td style={{ padding: '10px 14px', color: '#22c55e', fontWeight: 700, whiteSpace: 'nowrap' }}>{formatPrice(p.sale_price)}</td>
                            {editId === p.id
                              ? inputCell(p, 'var(--primary)')
                              : <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 12, color: 'var(--text3)' }}>Nhấn "Sửa giá" để chỉnh</span></td>
                            }
                            <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                              <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 6, padding: '3px 9px', fontSize: 12, fontWeight: 700 }}>-{pct}%</span>
                            </td>
                            <td style={{ padding: '10px 14px' }}>
                              <div style={{ display: 'flex', gap: 5 }}>
                                {editId !== p.id && (
                                  <button onClick={() => openEdit(p.id, p.sale_price)}
                                    style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid #3b82f630', background: '#3b82f610', color: 'var(--blue)', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Edit3 size={11} /> Sửa giá
                                  </button>
                                )}
                                <button onClick={() => handleRemoveSale(p)} disabled={!!saving}
                                  style={{ padding: '5px 9px', borderRadius: 8, border: '1px solid var(--primary-border)', background: 'var(--primary-bg)', color: 'var(--primary)', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <X size={11} /> Xóa sale
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── Chưa sale ── */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              📦 Thêm vào sale ({regularList.length})
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 480 }}>
                  <thead>
                    <tr style={{ background: 'var(--card2)' }}>
                      {['Sản phẩm', 'Giá gốc', 'Nhập giá sale mới', 'Thao tác'].map(h => (
                        <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {regularList.map(p => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', opacity: saving === p.id ? 0.5 : 1, transition: 'opacity .2s' }}>
                        {imgCell(p)}
                        <td style={{ padding: '10px 14px', color: 'var(--primary)', fontWeight: 700, whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</td>
                        {editId === p.id
                          ? inputCell(p, '#22c55e')
                          : <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 12, color: 'var(--text3)' }}>Chưa có giá sale</span></td>
                        }
                        <td style={{ padding: '10px 14px' }}>
                          {editId !== p.id && (
                            <button onClick={() => openEdit(p.id, null)}
                              style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid #22c55e50', background: '#22c55e10', color: '#22c55e', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                              + Thêm Sale
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab 7: Flash Sale cuối tuần — cấu hình từ DB
══════════════════════════════════════════════════════ */
function TabWeekendSale() {
  const { notify } = useApp();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [endsAt, setEndsAt] = useState<string>(''); // local datetime string
  const [productIds, setProductIds] = useState<number[]>([]);

  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    const [cfgRes, prodRes] = await Promise.all([
      flashSaleApi.getWeekendAdmin(),
      adminApi.getProducts(),
    ]);
    setLoading(false);

    if (prodRes.data?.data) setProducts(prodRes.data.data.filter((p: any) => p.is_active !== 0 && p.is_active !== false));
    else if (Array.isArray(prodRes.data)) setProducts(prodRes.data.filter((p: any) => p.is_active !== 0 && p.is_active !== false));

    if (cfgRes.error || !cfgRes.data) {
      notify(cfgRes.error || 'Không tải được cấu hình Flash Sale', 'warning');
      return;
    }
    setEnabled(!!cfgRes.data.enabled);
    setProductIds(Array.isArray(cfgRes.data.product_ids) ? cfgRes.data.product_ids : []);
    if (cfgRes.data.ends_at) {
      const d = new Date(cfgRes.data.ends_at);
      if (!isNaN(d.getTime())) {
        const pad = (n: number) => String(n).padStart(2, '0');
        const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        setEndsAt(local);
      }
    } else {
      setEndsAt('');
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const save = async () => {
    setSaving(true);
    const endsIso = endsAt ? new Date(endsAt).toISOString() : null;
    const { error } = await flashSaleApi.saveWeekendAdmin({
      enabled,
      ends_at: endsIso,
      product_ids: productIds,
    });
    setSaving(false);
    if (error) {
      notify(error, 'error');
      return;
    }
    notify('✅ Đã lưu Flash Sale cuối tuần');
    // Re-fetch để chắc chắn DB đã lưu đúng (tránh trường hợp save fail âm thầm)
    fetchAll();
  };

  const selectedProducts = useMemo(() => {
    const byId = new Map(products.map(p => [Number(p.id), p]));
    return productIds.map(id => byId.get(Number(id))).filter(Boolean);
  }, [products, productIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeOnly = products.filter((p: any) => p.is_active !== 0 && p.is_active !== false);
    if (!q) return activeOnly;
    return activeOnly.filter(p => String(p.name || '').toLowerCase().includes(q));
  }, [products, search]);

  const addProduct = (id: number) => {
    setProductIds(prev => prev.includes(id) ? prev : [...prev, id]);
  };
  const removeProduct = (id: number) => {
    setProductIds(prev => prev.filter(x => x !== id));
  };
  const move = (id: number, dir: -1 | 1) => {
    setProductIds(prev => {
      const i = prev.indexOf(id);
      if (i < 0) return prev;
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      const tmp = next[i];
      next[i] = next[j];
      next[j] = tmp;
      return next;
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <button
          onClick={() => setEnabled(v => !v)}
          style={{
            padding: '8px 12px',
            borderRadius: 12,
            border: '1px solid var(--border)',
            background: enabled ? 'rgba(34,197,94,.10)' : 'rgba(239,68,68,.08)',
            color: enabled ? '#22c55e' : '#ef4444',
            cursor: 'pointer',
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          title="Bật/tắt Flash Sale"
        >
          {enabled ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
          {enabled ? 'Đang bật' : 'Đang tắt'}
        </button>

        <div style={{
          padding: '8px 12px',
          borderRadius: 12,
          border: '1px solid var(--border)',
          background: 'var(--card)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}>
          <span style={{ fontSize: 12, fontWeight: 900, color: 'var(--text2)' }}>Kết thúc lúc</span>
          <input
            type="datetime-local"
            value={endsAt}
            onChange={e => setEndsAt(e.target.value)}
            style={{
              border: '1px solid var(--border)',
              background: 'var(--bg)',
              color: 'var(--text)',
              padding: '7px 10px',
              borderRadius: 10,
              fontSize: 12,
              outline: 'none',
            }}
          />
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>(để trống = tự tính Chủ nhật)</span>
        </div>

        <button
          onClick={fetchAll}
          disabled={loading}
          style={{
            padding: '8px 12px',
            borderRadius: 12,
            border: '1px solid var(--border)',
            background: 'var(--card2)',
            cursor: 'pointer',
            fontWeight: 800,
            color: 'var(--text2)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Tải lại
        </button>

        <button
          onClick={save}
          disabled={saving}
          style={{
            padding: '8px 14px',
            borderRadius: 12,
            border: 'none',
            background: 'linear-gradient(135deg,#f97316,#ef4444)',
            cursor: 'pointer',
            fontWeight: 900,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 6px 18px rgba(239,68,68,.25)',
            marginLeft: 'auto',
          }}
        >
          <Save size={16} />
          {saving ? 'Đang lưu…' : 'Lưu cấu hình'}
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--text3)' }}>Đang tải Flash Sale...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 14, alignItems: 'stretch' }}>
          {/* Selected list */}
          <div className="card" style={{ padding: 12, overflow: 'hidden' }}>
            <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, padding: '8px 10px' }}>
              Sản phẩm trong Flash Sale ({productIds.length})
            </div>
            <div style={{ borderTop: '1px solid var(--border)', margin: '6px 0' }} />
            {selectedProducts.length === 0 ? (
              <div style={{ padding: 14, color: 'var(--text3)' }}>Chưa chọn sản phẩm nào.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 6 }}>
                {selectedProducts.map((p: any, idx: number) => (
                  <div key={String(p.id)} style={{
                    display: 'flex', gap: 10, alignItems: 'center',
                    border: '1px solid var(--border)', borderRadius: 14,
                    padding: '10px 10px', background: 'var(--card)',
                  }}>
                    <div style={{ width: 26, textAlign: 'center', fontSize: 11, fontWeight: 900, color: 'var(--text3)' }}>{idx + 1}</div>
                    <img src={p.image} alt="" style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 8, background: 'var(--card2)', border: '1px solid var(--border)' }}
                      onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 900, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                        {formatPrice(Number(p.sale_price || p.price))}
                        {p.sale_price ? <span style={{ marginLeft: 6, textDecoration: 'line-through' }}>{formatPrice(Number(p.price))}</span> : null}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button onClick={() => move(Number(p.id), -1)} title="Lên" style={{ padding: '6px 8px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card2)', cursor: 'pointer' }}>↑</button>
                      <button onClick={() => move(Number(p.id), 1)} title="Xuống" style={{ padding: '6px 8px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card2)', cursor: 'pointer' }}>↓</button>
                      <button onClick={() => removeProduct(Number(p.id))} title="Gỡ" style={{ padding: '6px 8px', borderRadius: 10, border: '1px solid rgba(239,68,68,.25)', background: 'rgba(239,68,68,.08)', color: '#ef4444', cursor: 'pointer' }}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product picker */}
          <div className="card" style={{ padding: 12, overflow: 'hidden' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px' }}>
              <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Thêm sản phẩm từ Database
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', borderRadius: 10, padding: '0 12px', border: '1px solid var(--border)' }}>
                <Search size={14} color="var(--text3)" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm sản phẩm..." style={{ border: 'none', outline: 'none', background: 'transparent', padding: '8px 0', fontSize: 13, color: 'var(--text)', width: 220 }} />
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--border)', margin: '6px 0' }} />
            <div className="admin-table-wrap" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 620 }}>
                <thead>
                  <tr style={{ background: 'var(--card2)' }}>
                    {['Sản phẩm', 'Giá', 'Sale', 'Chọn'].map(h => (
                      <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 800, color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 200).map((p: any) => {
                    const id = Number(p.id);
                    const selected = productIds.includes(id);
                    const salePrice = p.sale_price ? Number(p.sale_price) : null;
                    return (
                      <tr key={String(p.id)} style={{ borderBottom: '1px solid var(--border)', background: selected ? 'rgba(249,115,22,.06)' : undefined }}>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img src={p.image} alt="" style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 8, background: 'var(--card2)', border: '1px solid var(--border)' }}
                              onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 800, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 340 }}>{p.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--text3)' }}>#{id}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(Number(p.price))}</td>
                        <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                          {salePrice ? (
                            <span style={{ fontWeight: 900, color: '#22c55e' }}>{formatPrice(salePrice)}</span>
                          ) : (
                            <span style={{ color: 'var(--text3)' }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          {selected ? (
                            <button onClick={() => removeProduct(id)} style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid rgba(239,68,68,.25)', background: 'rgba(239,68,68,.08)', color: '#ef4444', cursor: 'pointer', fontWeight: 900 }}>
                              Gỡ
                            </button>
                          ) : (
                            <button onClick={() => addProduct(id)} style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid rgba(34,197,94,.25)', background: 'rgba(34,197,94,.10)', color: '#22c55e', cursor: 'pointer', fontWeight: 900 }}>
                              Thêm
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '10px 10px 2px', fontSize: 11, color: 'var(--text3)' }}>
              Hiển thị tối đa 200 sản phẩm để tránh lag (dùng ô tìm kiếm để lọc).
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @media (max-width: 980px) { .admin-flash-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab Filters: Brand & Category
══════════════════════════════════════════════════════ */
function TabFilters() {
  const { notify } = useApp();
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [showModal, setShowModal] = useState<any>(null); // { type: 'brand'|'category'|'ram'|..., action: 'create'|'update', id?: any, value?: any, extra?: any }
  const [modalInput, setModalInput] = useState('');
  const [modalInput2, setModalInput2] = useState(''); // icon or id
  const [modalInput3, setModalInput3] = useState(''); // desc

  const fetchFilters = async () => {
    setLoading(true);
    const [bRes, cRes] = await Promise.all([adminApi.getBrands(), adminApi.getCategories()]);
    if (bRes.data) setBrands(bRes.data);
    if (cRes.data) setCategories(cRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchFilters(); }, []);

  const handleModalSubmit = async (e: any) => {
    e.preventDefault();
    const { type, action, id } = showModal;

    if (['brand', 'category'].includes(type)) {
      const apiCall = type === 'brand' 
        ? (action === 'create' ? adminApi.createBrand : (name: any) => adminApi.updateBrand(id, name))
        : (action === 'create' ? adminApi.createCategory : (name: any) => adminApi.updateCategory(id, name));
      
      const { error } = await apiCall({ name: modalInput.trim() });
      if (error) { notify(error, 'error'); return; }
      notify(`✅ Đã ${action === 'create' ? 'thêm' : 'cập nhật'} thành công`);
      fetchFilters();
    } 
    else if (['ram', 'storage', 'cpu', 'gpu'].includes(type)) {
      const newVal = modalInput.trim();
      if (newVal && !config[type]?.includes(newVal)) {
        setConfig({ ...config, [type]: [...(config[type]||[]), newVal] });
      }
    } 
    else if (['needs', 'features'].includes(type)) {
      const newItem: any = { id: modalInput2.trim(), icon: modalInput3.trim() || '✨', label: modalInput.trim() };
      if (type === 'needs') newItem.desc = modalInput2.trim(); // For needs, input2 is desc, input3 is icon? Let's fix
      
      // Let's standardize: modalInput=label, modalInput2=id, modalInput3=icon, modalInput4=desc?
      // For needs: input=label, input2=desc, input3=icon
      // For features: input=label, input2=id, input3=icon
      const processedItem = type === 'needs' 
        ? { id: modalInput.toLowerCase().replace(/ /g, '_'), icon: modalInput3 || '✨', label: modalInput, desc: modalInput2 }
        : { id: modalInput2 || modalInput.toLowerCase().replace(/ /g, '_'), icon: modalInput3 || '✨', label: modalInput };
      
      setConfig({ ...config, [type]: [...(config[type]||[]), processedItem] });
    }

    setShowModal(null);
  };

  const handleDelete = async (type: 'brand' | 'category' | string, id: any, name: string) => {
    if (!window.confirm(`Xóa ${name}?`)) return;
    
    if (type === 'brand' || type === 'category') {
      const apiCall = type === 'brand' ? adminApi.deleteBrand : adminApi.deleteCategory;
      const { error } = await apiCall(id);
      if (error) { notify(error, 'error'); return; }
      notify('✅ Đã xóa');
      fetchFilters();
    } else {
      // For config strings or fields
      if (['ram', 'storage', 'cpu', 'gpu'].includes(type)) {
        setConfig({ ...config, [type]: config[type].filter((x: string) => x !== id) });
      } else {
        setConfig({ ...config, [type]: config[type].filter((x: any) => x.id !== id) });
      }
    }
  };

  // ── FILTER CONFIG GUI ──
  const [config, setConfig] = useState<any>({ ram: [], storage: [], cpu: [], gpu: [], needs: [], features: [] });
  const [savingCfg, setSavingCfg] = useState(false);

  useEffect(() => {
    adminApi.getFilterConfig().then(({ data }) => {
      if (data) setConfig(data);
    });
  }, []);

  const saveConfig = async () => {
    try {
      setSavingCfg(true);
      const { error } = await adminApi.updateFilterConfig(config);
      setSavingCfg(false);
      if (error) { notify(error, 'error'); return; }
      notify('✅ Đã lưu cấu hình bộ lọc!');
    } catch (e) {
      notify('Lỗi hệ thống', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {/* Cột Thương Hiệu */}
        <div className="card glass" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>🏅 Thương hiệu</h3>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text2)' }}>Quản lý các hãng sản xuất</p>
            </div>
            <button onClick={() => { setShowModal({ type: 'brand', action: 'create' }); setModalInput(''); }} className="btn-primary" style={{ padding: '8px 16px', borderRadius: 10, fontSize: 13 }}>+ Thêm</button>
          </div>
          {loading ? <div style={{ padding: 20, textAlign: 'center' }}><RefreshCw className="animate-spin" /></div> : (
            <div style={{ display: 'grid', gap: 10 }}>
              {brands.map((b: any) => (
                <div key={b.id} className="glass-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card)', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{b.name}</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setShowModal({ type: 'brand', action: 'update', id: b.id }); setModalInput(b.name); }} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }}><Edit3 size={16} /></button>
                    <button onClick={() => handleDelete('brand', b.id, b.name)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cột Danh Mục */}
        <div className="card glass" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>📁 Danh mục</h3>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text2)' }}>Phân loại sản phẩm chính</p>
            </div>
            <button onClick={() => { setShowModal({ type: 'category', action: 'create' }); setModalInput(''); }} className="btn-primary" style={{ padding: '8px 16px', borderRadius: 10, fontSize: 13, background: '#22c55e' }}>+ Thêm</button>
          </div>
          {loading ? <div style={{ padding: 20, textAlign: 'center' }}><RefreshCw className="animate-spin" /></div> : (
            <div style={{ display: 'grid', gap: 10 }}>
              {categories.map((c: any) => (
                <div key={c.id} className="glass-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card)', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setShowModal({ type: 'category', action: 'update', id: c.id }); setModalInput(c.name); }} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }}><Edit3 size={16} /></button>
                    <button onClick={() => handleDelete('category', c.id, c.name)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CỘT CẤU HÌNH LỌC GUI */}
      <div className="card glass" style={{ padding: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>⚙️ Cấu Hình Bộ Lọc Nâng Cao</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text2)' }}>Thiết lập các tùy chọn lọc RAM, CPU, Bộ nhớ cho khách hàng</p>
          </div>
          <button onClick={saveConfig} disabled={savingCfg} className="btn-primary" style={{ padding: '12px 28px', borderRadius: 14, fontWeight: 800 }}>
            {savingCfg ? 'Đang lưu...' : 'Lưu Thay Đổi'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40 }}>
          <div style={{ display:'flex', flexDirection:'column', gap: 32 }}>
            {['ram', 'storage', 'cpu', 'gpu'].map((f: any) => (
              <div key={f}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems: 'center', marginBottom:12 }}>
                  <h4 style={{ margin:0, fontSize:15, fontWeight:800, textTransform: 'uppercase' }}>Tùy chọn {f}</h4>
                  <button onClick={() => { setShowModal({ type: f, action: 'create' }); setModalInput(''); }} style={{ background:'none', border:'none', color:'#3b82f6', fontWeight:700, cursor:'pointer', fontSize:12 }}>+ Thêm {f}</button>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {config[f]?.map((v: string) => (
                    <div key={v} onClick={() => handleDelete(f, v, v)} className="glass-hover" style={{ background:'var(--card)', padding:'8px 14px', borderRadius:10, fontSize:12, fontWeight:600, border:'1px solid var(--border)', cursor:'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {v} <Trash2 size={12} color="#ef4444" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap: 32 }}>
            {['needs', 'features'].map((f: any) => (
              <div key={f}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems: 'center', marginBottom:12 }}>
                  <h4 style={{ margin:0, fontSize:15, fontWeight:800, textTransform: 'capitalize' }}>{f === 'needs' ? 'Phân loại Nhu Cầu' : 'Tính năng đặc biệt'}</h4>
                  <button onClick={() => { setShowModal({ type: f, action: 'create' }); setModalInput(''); setModalInput2(''); setModalInput3(''); }} style={{ background:'none', border:'none', color:'#3b82f6', fontWeight:700, cursor:'pointer', fontSize:12 }}>+ Thêm</button>
                </div>
                <div style={{ display:'grid', gap:10 }}>
                  {config[f]?.map((item: any) => (
                    <div key={item.id} className="glass-hover" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--card)', padding:'12px 16px', borderRadius:14, border:'1px solid var(--border)' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                        <span style={{ fontSize:22 }}>{item.icon}</span>
                        <div>
                          <div style={{ fontWeight:800, fontSize:14 }}>{item.label}</div>
                          {item.desc && <div style={{ fontSize:11, color:'var(--text2)' }}>{item.desc}</div>}
                        </div>
                      </div>
                      <button onClick={() => handleDelete(f, item.id, item.label)} style={{ background:'none', color:'#ef4444', border:'none', cursor:'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal dùng chung cho Filter */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="animate-scaleIn" style={{ background: 'var(--card)', padding: 32, borderRadius: 24, width: 450, maxWidth: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>
                {showModal.action === 'create' ? '✨ Thêm Mới' : '📝 Cập nhật'}
              </h3>
              <button onClick={() => setShowModal(null)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}><X size={24} /></button>
            </div>

            <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Tên hiển thị</label>
                <input required autoFocus placeholder="Ví dụ: Apple, RAM 16GB..." value={modalInput} onChange={e => setModalInput(e.target.value)} className="input-field" style={{ width: '100%', fontSize: 15 }} />
              </div>

              {showModal.type === 'needs' && (
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Mô tả ngắn</label>
                  <input placeholder="Mô tả nhu cầu khách hàng" value={modalInput2} onChange={e => setModalInput2(e.target.value)} className="input-field" style={{ width: '100%' }} />
                </div>
              )}
              {showModal.type === 'features' && (
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>ID duy nhất</label>
                  <input placeholder="ví_dụ_id (không dấu)" value={modalInput2} onChange={e => setModalInput2(e.target.value)} className="input-field" style={{ width: '100%' }} />
                </div>
              )}
              {(showModal.type === 'needs' || showModal.type === 'features') && (
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Emoji Icon</label>
                  <input placeholder="✨, 🎮, 💻..." value={modalInput3} onChange={e => setModalInput3(e.target.value)} className="input-field" style={{ width: '100%' }} />
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, marginTop: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(null)} style={{ padding: '12px 24px', borderRadius: 14, border: 'none', background: 'var(--card2)', fontWeight: 600, cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" className="btn-primary" style={{ padding: '12px 32px', borderRadius: 14, fontWeight: 700 }}>Xác nhận</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab: Quản lý Phụ kiện
══════════════════════════════════════════════════════ */

function TabAccessories() {
  const { notify } = useApp();
  const [accessories, setAccessories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  
  // Fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [brandId, setBrandId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [productId, setProductId] = useState('');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState<Record<string, string>>({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [accRes, prodRes, brandRes, catRes] = await Promise.all([
        accessoryApi.getAll(),
        adminApi.getProducts({ limit: '1000' }),
        adminApi.getBrands(),
        adminApi.getCategories()
      ]);
      
      if (accRes.data) setAccessories(Array.isArray(accRes.data) ? accRes.data : []);
      if (prodRes.data) setProducts(Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data.data || []));
      if (brandRes.data) setBrands(brandRes.data);
      if (catRes.data) setCategories(catRes.data);

    } catch (err) {
      console.error('Lỗi loadData Phụ kiện:', err);
      notify('Không thể tải dữ liệu phụ kiện', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async (e: any) => {
    e.preventDefault();
    const payload = {
      name,
      price: Number(price),
      image,
      brand_id: brandId ? Number(brandId) : null,
      category_id: categoryId ? Number(categoryId) : null,
      product_id: productId ? Number(productId) : null,
      description,
      specs,
      is_active: editing?.is_active ?? 1
    };

    const apiCall = editing?.id 
      ? accessoryApi.update(editing.id, payload)
      : accessoryApi.create(payload);

    const { error } = await apiCall;
    if (error) notify(error, 'error');
    else { 
      notify(editing?.id ? 'Cập nhật thành công' : 'Thêm mới thành công', 'success'); 
      setEditing(null); 
      loadData(); 
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Xóa phụ kiện này?')) return;
    const { error } = await accessoryApi.delete(id);
    if (error) notify(error, 'error');
    else { notify('Đã xóa phụ kiện', 'success'); loadData(); }
  };

  const openEdit = (a?: any) => {
    if (a) {
      setEditing(a);
      setName(a.name || '');
      setPrice(String(a.price || ''));
      setImage(a.image || '');
      setBrandId(String(a.brand_id || ''));
      setCategoryId(String(a.category_id || ''));
      setProductId(String(a.product_id || ''));
      setDescription(a.description || '');
      setSpecs(a.specs || {});
    } else {
      setEditing({ isNew: true });
      setName(''); setPrice(''); setImage(''); setBrandId(''); setCategoryId(''); setProductId(''); setDescription(''); setSpecs({});
    }
  };

  const handleImagePick = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = (e: any) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => setImage(r.result as string);
      r.readAsDataURL(f);
    };
    input.click();
  };

  const addSpec = () => {
    const key = window.prompt('Tên thông số (vd: Dung lượng, Cổng sạc...):');
    if (!key) return;
    const val = window.prompt(`Giá trị cho ${key}:`);
    if (!val) return;
    setSpecs(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="card glass" style={{ padding: 24, minHeight: '70vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>📦 Quản lý Phụ kiện</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text2)' }}>Thêm mới và quản lý phụ kiện đi kèm sản phẩm</p>
        </div>
        <button onClick={() => openEdit()} className="btn-primary" style={{ padding: '10px 20px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={18} /> Thêm phụ kiện
        </button>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 40 }}><RefreshCw className="animate-spin" /></div> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text2)', fontSize: 13 }}>
                <th style={{ padding: '12px 16px' }}>Sản phẩm</th>
                <th style={{ padding: '12px 16px' }}>Hãng / Loại</th>
                <th style={{ padding: '12px 16px' }}>Giá</th>
                <th style={{ padding: '12px 16px' }}>Đi kèm với</th>
                <th style={{ padding: '12px 16px' }}>Trạng thái</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {accessories.map(a => (
                <tr key={a.id} className="glass-hover" style={{ background: 'var(--card)', borderRadius: 12 }}>
                  <td style={{ padding: 16, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 8, background: '#f8fafc', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {a.image ? <img src={a.image} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="" /> : <ShoppingBag size={20} color="#cbd5e1" />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{a.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)' }}>ID: #{a.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: 16 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{a.brand_name || 'Generic'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{a.category_name || 'Phụ kiện'}</div>
                  </td>
                  <td style={{ padding: 16, fontWeight: 800, color: 'var(--primary)', fontSize: 16 }}>{formatPrice(a.price)}</td>
                  <td style={{ padding: 16 }}>
                    {a.product_name ? (
                      <div style={{ padding: '4px 8px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', borderRadius: 6, fontSize: 12, display: 'inline-block' }}>
                        Linked: {a.product_name}
                      </div>
                    ) : <span style={{ color: 'var(--text3)', fontSize: 12 }}>Bán lẻ</span>}
                  </td>
                  <td style={{ padding: 16 }}>
                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: a.is_active ? 'rgba(34,197,94,0.1)' : 'rgba(100,116,139,0.1)', color: a.is_active ? '#22c55e' : '#64748b' }}>
                      {a.is_active ? 'ĐANG BÁN' : 'TẠM ẨN'}
                    </span>
                  </td>
                  <td style={{ padding: 16, textAlign: 'right', borderTopRightRadius: 12, borderBottomRightRadius: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <button onClick={() => openEdit(a)} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'white', color: '#3b82f6', cursor: 'pointer' }}><Edit3 size={16} /></button>
                      <button onClick={() => handleDelete(a.id)} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'white', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Nâng cấp giao diện chuyên nghiệp */}
      {editing && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="animate-scaleIn" style={{ background: 'var(--card)', padding: 32, borderRadius: 24, width: 850, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{editing.isNew ? '✨ Thêm Phụ Kiện Mới' : '📝 Cập nhật Phụ Kiện'}</h2>
              <button onClick={() => setEditing(null)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}><X size={24} /></button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              
              {/* Row 1: Image + basic info side by side */}
              <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 20 }}>
                {/* Image */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Hình ảnh</label>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                    <input 
                      placeholder="Dán link ảnh..." 
                      value={image} 
                      onChange={e => setImage(e.target.value)} 
                      className="input-field" 
                      style={{ flex: 1, fontSize: 11 }} 
                    />
                    <button type="button" onClick={handleImagePick} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'white', cursor: 'pointer', fontSize: 11, whiteSpace: 'nowrap' }}>Upload</button>
                  </div>
                  <div style={{ width: '100%', height: 140, background: 'var(--card2)', borderRadius: 14, border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {image ? (
                      <img src={image} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>Chưa có ảnh</span>
                    )}
                  </div>
                </div>

                {/* Name + Price + Category */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Tên phụ kiện</label>
                    <input required placeholder="Ví dụ: Củ sạc nhanh Anker Nano II 65W" value={name} onChange={e => setName(e.target.value)} className="input-field" style={{ width: '100%', fontSize: 14 }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Giá bán (VNĐ)</label>
                      <input required type="number" placeholder="990000" value={price} onChange={e => setPrice(e.target.value)} className="input-field" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Loại phụ kiện</label>
                      <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="input-field" style={{ width: '100%' }}>
                        <option value="">-- Chọn loại --</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Brand + Product */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Thương hiệu</label>
                  <select value={brandId} onChange={e => setBrandId(e.target.value)} className="input-field" style={{ width: '100%' }}>
                    <option value="">-- Chọn hãng --</option>
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Gắn với sản phẩm cụ thể</label>
                  <select value={productId} onChange={e => setProductId(e.target.value)} className="input-field" style={{ width: '100%' }}>
                    <option value="">-- Để trống nếu bán lẻ --</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Row 3: Description */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Mô tả ngắn</label>
                <textarea rows={2} placeholder="Mô tả các đặc điểm nổi bật..." value={description} onChange={e => setDescription(e.target.value)} className="input-field" style={{ width: '100%', resize: 'none' }} />
              </div>

              {/* Row 4: Specs */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Thông số kỹ thuật</label>
                <div style={{ background: 'var(--card2)', padding: 14, borderRadius: 14 }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    <input id="new-spec-key" placeholder="Tên (vd: Pin)" style={{ flex: 1, padding: '7px 10px', fontSize: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <input id="new-spec-val" placeholder="Giá trị (vd: 10000mAh)" style={{ flex: 1.5, padding: '7px 10px', fontSize: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card)' }} />
                    <button type="button" onClick={() => {
                      const k = (document.getElementById('new-spec-key') as HTMLInputElement).value.trim();
                      const v = (document.getElementById('new-spec-val') as HTMLInputElement).value.trim();
                      if (k && v) {
                        setSpecs(prev => ({ ...prev, [k]: v }));
                        (document.getElementById('new-spec-key') as HTMLInputElement).value = '';
                        (document.getElementById('new-spec-val') as HTMLInputElement).value = '';
                      }
                    }} style={{ padding: '7px 14px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: 8, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>+ Add</button>
                  </div>
                  {Object.keys(specs).length === 0 ? (
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--text3)', textAlign: 'center' }}>Chưa có thông số nào. Nhập tên và giá trị rồi bấm Add.</p>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
                      {Object.entries(specs).map(([k, v]) => (
                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card)', padding: '6px 10px', borderRadius: 8, fontSize: 12 }}>
                          <span><b>{k}:</b> {v}</span>
                          <button type="button" onClick={() => {
                            const newSpecs = { ...specs };
                            delete newSpecs[k];
                            setSpecs(newSpecs);
                          }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: '0 2px' }}>×</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 4 }}>
                <button type="button" onClick={() => setEditing(null)} style={{ padding: '12px 24px', borderRadius: 14, border: 'none', background: 'var(--card2)', fontWeight: 600, cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" className="btn-primary" style={{ padding: '12px 32px', borderRadius: 14, fontWeight: 700, fontSize: 15, boxShadow: '0 10px 20px rgba(239,68,68,0.2)' }}>
                  {editing.isNew ? 'Tạo phụ kiện' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab Warranty
══════════════════════════════════════════════════════ */
function TabWarranty() {
  const { notify } = useApp();
  const [warranties, setWarranties] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<'list' | 'requests'>('list');
  const [viewRequest, setViewRequest] = useState<any>(null);
  const [adminNote, setAdminNote] = useState('');

  const fetchWarranties = async () => {
    setLoading(true);
    const [resW, resR] = await Promise.all([
      warrantyApi.adminGetAll(),
      warrantyApi.adminGetRequests(),
    ]);
    if (resW.data?.data) setWarranties(resW.data.data);
    else if (Array.isArray(resW.data)) setWarranties(resW.data);
    
    if (resR.data?.data) setRequests(resR.data.data);
    else if (Array.isArray(resR.data)) setRequests(resR.data);
    
    setLoading(false);
  };

  useEffect(() => { fetchWarranties(); }, []);

  const updateStatus = async (id: number, status: string) => {
    const { error } = await warrantyApi.adminUpdateWarranty(id, status);
    if (error) notify(error, 'error');
    else { notify('Đã cập nhật trạng thái', 'success'); fetchWarranties(); }
  };

  const updateRequestStatus = async (id: number, status: string, providedNote?: string) => {
    const { error } = await warrantyApi.adminUpdateRequest(id, { status, admin_note: providedNote || '' });
    if (error) notify(error, 'error');
    else { 
      notify('Đã xử lý yêu cầu', 'success'); 
      fetchWarranties(); 
      setViewRequest(null);
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Đang tải...</div>;

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
        <button className={`btn-ghost ${subTab === 'list' ? 'active' : ''}`}
          style={{ fontWeight: subTab === 'list' ? 800 : 500, color: subTab === 'list' ? 'var(--primary)' : 'inherit' }}
          onClick={() => setSubTab('list')}>Danh sách đăng ký</button>
        <button className={`btn-ghost ${subTab === 'requests' ? 'active' : ''}`}
          style={{ fontWeight: subTab === 'requests' ? 800 : 500, color: subTab === 'requests' ? 'var(--primary)' : 'inherit' }}
          onClick={() => setSubTab('requests')}>
          Yêu cầu bảo hành {requests.filter(r => r.status === 'pending').length > 0 && <span style={{ background: '#ef4444', color: '#fff', padding: '2px 6px', borderRadius: 10, fontSize: 11, marginLeft: 6 }}>{requests.filter(r => r.status === 'pending').length}</span>}
        </button>
      </div>

      {subTab === 'list' && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 800, borderCollapse: 'separate', borderSpacing: '0 8px' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text2)', fontSize: 13 }}>
                <th style={{ padding: '12px 16px' }}>ID</th>
                <th style={{ padding: '12px 16px' }}>Sản phẩm</th>
                <th style={{ padding: '12px 16px' }}>S/N</th>
                <th style={{ padding: '12px 16px' }}>Khách hàng</th>
                <th style={{ padding: '12px 16px' }}>Hết hạn</th>
                <th style={{ padding: '12px 16px' }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {warranties.map(w => (
                <tr key={w.id} style={{ background: 'var(--card)', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <td style={{ padding: 16, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}>#{w.id}</td>
                  <td style={{ padding: 16, fontWeight: 600 }}>{w.product_name}</td>
                  <td style={{ padding: 16, fontFamily: 'monospace' }}>{w.serial_number || '—'}</td>
                  <td style={{ padding: 16 }}>{w.user_name} <br/><span style={{ fontSize: 12, color: 'var(--text3)' }}>{w.user_phone || '—'}</span></td>
                  <td style={{ padding: 16 }}>{new Date(w.warranty_end_date).toLocaleDateString('vi-VN')}</td>
                  <td style={{ padding: 16, borderTopRightRadius: 12, borderBottomRightRadius: 12 }}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <select
                        style={{ 
                          appearance: 'none', background: w.status === 'active' ? 'rgba(16,185,129,0.1)' : w.status === 'claimed' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                          color: w.status === 'active' ? '#10b981' : w.status === 'claimed' ? '#f59e0b' : '#ef4444',
                          border: 'none', padding: '6px 28px 6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', outline: 'none'
                        }}
                        value={w.status}
                        onChange={e => updateStatus(w.id, e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="claimed">Claimed</option>
                        <option value="expired">Expired</option>
                      </select>
                      <ChevronDown size={14} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: w.status === 'active' ? '#10b981' : w.status === 'claimed' ? '#f59e0b' : '#ef4444' }} />
                    </div>
                  </td>
                </tr>
              ))}
              {warranties.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>Chưa có bản ghi bảo hành nào</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'requests' && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 900, borderCollapse: 'separate', borderSpacing: '0 8px' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text2)', fontSize: 13 }}>
                <th style={{ padding: '12px 16px' }}>Mã YC</th>
                <th style={{ padding: '12px 16px' }}>Sản phẩm</th>
                <th style={{ padding: '12px 16px' }}>Khách hàng</th>
                <th style={{ padding: '12px 16px' }}>Mô tả lỗi</th>
                <th style={{ padding: '12px 16px' }}>Ngày yêu cầu</th>
                <th style={{ padding: '12px 16px' }}>Trạng thái</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id} style={{ background: 'var(--card)', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <td style={{ padding: 16, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}>#{r.id}</td>
                  <td style={{ padding: 16, fontWeight: 600 }}>{r.product_name}</td>
                  <td style={{ padding: 16 }}>{r.user_name}</td>
                  <td style={{ padding: 16, maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.issue_description}>{r.issue_description}</td>
                  <td style={{ padding: 16 }}>{new Date(r.created_at).toLocaleDateString('vi-VN')}</td>
                  <td style={{ padding: 16 }}>
                    <span style={{ 
                      padding: '4px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700,
                      background: r.status === 'pending' ? 'rgba(245,158,11,0.1)' : r.status === 'approved' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                      color: r.status === 'pending' ? '#f59e0b' : r.status === 'approved' ? '#10b981' : '#ef4444'
                    }}>
                      {r.status === 'pending' ? 'Chờ xử lý' : r.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}
                    </span>
                  </td>
                  <td style={{ padding: 16, borderTopRightRadius: 12, borderBottomRightRadius: 12, textAlign: 'right' }}>
                    {r.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', marginBottom: 8 }}>
                        <button onClick={() => updateRequestStatus(r.id, 'approved')} className="btn-primary" style={{ padding: '4px 10px', fontSize: 12, borderRadius: 6 }}>Duyệt</button>
                        <button onClick={() => updateRequestStatus(r.id, 'rejected')} style={{ padding: '4px 10px', fontSize: 12, borderRadius: 6, background: 'var(--card2)', color: '#ef4444', border: '1px solid #ef4444' }}>Từ chối</button>
                      </div>
                    )}
                    <button onClick={() => { setViewRequest(r); setAdminNote(''); }} className="btn-ghost" style={{ padding: '6px 12px', fontSize: 12, borderRadius: 6 }}>Xem chi tiết</button>
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>Chưa có yêu cầu bảo hành nào</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL CHI TIẾT YÊU CẦU */}
      {viewRequest && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }}>
          <div className="card animate-fadeIn" style={{ width: '100%', maxWidth: 540, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Chi tiết yêu cầu #{viewRequest.id}</h3>
              <button onClick={() => setViewRequest(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="var(--text3)" /></button>
            </div>
            <div style={{ background: 'var(--card2)', padding: 14, borderRadius: 12, marginBottom: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Sản phẩm: {viewRequest.product_name}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 4 }}>Khách hàng: {viewRequest.user_name}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>Ngày gửi: {new Date(viewRequest.created_at).toLocaleString('vi-VN')}</div>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Mô tả lỗi:</div>
              <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 12 }}>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--text)' }}>{viewRequest.issue_description}</p>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Ảnh đính kèm:</div>
              {(() => {
                let photos = [];
                try { photos = typeof viewRequest.photos === 'string' ? JSON.parse(viewRequest.photos) : (viewRequest.photos || []); } catch { photos = []; }
                if (photos.length === 0) return <div style={{ fontSize: 13, color: 'var(--text3)', fontStyle: 'italic' }}>Không có ảnh đính kèm.</div>;
                return (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {photos.map((ph: string, i: number) => (
                      <a key={i} href={ph} target="_blank" rel="noreferrer" style={{ width: 100, height: 100, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                        <img src={ph} alt={`Ảnh ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </a>
                    ))}
                  </div>
                );
              })()}
            </div>
            
            {viewRequest.status === 'pending' && (
              <div style={{ marginTop: 24, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>Ghi chú của Admin (tùy chọn):</label>
                  <input className="input-field" placeholder="Nhập ghi chú hoặc lý do từ chối..." value={adminNote} onChange={e => setAdminNote(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <button onClick={() => updateRequestStatus(viewRequest.id, 'rejected', adminNote)} style={{ padding: '12px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Từ chối</button>
                  <button onClick={() => updateRequestStatus(viewRequest.id, 'approved', adminNote)} className="btn-primary" style={{ padding: '12px', borderRadius: 10 }}>Duyệt bảo hành</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Tab: Vouchers
══════════════════════════════════════════════════════ */
function TabVouchers() {
  const { notify } = useApp();
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);

  const fetchVouchers = async () => {
    setLoading(true);
    const { data, error } = await adminApi.getVouchers();
    if (error) notify(error, 'error');
    else setVouchers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchVouchers(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isNew = !editing.id;
    const reqData = {
      code: editing.code,
      type: editing.type,
      value: Number(editing.value),
      min_order: Number(editing.min_order),
      max_discount: Number(editing.max_discount),
      max_uses: Number(editing.max_uses),
      expires_at: editing.expires_at || null,
      is_active: editing.is_active !== false,
    };

    const { error } = isNew 
      ? await adminApi.createVoucher(reqData)
      : await adminApi.updateVoucher(editing.id, reqData);

    if (error) notify(error, 'error');
    else {
      notify(isNew ? 'Đã tạo mã giảm giá' : 'Đã lưu thay đổi', 'success');
      setEditing(null);
      fetchVouchers();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa mã này?')) return;
    const { error } = await adminApi.deleteVoucher(id);
    if (error) notify(error, 'error');
    else { notify('Đã xóa', 'success'); fetchVouchers(); }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Đang tải...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={() => setEditing({ type: 'percent', value: 0, min_order: 0, max_discount: 0, max_uses: 100 })} className="btn-primary" style={{ padding: '8px 16px', borderRadius: 10, display: 'flex', gap: 6, alignItems: 'center' }}>
          <PlusCircle size={16} /> Tạo Voucher
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: 900, borderCollapse: 'separate', borderSpacing: '0 8px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text2)', fontSize: 13 }}>
              <th style={{ padding: '12px 16px' }}>Mã giảm giá</th>
              <th style={{ padding: '12px 16px' }}>Loại / Giá trị</th>
              <th style={{ padding: '12px 16px' }}>Điều kiện</th>
              <th style={{ padding: '12px 16px' }}>Đã dùng</th>
              <th style={{ padding: '12px 16px' }}>Hết hạn</th>
              <th style={{ padding: '12px 16px' }}>Trạng thái</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {vouchers.map(v => (
              <tr key={v.id} style={{ background: 'var(--card)', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <td style={{ padding: 16, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}>
                  <span style={{ padding: '4px 8px', background: 'rgba(37,99,235,0.1)', color: '#2563eb', fontWeight: 800, borderRadius: 6, fontFamily: 'monospace', letterSpacing: 1 }}>{v.code}</span>
                </td>
                <td style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {v.type === 'percent' ? `Giảm ${v.value}%` : v.type === 'fixed' ? `Giảm ${formatPrice(v.value)}` : `Freeship ${formatPrice(v.value)}`}
                  </div>
                  {v.type === 'percent' && v.max_discount > 0 && <div style={{ fontSize: 12, color: 'var(--text3)' }}>Tối đa {formatPrice(v.max_discount)}</div>}
                </td>
                <td style={{ padding: 16 }}>
                  <div style={{ fontSize: 13 }}>Đơn từ {formatPrice(v.min_order)}</div>
                </td>
                <td style={{ padding: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{v.used_count} / {v.max_uses}</div>
                  <div style={{ width: '100%', height: 4, background: 'var(--border)', borderRadius: 2, marginTop: 4 }}>
                    <div style={{ width: `${Math.min(100, (v.used_count / v.max_uses) * 100)}%`, height: '100%', background: v.used_count >= v.max_uses ? '#ef4444' : 'var(--green)', borderRadius: 2 }} />
                  </div>
                </td>
                <td style={{ padding: 16, fontSize: 13 }}>{v.expires_at ? new Date(v.expires_at).toLocaleDateString('vi-VN') : 'Không thời hạn'}</td>
                <td style={{ padding: 16 }}>
                  {v.is_active ? <span style={{ color: '#10b981', fontWeight: 600, fontSize: 13 }}>Active</span> : <span style={{ color: '#ef4444', fontWeight: 600, fontSize: 13 }}>Disabled</span>}
                </td>
                <td style={{ padding: 16, borderTopRightRadius: 12, borderBottomRightRadius: 12, textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                    <button onClick={() => setEditing(v)} style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--card2)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Edit3 size={16} color="var(--blue)" /></button>
                    <button onClick={() => handleDelete(v.id)} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={16} color="#ef4444" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {vouchers.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>Chưa có mã giảm giá nào</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="card animate-fadeIn" style={{ width: '100%', maxWidth: 500, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{editing.id ? 'Sửa mã giảm giá' : 'Tạo mã giảm giá mới'}</h3>
              <button onClick={() => setEditing(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="var(--text3)" /></button>
            </div>
            
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Mã Code (viết liền không dấu) *</label>
                <input required className="input-field" value={editing.code || ''} onChange={e => setEditing({...editing, code: e.target.value.toUpperCase().replace(/\s/g,'')})} placeholder="VD: TET2026" />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Loại giảm giá</label>
                  <select className="input-field" value={editing.type} onChange={e => setEditing({...editing, type: e.target.value})}>
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định</option>
                    <option value="freeship">Freeship</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Giá trị giảm *</label>
                  <input required type="number" className="input-field" value={editing.value} onChange={e => setEditing({...editing, value: e.target.value})} placeholder={editing.type === 'percent' ? "VD: 10 (%)" : "VD: 50000"} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Đơn tối thiểu</label>
                  <input type="number" className="input-field" value={editing.min_order} onChange={e => setEditing({...editing, min_order: e.target.value})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Giảm tối đa (nếu loại %)</label>
                  <input type="number" className="input-field" value={editing.max_discount} onChange={e => setEditing({...editing, max_discount: e.target.value})} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Lượt sử dụng tối đa</label>
                  <input type="number" className="input-field" value={editing.max_uses} onChange={e => setEditing({...editing, max_uses: e.target.value})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Ngày hết hạn (để trống = vv)</label>
                  <input type="date" className="input-field" value={editing.expires_at ? new Date(editing.expires_at).toISOString().split('T')[0] : ''} onChange={e => setEditing({...editing, expires_at: e.target.value})} />
                </div>
              </div>

              {editing.id && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <input type="checkbox" id="v-active" checked={editing.is_active} onChange={e => setEditing({...editing, is_active: e.target.checked})} style={{ width: 16, height: 16, cursor: 'pointer' }} />
                  <label htmlFor="v-active" style={{ fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>Kích hoạt mã này</label>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setEditing(null)} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: 'var(--card2)', fontWeight: 600, cursor: 'pointer' }}>Hủy</button>
                <button type="submit" className="btn-primary" style={{ padding: '10px 24px', borderRadius: 10 }}>{editing.id ? 'Cập nhật' : 'Tạo mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


/* ══════════════════════════════════════════════════════
   Main AdminDashboard
══════════════════════════════════════════════════════ */
const PAGE_TITLES: Record<string, { title: string; subtitle: string; emoji: string }> = {
  '/admin':          { emoji: '📊', title: 'Tổng quan',  subtitle: 'Thống kê và biểu đồ hệ thống' },
  '/admin/products': { emoji: '📦', title: 'Sản phẩm',   subtitle: 'Quản lý danh mục & tồn kho' },
  '/admin/orders':   { emoji: '🛒', title: 'Đơn hàng',   subtitle: 'Xử lý và theo dõi đơn hàng' },
  '/admin/accounts': { emoji: '👥', title: 'Tài khoản',  subtitle: 'Quản lý người dùng hệ thống' },
  '/admin/sale':     { emoji: '🔥', title: 'Quản lý Sale', subtitle: 'Thiết lập và quản lý khuyến mãi' },
  '/admin/weekend-sale': { emoji: '⚡', title: 'Flash Sale', subtitle: 'Bật tắt sự kiện' },
  '/admin/filters': { emoji: '🏷️', title: 'Bộ lọc / Thương hiệu', subtitle: 'Cấu hình hãng và danh mục' },
  '/admin/accessories': { emoji: '🎧', title: 'Phụ kiện', subtitle: 'Thêm, sửa, xóa phụ kiện kèm sản phẩm' },
  '/admin/warranty': { emoji: '🛡️', title: 'Bảo hành', subtitle: 'Quản lý yêu cầu bảo hành' },
  '/admin/vouchers': { emoji: '🎟️', title: 'Vouchers', subtitle: 'Mã giảm giá & Khuyến mãi' },
};

export default function AdminDashboard() {
  const location = useLocation();
  if (location.pathname === '/admin/comments') return <Navigate to="/admin" replace />;

  const pathToTab: Record<string, string> = {
    '/admin': 'overview',
    '/admin/orders': 'orders',
    '/admin/accounts': 'accounts',
    '/admin/products': 'products',
    '/admin/sale': 'sale',
    '/admin/weekend-sale': 'weekend_sale',
    '/admin/filters': 'filters',
    '/admin/accessories': 'accessories',
    '/admin/warranty': 'warranty',
    '/admin/vouchers': 'vouchers',
  };
  const tab = pathToTab[location.pathname] || 'overview';
  const page = PAGE_TITLES[location.pathname] || PAGE_TITLES['/admin'];

  return (
    <AdminRoute>
      <div>
        {/* Page header */}
        <div style={{
          marginBottom: 24, paddingBottom: 20,
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, flexShrink: 0,
            background: 'linear-gradient(135deg, var(--primary), #f97316)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22,
            boxShadow: '0 4px 14px rgba(239,68,68,0.25)',
          }}>{page.emoji}</div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, marginBottom: 2, color: 'var(--text)' }}>{page.title}</h1>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>
              {page.subtitle} · <span style={{ color: 'var(--green)', fontWeight: 600 }}>✓ Kết nối Database thực tế</span>
            </div>
          </div>
        </div>

        <div className="animate-fadeIn" key={tab}>
          {tab === 'overview'  && <TabOverview />}
          {tab === 'products'  && <TabProducts />}
          {tab === 'orders'    && <TabOrders />}
          {tab === 'accounts'  && <TabAccounts />}
          {tab === 'sale'      && <TabSale />}
          {tab === 'weekend_sale' && <TabWeekendSale />}
          {tab === 'filters'   && <TabFilters />}
          {tab === 'accessories' && <TabAccessories />}
          {tab === 'warranty'  && <TabWarranty />}
          {tab === 'vouchers'  && <TabVouchers />}
        </div>
      </div>
    </AdminRoute>
  );
}
