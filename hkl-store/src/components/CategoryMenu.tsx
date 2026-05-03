import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Laptop, Tablet as TabletIcon, Watch, Headphones, Camera, Monitor, Cable, ChevronRight, Zap, Tag } from 'lucide-react';
import { formatPrice } from '../types';
import { useApp } from '../App';

/* ── Brand text logos (style theo hãng) ── */
const BRAND_LOGOS: Record<string, { label: string; color: string; bold?: boolean; italic?: boolean }> = {
  apple:    { label: 'Apple',   color: '#1d1d1f', bold: true },
  samsung:  { label: 'SAMSUNG', color: '#1428a0', bold: true },
  xiaomi:   { label: 'xiaomi',  color: '#ff6900', bold: true },
  oppo:     { label: 'OPPO',    color: '#1d6fa4', bold: true },
  vivo:     { label: 'vivo',    color: '#415fff', bold: true },
  realme:   { label: 'realme',  color: '#f5a623', bold: true, italic: true },
  nothing:  { label: 'Nothing', color: '#1a1a1a', bold: true },
  honor:    { label: 'HONOR',   color: '#cf0a2c', bold: true },
  asus:     { label: 'ASUS',    color: '#00539b', bold: true },
  dell:     { label: 'Dell',    color: '#007db8', bold: true },
  hp:       { label: 'HP',      color: '#0096d6', bold: true },
  lenovo:   { label: 'Lenovo',  color: '#e2231a', bold: true },
  acer:     { label: 'Acer',    color: '#83b81a', bold: true },
  msi:      { label: 'MSI',     color: '#b2182b', bold: true },
  sony:     { label: 'SONY',    color: '#000', bold: true },
  gopro:    { label: 'GoPro',   color: '#0090d9', bold: true },
  dji:      { label: 'DJI',     color: '#333', bold: true },
};

/* ── Category config ── */
const CATS = [
  {
    id: 'phone', label: 'Điện thoại, Tablet', icon: <Smartphone size={17} />,
    brands: ['apple','samsung','xiaomi','oppo','vivo','realme','nothing','honor'],
    priceRanges: [
      { label: 'Dưới 3 triệu', max: 3000000 },
      { label: '3 – 7 triệu',  min: 3000000, max: 7000000 },
      { label: '7 – 15 triệu', min: 7000000, max: 15000000 },
      { label: '15 – 25 triệu',min: 15000000,max: 25000000 },
      { label: 'Trên 25 triệu',min: 25000000 },
    ],
    hotCategory: 'phone',
  },
  {
    id: 'laptop', label: 'Laptop', icon: <Laptop size={17} />,
    brands: ['apple','asus','dell','hp','lenovo','acer','msi'],
    priceRanges: [
      { label: 'Dưới 10 triệu',max: 10000000 },
      { label: '10 – 20 triệu',min: 10000000,max: 20000000 },
      { label: '20 – 35 triệu',min: 20000000,max: 35000000 },
      { label: 'Trên 35 triệu',min: 35000000 },
    ],
    hotCategory: 'laptop',
  },
  {
    id: 'tablet', label: 'Máy tính bảng', icon: <TabletIcon size={17} />,
    brands: ['apple','samsung','xiaomi'],
    priceRanges: [
      { label: 'Dưới 7 triệu',max: 7000000 },
      { label: '7 – 15 triệu',min: 7000000,max: 15000000 },
      { label: 'Trên 15 triệu',min: 15000000 },
    ],
    hotCategory: 'tablet',
  },
  {
    id: 'watch', label: 'Đồng hồ thông minh', icon: <Watch size={17} />,
    brands: ['apple','samsung'],
    priceRanges: [],
    hotCategory: 'watch',
  },
  {
    id: 'audio', label: 'Âm thanh, Mic thu âm', icon: <Headphones size={17} />,
    brands: ['apple','sony'],
    priceRanges: [],
    hotCategory: 'audio',
  },
  {
    id: 'camera', label: 'Đồng hồ, Camera', icon: <Camera size={17} />,
    brands: ['sony','gopro','dji'],
    priceRanges: [],
    hotCategory: 'camera',
  },
  {
    id: 'pc', label: 'PC & Màn hình', icon: <Monitor size={17} />,
    brands: ['asus','dell','hp','lenovo','acer','msi'],
    priceRanges: [],
    hotCategory: 'pc',
  },
  {
    id: 'accessory', label: 'Phụ kiện', icon: <Cable size={17} />,
    brands: ['apple','samsung'],
    priceRanges: [],
    hotCategory: 'accessory',
  },
];

function BrandBtn({ id, activeCatId, onClose, navigate }: { id: string; activeCatId: string; onClose: () => void; navigate: (p: string) => void }) {
  const info = BRAND_LOGOS[id];
  if (!info) return null;
  return (
    <button
      onClick={() => { onClose(); navigate(`/category?cat=${activeCatId}&brand=${id}`); }}
      style={{
        border: '1.5px solid var(--border)', borderRadius: 10,
        padding: '9px 16px', cursor: 'pointer',
        background: 'var(--card)', color: info.color,
        fontSize: 14, fontWeight: info.bold ? 800 : 500,
        fontStyle: info.italic ? 'italic' : 'normal',
        letterSpacing: info.label === info.label.toUpperCase() && info.label.length > 3 ? 0.5 : 0,
        transition: 'all 0.18s', whiteSpace: 'nowrap',
        minWidth: 76, textAlign: 'center',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = info.color;
        e.currentTarget.style.boxShadow = `0 0 0 1px ${info.color}30`;
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'none';
      }}
    >
      {info.label}
    </button>
  );
}

