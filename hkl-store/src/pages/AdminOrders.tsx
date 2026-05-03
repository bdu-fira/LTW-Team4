import { useApp } from '../App';
import { formatPrice, getStatusLabel } from '../types';
import AdminRoute from '../components/AdminRoute';
import { Package, Eye } from 'lucide-react';

export default function AdminOrders() {
  const { orders } = useApp();

  return (
    <AdminRoute>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Quản lý đơn hàng</h1>

        {orders.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <Package size={48} color="var(--text3)" style={{ marginBottom: 14 }} />
            <div style={{ fontSize: 16, color: 'var(--text2)' }}>Chưa có đơn hàng nào</div>
          </div>
        ) : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--card2)' }}>
                    {['Mã đơn', 'Ngày đặt', 'Sản phẩm', 'Tổng tiền', 'Thanh toán', 'Trạng thái', ''].map(h => (
                      <th key={h} style={{
                        padding: '12px 16px', textAlign: 'left', fontWeight: 700,
                        color: 'var(--text2)', fontSize: 11, textTransform: 'uppercase',
                        letterSpacing: 0.5, whiteSpace: 'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o, i) => {
                    const status = getStatusLabel(o.status);
                    return (
                      <tr key={o.id} style={{
                        borderBottom: '1px solid var(--border)',
                        animation: `slideUp 0.4s ease ${i * 0.05}s both`,
                      }}>
                        <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: 12, fontFamily: 'monospace' }}>
                          #{o.id}
                        </td>
                        <td style={{ padding: '14px 16px', color: 'var(--text2)', whiteSpace: 'nowrap' }}>{o.date}</td>
                        <td style={{ padding: '14px 16px', maxWidth: 250 }}>
                          <div className="line-clamp-1" style={{ fontWeight: 500 }}>
                            {o.items.map(item => item.name).join(', ')}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                            {o.items.reduce((s, item) => s + item.qty, 0)} sản phẩm
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                          {formatPrice(o.total)}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text2)' }}>
                          {o.payment || 'COD'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            padding: '4px 12px', borderRadius: 8,
                            background: `${status.color}12`, color: status.color,
                            fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
                          }}>{status.text}</span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <button style={{
                            background: 'var(--card2)', border: '1px solid var(--border)',
                            borderRadius: 8, padding: '6px 10px', cursor: 'pointer',
                            display: 'flex', alignItems: 'center',
                          }}><Eye size={14} color="var(--text2)" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminRoute>
  );
}
