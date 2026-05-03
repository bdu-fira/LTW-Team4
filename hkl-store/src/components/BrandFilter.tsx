import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check, Search } from 'lucide-react';
import { adminApi } from './api';

interface Props {
  selected: string | null;
  onSelect: (id: string | null) => void;
}

// ── Logo từ Simple Icons CDN (SVG, không rate-limit) ─────────────────────────
const BRAND_LOGO_URL: Record<string, string> = {
  apple:    'https://cdn.simpleicons.org/apple/ffffff',
  samsung:  'https://cdn.simpleicons.org/samsung/ffffff',
  xiaomi:   'https://cdn.simpleicons.org/xiaomi/ffffff',
  oppo:     'https://cdn.simpleicons.org/oppo/ffffff',
  vivo:     'https://cdn.simpleicons.org/vivo/ffffff',
  realme:   'https://cdn.simpleicons.org/realme/ffffff',
  nothing:  'https://cdn.simpleicons.org/nothing/ffffff',
  honor:    'https://cdn.simpleicons.org/honor/ffffff',
  asus:     'https://cdn.simpleicons.org/asus/ffffff',
  dell:     'https://cdn.simpleicons.org/dell/ffffff',
  hp:       'https://cdn.simpleicons.org/hp/ffffff',
  lenovo:   'https://cdn.simpleicons.org/lenovo/ffffff',
  acer:     'https://cdn.simpleicons.org/acer/ffffff',
  msi:      'https://cdn.simpleicons.org/msi/ffffff',
  sony:     'https://cdn.simpleicons.org/sony/ffffff',
  gopro:    'https://cdn.simpleicons.org/gopro/ffffff',
  dji:      'https://cdn.simpleicons.org/dji/ffffff',
  insta360: 'https://cdn.simpleicons.org/insta360/ffffff',
};

// Màu nền thương hiệu chính thức
const BRAND_BG: Record<string, string> = {
  apple:    '#000000',
  samsung:  '#1428A0',
  xiaomi:   '#FF6900',
  oppo:     '#1D4289',
  vivo:     '#415FFF',
  realme:   '#EB0029',
  nothing:  '#1A1A1A',
  honor:    '#C50000',
  asus:     '#003399',
  dell:     '#007DB8',
  hp:       '#0096D6',
  lenovo:   '#E2231A',
  acer:     '#83B81A',
  msi:      '#CC0000',
  sony:     '#1C1C1C',
  gopro:    '#00AEEF',
  dji:      '#2B2B2B',
  insta360: '#FF6F00',
};

export function BrandIcon({ brand, size = 20 }: { brand: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const url = BRAND_LOGO_URL[brand];
  const bg = BRAND_BG[brand] || 'linear-gradient(135deg, var(--primary), #f97316)';
  const initial = (brand || '?').charAt(0).toUpperCase();
  const pad = size * 0.2;

  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.22,
      background: bg, display: 'flex', alignItems: 'center',
      justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
    }}>
      {url && !failed ? (
        <img
          src={url}
          alt={brand}
          style={{ width: size - pad, height: size - pad, objectFit: 'contain' }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span style={{
          fontSize: size * 0.44, fontWeight: 800, color: '#fff',
          lineHeight: 1, userSelect: 'none',
        }}>{initial}</span>
      )}
    </div>
  );
}