export default function CategoryMenu({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { products } = useApp();
  const [activeId, setActiveId] = useState(CATS[0].id);
  const active = CATS.find(c => c.id === activeId) || CATS[0];

  const hotProducts = products
    .filter(p => p.category === active.hotCategory && (p.isHot || p.isNew))
    .slice(0, 6);

  const go = (path: string) => { onClose(); navigate(path); };

  return (
    <div style={{
      background: 'var(--card)', borderRadius: 18,
      boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
      border: '1px solid var(--border)',
      display: 'flex', overflow: 'hidden',
      maxHeight: '80vh',
    }}>
      {/* ── LEFT SIDEBAR ── */}
      <div style={{
        width: 195, flexShrink: 0,
        background: 'var(--card2)', borderRight: '1px solid var(--border)',
        overflowY: 'auto', padding: '8px 0',
      }}>
        {CATS.map(cat => {
          const isActive = cat.id === activeId;
          return (
            <button
              key={cat.id}
              onMouseEnter={() => setActiveId(cat.id)}
              onClick={() => go(`/category?cat=${cat.id}`)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '11px 16px', background: isActive ? 'var(--card)' : 'transparent',
                border: 'none', borderLeft: `3px solid ${isActive ? 'var(--primary)' : 'transparent'}`,
                cursor: 'pointer', textAlign: 'left',
                color: isActive ? 'var(--primary)' : 'var(--text2)',
                fontWeight: isActive ? 700 : 500, fontSize: 13,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ color: isActive ? 'var(--primary)' : 'var(--text3)', flexShrink: 0 }}>{cat.icon}</span>
              <span style={{ flex: 1, lineHeight: 1.3 }}>{cat.label}</span>
              {isActive && <ChevronRight size={14} color="var(--primary)" />}
            </button>
          );
        })}
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>

        {/* Brands */}
        {active.brands.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>
              Hãng {active.label}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {active.brands.map(b => (
                <BrandBtn key={b} id={b} activeCatId={active.id} onClose={onClose} navigate={navigate} />
              ))}
            </div>
          </div>
        )}

        {/* Price ranges */}
        {active.priceRanges.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Tag size={12} /> Theo mức giá
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {active.priceRanges.map((r, i) => (
                <button key={i}
                  onClick={() => go(`/category?cat=${active.id}&minPrice=${r.min || 0}&maxPrice=${r.max || 9999999999}`)}
                  style={{
                    background: 'var(--card2)', border: '1px solid var(--border)',
                    borderRadius: 20, padding: '6px 14px', fontSize: 12, fontWeight: 600,
                    cursor: 'pointer', color: 'var(--text)',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.background = 'var(--primary-bg)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'var(--card2)'; }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Hot products */}
        {hotProducts.length > 0 && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Zap size={12} color="var(--primary)" /> {active.label} HOT
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {hotProducts.map(p => (
                <button key={p.id} onClick={() => go(`/product/${p.id}`)}
                  style={{
                    background: 'var(--card2)', border: '1px solid var(--border)',
                    borderRadius: 12, padding: '10px 8px', cursor: 'pointer',
                    textAlign: 'center', transition: 'all 0.18s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  {/* Image container — fixed size prevents layout shift when image fails */}
                  <div style={{
                    width: 64, height: 64, flexShrink: 0,
                    background: 'var(--card)', borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden', border: '1px solid var(--border)',
                  }}>
                    <img
                      src={p.image} alt={p.name}
                      style={{ width: '85%', height: '85%', objectFit: 'contain' }}
                      onError={e => {
                        const img = e.target as HTMLImageElement;
                        img.style.display = 'none';
                        const parent = img.parentElement;
                        if (parent) {
                          parent.innerHTML = '<span style="font-size:28px">📦</span>';
                        }
                      }}
                    />
                  </div>
                  <div style={{
                    fontSize: 11, fontWeight: 600, color: 'var(--text)', lineHeight: 1.3,
                    width: '100%', overflow: 'hidden', textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap', textAlign: 'center',
                  }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(p.price)}</div>
                  {p.isNew && (
                    <span style={{ fontSize: 9, background: '#3b82f6', color: '#fff', borderRadius: 6, padding: '1px 6px', fontWeight: 700 }}>Mới</span>
                  )}
                  {!p.isNew && p.salePercent && (
                    <span style={{ fontSize: 9, background: 'var(--primary)', color: '#fff', borderRadius: 6, padding: '1px 6px', fontWeight: 700 }}>-{p.salePercent}%</span>
                  )}
                </button>
              ))}
            </div>
            <button onClick={() => go(`/category?cat=${active.id}`)} style={{
              marginTop: 12, width: '100%', background: 'none',
              border: '1px dashed var(--border)', borderRadius: 10, padding: '8px 0',
              fontSize: 12, color: 'var(--primary)', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-bg)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
            >
              Xem tất cả {active.label} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