export default function BrandFilter({ selected, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [brandsList, setBrandsList] = useState<any[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    adminApi.getBrands().then(({ data }) => {
      if (data) setBrandsList(data);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const filteredBrands = search
    ? brandsList.filter(b => b.name.toLowerCase().includes(search.toLowerCase()))
    : brandsList;

  const selectedBrand = brandsList.find(b => String(b.id) === String(selected));

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      {/* Trigger */}
      <button onClick={() => setOpen(!open)} style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: open ? 'var(--primary-bg)' : 'var(--card)',
        color: open ? 'var(--primary)' : 'var(--text)',
        border: `1.5px solid ${open || selected ? 'var(--primary)' : 'var(--border)'}`,
        borderRadius: 10, padding: '8px 14px', cursor: 'pointer',
        fontWeight: 600, fontSize: 13, transition: 'all 0.2s', whiteSpace: 'nowrap',
      }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="2" y="2" width="8" height="8" rx="2"/><rect x="14" y="2" width="8" height="8" rx="2"/>
          <rect x="2" y="14" width="8" height="8" rx="2"/><rect x="14" y="14" width="8" height="8" rx="2"/>
        </svg>
        Thương hiệu
        <ChevronDown size={14} style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0)' }} />
        {selected && (
          <span style={{
            background: 'var(--primary)', color: '#fff', width: 18, height: 18,
            borderRadius: 9, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 800, marginLeft: -2,
          }}>1</span>
        )}
      </button>

      {/* Selected chip */}
      {selectedBrand && (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'var(--primary)', color: '#fff',
          padding: '5px 10px 5px 8px', borderRadius: 8,
          fontSize: 12, fontWeight: 600, animation: 'scaleIn 0.2s ease',
        }}>
          <BrandIcon brand={(selectedBrand?.name || '').toLowerCase()} size={14} />
          {selectedBrand.name}
          <button onClick={e => { e.stopPropagation(); onSelect(null); }} style={{
            background: 'rgba(255,255,255,0.25)', border: 'none', borderRadius: 4,
            width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#fff', marginLeft: 2, padding: 0,
          }}><X size={11} /></button>
        </span>
      )}

      {/* Dropdown */}
      {open && (
        <div className="animate-slideDown brand-dropdown" style={{
          position: 'absolute', top: 'calc(100% + 8px)', left: 0, zIndex: 50,
          background: 'var(--card)', border: '1px solid var(--border)',
          borderRadius: 16, boxShadow: 'var(--shadow-lg)',
          width: 440, maxWidth: 'calc(100vw - 24px)', overflow: 'hidden',
        }}>
          {/* Search */}
          <div style={{ padding: '12px 14px 8px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--card2)', border: '1.5px solid var(--border)',
              borderRadius: 10, padding: '0 12px', transition: 'border-color 0.2s',
            }}>
              <Search size={14} style={{ color: 'var(--text3)', flexShrink: 0 }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Tìm thương hiệu..." autoFocus
                style={{
                  flex: 1, padding: '9px 0', border: 'none', outline: 'none',
                  background: 'transparent', color: 'var(--text)', fontSize: 13,
                }} />
              {search && (
                <button onClick={() => setSearch('')} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text3)', display: 'flex', padding: 2,
                }}><X size={14} /></button>
              )}
            </div>
          </div>

          {/* All option */}
          <button onClick={() => { onSelect(null); setOpen(false); setSearch(''); }} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            width: '100%', padding: '10px 14px',
            background: !selected ? 'var(--primary-bg)' : 'transparent',
            border: 'none', borderBottom: '1px solid var(--border)',
            cursor: 'pointer', fontSize: 13, fontWeight: !selected ? 700 : 500,
            color: !selected ? 'var(--primary)' : 'var(--text)', transition: 'background 0.15s',
          }}
          onMouseEnter={e => { if (selected) e.currentTarget.style.background = 'var(--hover)'; }}
          onMouseLeave={e => { if (selected) e.currentTarget.style.background = 'transparent'; }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, background: 'var(--card2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0,
            }}>🏪</div>
            <span style={{ flex: 1, textAlign: 'left' }}>Tất cả thương hiệu</span>
            {!selected && <Check size={16} color="var(--primary)" />}
          </button>

          {/* Brand grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            maxHeight: 380, overflowY: 'auto',
          }}>
            {filteredBrands.map((b, i) => {
              const isActive = String(selected) === String(b.id);
              return (
                <button key={b.id}
                  onClick={() => { onSelect(isActive ? null : String(b.id)); setOpen(false); setSearch(''); }}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    gap: 5, padding: '14px 6px', position: 'relative',
                    background: isActive ? 'var(--primary-bg)' : 'transparent',
                    border: 'none', cursor: 'pointer', transition: 'background 0.15s',
                    borderRight: (i % 4 !== 3) ? '1px solid var(--border)' : 'none',
                    borderBottom: '1px solid var(--border)',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--hover)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = isActive ? 'var(--primary-bg)' : 'transparent'; }}
                >
                  {isActive && (
                    <div style={{
                      position: 'absolute', top: 6, right: 6,
                      width: 18, height: 18, borderRadius: 9,
                      background: 'var(--primary)', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}><Check size={10} /></div>
                  )}
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: 'var(--card2)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    border: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                    transition: 'border-color 0.2s', overflow: 'hidden',
                  }}>
                    <BrandIcon brand={(b.name || '').toLowerCase()} size={26} />
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: isActive ? 700 : 500,
                    color: isActive ? 'var(--primary)' : 'var(--text)',
                    transition: 'color 0.15s',
                  }}>{b.name}</span>
                </button>
              );
            })}
          </div>

          {filteredBrands.length === 0 && (
            <div style={{ padding: '24px 14px', textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>
              Không tìm thấy "{search}"
            </div>
          )}

          {/* Footer */}
          <div style={{
            padding: '8px 14px', borderTop: '1px solid var(--border)',
            fontSize: 11, color: 'var(--text3)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span>{brandsList.length} thương hiệu</span>
            {selected && (
              <button onClick={() => { onSelect(null); setSearch(''); }} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 11, color: 'var(--primary)', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 4, padding: 0,
              }}><X size={11} /> Bỏ chọn</button>
            )}
          </div>
        </div>
      )}

      {/* Mobile responsive */}
      <style>{`
        @media (max-width: 480px) {
          .brand-dropdown {
            position: fixed !important;
            top: auto !important;
            bottom: 0 !important;
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            border-radius: 20px 20px 0 0 !important;
            max-height: 75vh;
            animation: slideFromBottom 0.3s ease !important;
          }
          .brand-dropdown > div:last-child {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
        @keyframes slideFromBottom {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}