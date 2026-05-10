import { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, X, Check, ChevronDown, RotateCcw, ChevronRight } from 'lucide-react';
import { adminApi } from './api';
import { BrandIcon } from './BrandFilter';

/* ─────────────────────────────────────────── */
export interface Filters {
  priceMin: number;
  priceMax: number;
  ram: string | null;
  storage: string | null;
  cpu: string | null;
  gpu: string | null;
  category: string | null;
  sort: string;
  onSale: boolean;
  inStock: boolean;
  needs: string[];
  features: string[];
}

export const DEFAULT_FILTERS: Filters = {
  priceMin: 0, priceMax: 100_000_000,
  ram: null, storage: null, cpu: null, gpu: null, category: null,
  sort: 'default', onSale: false, inStock: false,
  needs: [], features: [],
};

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  totalResults: number;
  selectedBrand?: string | null;
  onBrandSelect?: (id: string | null) => void;
}

/* ─────────────────────────────────────────── */
const MAX_PRICE = 100_000_000;
const FEATURED_BRANDS = ['apple', 'samsung', 'xiaomi', 'oppo'];

const SORT_OPTIONS = [
  { value: 'default',   label: 'Nổi bật nhất'          },
  { value: 'priceAsc',  label: 'Giá: Thấp → Cao'       },
  { value: 'priceDesc', label: 'Giá: Cao → Thấp'       },
  { value: 'rating',    label: 'Đánh giá cao nhất'      },
  { value: 'newest',    label: 'Mới nhất'                },
  { value: 'discount',  label: 'Giảm giá nhiều nhất'    },
];

const PRICE_PRESETS = [
  { label: 'Dưới 5 triệu',  min: 0,          max: 5_000_000   },
  { label: '5–10 triệu',    min: 5_000_000,  max: 10_000_000  },
  { label: '10–20 triệu',   min: 10_000_000, max: 20_000_000  },
  { label: '20–30 triệu',   min: 20_000_000, max: 30_000_000  },
  { label: 'Trên 30 triệu', min: 30_000_000, max: 100_000_000 },
];

// Fetch from backend


const fmtShort = (v: number) =>
  v >= 1_000_000 ? `${v % 1_000_000 === 0 ? v / 1_000_000 : (v / 1_000_000).toFixed(1)}tr` : '0đ';
const fmtFull = (v: number) => new Intl.NumberFormat('vi-VN').format(v) + 'đ';

/* ─── SORT DROPDOWN ─── */
function SortDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const fn = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [open]);
  const cur = SORT_OPTIONS.find(o => o.value === value) ?? SORT_OPTIONS[0];
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display: 'flex', alignItems: 'center', gap: 7,
        padding: '9px 14px', borderRadius: 10, cursor: 'pointer', whiteSpace: 'nowrap',
        background: 'var(--card)', border: '1.5px solid var(--border)',
        color: 'var(--text)', fontSize: 13, fontWeight: 500, transition: 'all .18s',
        boxShadow: '0 1px 4px rgba(0,0,0,.04)',
      }}>
        <span style={{ color: 'var(--text3)', fontSize: 12, fontWeight: 400 }}>Sắp xếp </span>
        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{cur.label}</span>
        <ChevronDown size={13} style={{ color: 'var(--text3)', transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 200,
          background: 'var(--card)', border: '1px solid var(--border)',
          borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,.12)',
          minWidth: 230, padding: 6, overflow: 'hidden',
          animation: 'ftbSlideDown .15s ease',
        }}>
          {SORT_OPTIONS.map(o => {
            const a = value === o.value;
            return (
              <button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }} style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                padding: '10px 14px', border: 'none', borderRadius: 10,
                background: a ? 'var(--primary-bg)' : 'transparent',
                color: a ? 'var(--primary)' : 'var(--text)',
                fontSize: 13, fontWeight: a ? 700 : 400, cursor: 'pointer',
                textAlign: 'left', transition: 'background .1s',
              }}
                onMouseEnter={e => { if (!a) (e.currentTarget as HTMLButtonElement).style.background = 'var(--hover)'; }}
                onMouseLeave={e => { if (!a) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
              >
                <span style={{ flex: 1 }}>{o.label}</span>
                {a && <Check size={14} strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── FILTER TAG ─── */
function FilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 8px 5px 11px', borderRadius: 20,
      background: 'var(--primary-bg)', color: 'var(--primary)',
      border: '1px solid var(--primary-border)',
      fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
    }}>
      {label}
      <button onClick={onRemove} style={{
        width: 17, height: 17, borderRadius: '50%',
        background: 'var(--primary)', border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', padding: 0, flexShrink: 0, transition: 'transform .12s',
      }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.15)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
      ><X size={8} strokeWidth={3} /></button>
    </span>
  );
}

/* ─── MODAL SECTION TITLE ─── */
function STitle({ text, badge }: { text: string; badge?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: .9, textTransform: 'uppercase', color: 'var(--text3)' }}>{text}</span>
      {!!badge && <span style={{ background: 'var(--primary)', color: '#fff', fontSize: 10, fontWeight: 900, padding: '1px 6px', borderRadius: 8 }}>{badge}</span>}
    </div>
  );
}

/* ═══════════════════════════════════════════ */
/* FILTER MODAL CONTENT                        */
/* ═══════════════════════════════════════════ */
function FilterModalContent({ filters, onChange, selectedBrand, onBrandSelect, totalResults, onClose }: {
  filters: Filters; onChange: (f: Filters) => void;
  selectedBrand?: string | null; onBrandSelect?: (id: string | null) => void;
  totalResults: number; onClose: () => void;
}) {
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({ ram: [], storage: [], cpu: [], gpu: [], needs: [], features: [] });

  useEffect(() => {
    adminApi.getBrands().then(({data}) => { if(data) setBrands(data) });
    adminApi.getCategories().then(({data}) => { if(data) setCategories(data) });
    adminApi.getFilterConfig().then(({data}) => { if(data) setConfig(data) });
  }, []);

  const set = (k: keyof Filters, v: any) => onChange({ ...filters, [k]: v });
  const toggleArr = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];

  const activeCount = [
    filters.priceMin > 0 || filters.priceMax < MAX_PRICE,
    filters.ram, filters.storage, filters.cpu, filters.gpu, filters.category, selectedBrand,
    filters.needs.length > 0, filters.features.length > 0,
  ].filter(Boolean).length;

  const resetAll = () => { onChange({ ...DEFAULT_FILTERS, sort: filters.sort }); onBrandSelect?.(null); };

  /* shared chip style */
  const chip = (on: boolean): React.CSSProperties => ({
    padding: '8px 16px', borderRadius: 10, fontSize: 13, cursor: 'pointer',
    fontWeight: on ? 700 : 400, transition: 'all .16s',
    background: on ? 'var(--primary)' : 'var(--card2)',
    color: on ? '#fff' : 'var(--text)',
    border: `1.5px solid ${on ? 'var(--primary)' : 'var(--border)'}`,
    boxShadow: on ? '0 4px 14px rgba(215,0,24,.22)' : 'none',
  });

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%', overflow:'hidden' }}>

      {/* ── TOP ── */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'20px 28px 16px', borderBottom:'1px solid var(--border)', flexShrink:0,
      }}>
        <div>
          <h2 style={{ margin:0, fontSize:19, fontWeight:900, letterSpacing:-.5 }}>Bộ lọc tìm kiếm</h2>
          <p style={{ margin:'3px 0 0', fontSize:12, color: activeCount > 0 ? 'var(--primary)' : 'var(--text3)', fontWeight:600 }}>
            {activeCount > 0 ? `${activeCount} điều kiện đang áp dụng` : 'Chưa có bộ lọc nào'}
          </p>
        </div>
        <button onClick={onClose} style={{
          width:34, height:34, borderRadius:'50%', background:'var(--card2)',
          border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center',
          cursor:'pointer', color:'var(--text2)', transition:'all .15s',
        }}
          onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='var(--hover)'; b.style.color='var(--text)'; }}
          onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='var(--card2)'; b.style.color='var(--text2)'; }}
        ><X size={16} /></button>
      </div>

      {/* ── BODY ── */}
      <div style={{ flex:1, overflowY:'auto', padding:'24px 28px' }}>

        {/* THƯƠNG HIỆU */}
        {onBrandSelect && (
          <div style={{ marginBottom:32 }}>
            <STitle text="Thương hiệu" badge={selectedBrand ? 1 : 0} />
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(76px, 1fr))', gap:10 }}>
              {brands.map(b => {
                const on = String(selectedBrand) === String(b.id);
                return (
                  <button key={b.id} onClick={() => onBrandSelect(on ? null : b.id)} style={{
                    display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:6,
                    height:80, borderRadius:16, cursor:'pointer', position:'relative',
                    background: on ? 'var(--primary-bg)' : 'var(--card2)',
                    border:`1.5px solid ${on ? 'var(--primary)' : 'transparent'}`,
                    color: on ? 'var(--primary)' : 'var(--text)',
                    fontWeight: on ? 800 : 500, fontSize:11, transition:'all .25s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: on ? '0 8px 24px rgba(215,0,24,.15)' : '0 2px 8px rgba(0,0,0,.03)',
                  }}
                    onMouseEnter={e => { if (!on) { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 16px rgba(0,0,0,.06)'; } }}
                    onMouseLeave={e => { if (!on) { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,.03)'; } }}
                  >
                    {on && <div style={{ position:'absolute', top:4, right:4, width:14, height:14, background:'var(--primary)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' }}><Check size={8} color="#fff" strokeWidth={3} /></div>}
                    <div style={{ opacity: on ? 1 : 0.8, filter: on ? 'none' : 'grayscale(0.3)' }}><BrandIcon brand={(b.name || '').toLowerCase()} size={28} /></div>
                    <span style={{ textTransform:'uppercase', letterSpacing:0.5, maxWidth:'100%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', padding:'0 4px' }}>{b.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* NHU CẦU */}
        <div style={{ marginBottom:32 }}>
          <STitle text="Nhu cầu sử dụng" badge={filters.needs.length || undefined} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10 }}>
            {config.needs?.map((n: any) => {
              const on = filters.needs.includes(n.id || n.label);
              return (
                <button key={n.id || n.label} onClick={() => set('needs', toggleArr(filters.needs, n.id || n.label))} style={{
                  display:'flex', alignItems:'flex-start', gap:10,
                  padding:'14px 16px', borderRadius:16, cursor:'pointer', textAlign:'left', position:'relative',
                  background: on ? 'var(--primary-bg)' : 'var(--card)',
                  border:`1.5px solid ${on ? 'var(--primary)' : 'var(--border)'}`,
                  transition:'all .2s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: on ? '0 8px 24px rgba(215,0,24,.12)' : '0 1px 3px rgba(0,0,0,.02)',
                }}
                  onMouseEnter={e => { if (!on) { e.currentTarget.style.borderColor='var(--border2)'; e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 4px 12px rgba(0,0,0,.05)'; } }}
                  onMouseLeave={e => { if (!on) { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,.02)'; } }}
                >
                  <div style={{ 
                    width:38, height:38, borderRadius:12, flexShrink:0,
                    background: on ? 'var(--primary)' : 'var(--card2)', display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:20, filter: on ? 'brightness(1.1)' : 'grayscale(0.5)' 
                  }}>{n.icon}</div>
                  <div style={{ flex:1, minWidth:0, paddingTop:2 }}>
                    <div style={{ fontSize:14, fontWeight: on ? 800 : 700, color: on ? 'var(--primary)' : 'var(--text)', marginBottom:3, lineHeight:1.2 }}>{n.label}</div>
                    <div style={{ fontSize:11, color: on ? 'var(--text2)' : 'var(--text3)', lineHeight:1.4 }}>{n.desc}</div>
                  </div>
                  {on && (
                    <span style={{ position:'absolute', top:-6, right:-6, width:18, height:18, borderRadius:'10px', background:'var(--primary)', display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #fff' }}>
                      <Check size={10} color="#fff" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* KHOẢNG GIÁ */}
        <div style={{ marginBottom:32 }}>
          <STitle text="Khoảng giá" badge={(filters.priceMin > 0 || filters.priceMax < MAX_PRICE) ? 1 : undefined} />
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:16 }}>
            {PRICE_PRESETS.map(p => {
              const on = filters.priceMin === p.min && filters.priceMax === p.max;
              return <button key={p.label} onClick={() => onChange({ ...filters, priceMin: on ? 0 : p.min, priceMax: on ? MAX_PRICE : p.max })} style={chip(on)}>{p.label}</button>;
            })}
          </div>
          {/* Slider */}
          <div style={{ background:'var(--card2)', border:'1.5px solid var(--border)', borderRadius:16, padding:'18px 24px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, gap:16 }}>
              <div style={{ flex:1, background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:12, padding:'10px 12px', textAlign:'center', boxShadow:'0 2px 6px rgba(0,0,0,.02)' }}>
                <div style={{ fontSize:10, color:'var(--text3)', fontWeight:800, letterSpacing:1, marginBottom:4 }}>GIÁ TỪ</div>
                <div style={{ fontSize:14, fontWeight:900, color:'var(--primary)' }}>{fmtFull(filters.priceMin)}</div>
              </div>
              <div style={{ width:24, height:2, background:'var(--border2)', flexShrink:0, borderRadius:2 }} />
              <div style={{ flex:1, background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:12, padding:'10px 12px', textAlign:'center', boxShadow:'0 2px 6px rgba(0,0,0,.02)' }}>
                <div style={{ fontSize:10, color:'var(--text3)', fontWeight:800, letterSpacing:1, marginBottom:4 }}>ĐẾN</div>
                <div style={{ fontSize:14, fontWeight:900, color:'var(--primary)' }}>{filters.priceMax >= MAX_PRICE ? 'Tất cả' : fmtFull(filters.priceMax)}</div>
              </div>
            </div>
            <style>{`
              .ftb-slider{-webkit-appearance:none;appearance:none;width:100%;height:6px;background:var(--border);border-radius:6px;outline:none;cursor:pointer;margin-bottom:12px}
              .ftb-slider:last-of-type{margin-bottom:0}
              .ftb-slider::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:var(--primary);border:3px solid #fff;box-shadow:0 3px 10px rgba(215,0,24,.3);cursor:pointer;transition:transform .2s cubic-bezier(0.175, 0.885, 0.32, 1.275)}
              .ftb-slider::-webkit-slider-thumb:hover{transform:scale(1.25)}
            `}</style>
            <input className="ftb-slider" type="range" min={0} max={MAX_PRICE} step={500000} value={filters.priceMin}
              onChange={e => onChange({ ...filters, priceMin: Math.min(+e.target.value, filters.priceMax - 500000) })} />
            <input className="ftb-slider" type="range" min={0} max={MAX_PRICE} step={500000} value={filters.priceMax}
              onChange={e => onChange({ ...filters, priceMax: Math.max(+e.target.value, filters.priceMin + 500000) })} />
          </div>
        </div>

        {/* RAM + BỘ NHỚ + CPU + GPU */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24, marginBottom:32 }}>
          <div>
            <STitle text="RAM" badge={filters.ram ? 1 : undefined} />
            <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
              {config.ram?.map((r: string) => {
                const on = filters.ram === r;
                return <button key={r} onClick={() => set('ram', on ? null : r)} style={chip(on)}>{r}</button>;
              })}
            </div>
          </div>
          <div>
            <STitle text="Bộ nhớ trong" badge={filters.storage ? 1 : undefined} />
            <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
              {config.storage?.map((s: string) => {
                const on = filters.storage === s;
                return <button key={s} onClick={() => set('storage', on ? null : s)} style={chip(on)}>{s}</button>;
              })}
            </div>
          </div>
          {(config.cpu?.length > 0) && (
            <div>
              <STitle text="Vi xử lý (CPU)" badge={filters.cpu ? 1 : undefined} />
              <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                {config.cpu?.map((c: string) => {
                  const on = filters.cpu === c;
                  return <button key={c} onClick={() => set('cpu', on ? null : c)} style={chip(on)}>{c}</button>;
                })}
              </div>
            </div>
          )}
          {(config.gpu?.length > 0) && (
            <div>
              <STitle text="Card đồ họa (GPU)" badge={filters.gpu ? 1 : undefined} />
              <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                {config.gpu?.map((g: string) => {
                  const on = filters.gpu === g;
                  return <button key={g} onClick={() => set('gpu', on ? null : g)} style={chip(on)}>{g}</button>;
                })}
              </div>
            </div>
          )}
        </div>

        {/* DANH MỤC */}
        <div style={{ marginBottom:28 }}>
          <STitle text="Danh mục sản phẩm" badge={filters.category ? 1 : undefined} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:8 }}>
            {categories.map(c => {
              const on = String(filters.category) === String(c.id);
              return (
                <button key={c.id} onClick={() => set('category', on ? null : c.id)} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'10px 14px', borderRadius:10, cursor:'pointer',
                  background: on ? 'var(--primary-bg)' : 'var(--card2)',
                  border:`1.5px solid ${on ? 'var(--primary)' : 'var(--border)'}`,
                  color: on ? 'var(--primary)' : 'var(--text)',
                  fontWeight: on ? 700 : 400, fontSize:13, transition:'all .16s',
                }}>
                  {c.name}
                  {on ? <Check size={14} strokeWidth={2.5} /> : <ChevronRight size={14} style={{ color:'var(--text3)' }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* TÍNH NĂNG */}
        <div style={{ marginBottom:32 }}>
          <STitle text="Tính năng đặc biệt" badge={filters.features.length || undefined} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(130px, 1fr))', gap:10 }}>
            {config.features?.map((f: any) => {
              const on = filters.features.includes(f.id || f.label);
              return (
                <button key={f.id || f.label} onClick={() => set('features', toggleArr(filters.features, f.id || f.label))} style={{
                  display:'flex', alignItems:'center', gap:10,
                  padding:'12px 14px', borderRadius:14, cursor:'pointer',
                  background: on ? 'var(--primary-bg)' : 'var(--card)',
                  border:`1.5px solid ${on ? 'var(--primary)' : 'var(--border)'}`,
                  transition:'all .2s cubic-bezier(0.4, 0, 0.2, 1)', position:'relative',
                  boxShadow: on ? '0 6px 16px rgba(215,0,24,.12)' : '0 1px 3px rgba(0,0,0,.02)',
                  textAlign:'left',
                }}
                  onMouseEnter={e => { if (!on) { e.currentTarget.style.borderColor='var(--border2)'; e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 4px 12px rgba(0,0,0,.04)'; } }}
                  onMouseLeave={e => { if (!on) { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,.02)'; } }}
                >
                  <span style={{ fontSize:22, filter: on ? 'brightness(1.1)' : 'grayscale(0.5)' }}>{f.icon}</span>
                  <span style={{ fontSize:12, fontWeight: on ? 800 : 600, color: on ? 'var(--primary)' : 'var(--text)', lineHeight:1.2, flex:1 }}>{f.label}</span>
                  {on && (
                    <span style={{ position:'absolute', top:-5, right:-5, width:15, height:15, borderRadius:'50%', background:'var(--primary)', display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #fff' }}>
                      <Check size={9} color="#fff" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div style={{
        display:'flex', gap:12, padding:'14px 28px 22px',
        borderTop:'1px solid var(--border)', flexShrink:0, background:'var(--card)',
      }}>
        <button onClick={resetAll} disabled={activeCount === 0} style={{
          flex:1, padding:'12px', borderRadius:11, fontWeight:700, fontSize:14,
          cursor: activeCount > 0 ? 'pointer' : 'not-allowed',
          border:`2px solid ${activeCount > 0 ? 'var(--primary)' : 'var(--border)'}`,
          background:'transparent', color: activeCount > 0 ? 'var(--primary)' : 'var(--text3)',
          opacity: activeCount > 0 ? 1 : 0.45, transition:'all .15s',
        }}>Bỏ chọn</button>
        <button onClick={onClose} style={{
          flex:2.5, padding:'12px', borderRadius:11, fontSize:15, fontWeight:800,
          background:'var(--primary)', border:'none', color:'#fff', cursor:'pointer',
          boxShadow:'0 6px 20px rgba(215,0,24,.3)', transition:'all .2s',
          letterSpacing:-.2,
        }}
          onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.filter='brightness(.9)'; b.style.transform='translateY(-1px)'; b.style.boxShadow='0 8px 24px rgba(215,0,24,.4)'; }}
          onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.filter='none'; b.style.transform='none'; b.style.boxShadow='0 6px 20px rgba(215,0,24,.3)'; }}
        >Xem {totalResults} kết quả →</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════ */
/* MAIN EXPORT                                 */
/* ═══════════════════════════════════════════ */
export default function FilterToolBar({ filters, onChange, totalResults, selectedBrand, onBrandSelect }: Props) {
  const [modal, setModal] = useState(false);
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({ ram: [], storage: [], cpu: [], gpu: [], needs: [], features: [] });

  useEffect(() => {
    adminApi.getBrands().then(({data}) => { if(data) setBrands(data) });
    adminApi.getCategories().then(({data}) => { if(data) setCategories(data) });
    adminApi.getFilterConfig().then(({data}) => { if(data) setConfig(data) });
  }, []);

  const set = (k: keyof Filters, v: any) => onChange({ ...filters, [k]: v });

  const filterCount = [
    filters.priceMin > 0 || filters.priceMax < MAX_PRICE,
    filters.ram, filters.storage, filters.cpu, filters.gpu, filters.category,
    filters.needs.length > 0, filters.features.length > 0,
  ].filter(Boolean).length;

  const totalActive = filterCount + (selectedBrand ? 1 : 0);
  const resetAll = () => { onChange({ ...DEFAULT_FILTERS, sort: filters.sort }); onBrandSelect?.(null); };

  const needLabels  = filters.needs.map(id => config.needs?.find((n: any) => n.id === id || n.label === id)?.label ?? id);
  const featLabels  = filters.features.map(id => config.features?.find((f: any) => f.id === id || f.label === id)?.label ?? id);

  return (
    <>
      <style>{`
        .ftb-scroll{scrollbar-width:none;-ms-overflow-style:none}
        .ftb-scroll::-webkit-scrollbar{display:none}
        @keyframes ftbSlideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
        @keyframes ftbFadeIn{from{opacity:0}to{opacity:1}}
        @keyframes ftbSlideUp{from{transform:translateY(100%)}to{transform:none}}
        @keyframes ftbPopIn{from{opacity:0;transform:translate(-50%,-48%) scale(.97)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
        @media(max-width:640px){.ftb-modal-box{top:auto!important;bottom:0!important;left:0!important;right:0!important;transform:none!important;width:100%!important;max-width:100%!important;border-radius:22px 22px 0 0!important;max-height:90vh!important;animation:ftbSlideUp .3s cubic-bezier(.22,1,.36,1)!important}}
      `}</style>

      {/* ════ ROW 1: LỌC BUTTON + BRAND PILLS ════ */}
      <div style={{
        display:'flex', alignItems:'center', gap:10, marginBottom:12,
      }}>

        {/* ── Lọc button ── */}
        <button onClick={() => setModal(true)} style={{
          display:'flex', alignItems:'center', gap:8, flexShrink:0,
          height:44, padding:'0 18px', borderRadius:11, cursor:'pointer',
          background: filterCount > 0 ? 'var(--primary)' : 'var(--card)',
          color: filterCount > 0 ? '#fff' : 'var(--text)',
          border:`1.5px solid ${filterCount > 0 ? 'var(--primary)' : 'var(--border)'}`,
          fontWeight:700, fontSize:13, transition:'all .2s', whiteSpace:'nowrap',
          boxShadow: filterCount > 0 ? '0 4px 16px rgba(215,0,24,.3)' : '0 1px 4px rgba(0,0,0,.05)',
        }}>
          <SlidersHorizontal size={15} strokeWidth={2.5} />
          <span>Lọc</span>
          {filterCount > 0 && (
            <span style={{
              minWidth:20, height:20, padding:'0 5px', borderRadius:10,
              background:'rgba(255,255,255,.25)', border:'1.5px solid rgba(255,255,255,.35)',
              display:'inline-flex', alignItems:'center', justifyContent:'center',
              fontSize:11, fontWeight:900, lineHeight:1,
            }}>{filterCount}</span>
          )}
        </button>

        {/* ── Brand pill buttons ── */}
        <div className="ftb-scroll" style={{ display:'flex', alignItems:'center', gap:8, overflowX:'auto', flex:1 }}>
          {brands.slice(0, 6).map((b) => {
            const on = String(selectedBrand) === String(b.id);
            return (
              <button
                key={b.id}
                onClick={() => onBrandSelect?.(on ? null : String(b.id))}
                style={{
                  display:'flex', alignItems:'center', gap:8, flexShrink:0,
                  height:44, padding:'0 20px', borderRadius:11, cursor:'pointer',
                  border:`1.5px solid ${on ? 'var(--primary)' : 'var(--border)'}`,
                  background: on ? 'var(--primary-bg)' : 'var(--card)',
                  color: on ? 'var(--primary)' : 'var(--text2)',
                  fontWeight: on ? 700 : 500, fontSize:13,
                  whiteSpace:'nowrap', transition:'all .18s',
                  boxShadow: on ? '0 4px 14px rgba(215,0,24,.15)' : '0 1px 4px rgba(0,0,0,.05)',
                }}
                onMouseEnter={e => {
                  if (!on) {
                    const el = e.currentTarget as HTMLButtonElement;
                    el.style.borderColor = 'var(--primary)';
                    el.style.color = 'var(--text)';
                    el.style.background = 'var(--hover)';
                  }
                }}
                onMouseLeave={e => {
                  if (!on) {
                    const el = e.currentTarget as HTMLButtonElement;
                    el.style.borderColor = 'var(--border)';
                    el.style.color = 'var(--text2)';
                    el.style.background = 'var(--card)';
                  }
                }}
              >
                <BrandIcon brand={(b.name || '').toLowerCase()} size={20} />
                <span>{b.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ════ ROW 2: COUNT + TAGS + SORT ════ */}
      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:18 }}>

        {/* Count */}
        <span style={{ fontSize:14, color:'var(--text2)', fontWeight:400, flexShrink:0 }}>
          <b style={{ fontSize:16, fontWeight:900, color:'var(--text)' }}>{totalResults}</b>
          {' '}sản phẩm
        </span>

        {/* Separator */}
        {totalActive > 0 && <span style={{ width:1, height:16, background:'var(--border)', flexShrink:0 }} />}

        {/* Active tags */}
        {selectedBrand && <FilterTag label={brands.find(b => String(b.id) === String(selectedBrand))?.name || String(selectedBrand)} onRemove={() => onBrandSelect?.(null)} />}
        {filters.category && <FilterTag label={categories.find(c => String(c.id) === String(filters.category))?.name || String(filters.category)} onRemove={() => set('category', null)} />}
        {filters.ram && <FilterTag label={`RAM ${filters.ram}`} onRemove={() => set('ram', null)} />}
        {filters.storage && <FilterTag label={`Ổ cứng ${filters.storage}`} onRemove={() => set('storage', null)} />}
        {filters.cpu && <FilterTag label={`${filters.cpu}`} onRemove={() => set('cpu', null)} />}
        {filters.gpu && <FilterTag label={`${filters.gpu}`} onRemove={() => set('gpu', null)} />}
        {(filters.priceMin > 0 || filters.priceMax < MAX_PRICE) && (
          <FilterTag label={`${fmtShort(filters.priceMin)} – ${filters.priceMax >= MAX_PRICE ? '∞' : fmtShort(filters.priceMax)}`}
            onRemove={() => onChange({ ...filters, priceMin:0, priceMax:MAX_PRICE })} />
        )}
        {needLabels.map(l => {
          const nid = config.needs?.find((n: any) => n.label === l)?.id || l;
          return <FilterTag key={l} label={l} onRemove={() => set('needs', filters.needs.filter(x => x !== nid))} />;
        })}
        {featLabels.map(l => {
          const fid = config.features?.find((f: any) => f.label === l)?.id || l;
          return <FilterTag key={l} label={l} onRemove={() => set('features', filters.features.filter(x => x !== fid))} />;
        })}
        {totalActive > 0 && (
          <button onClick={resetAll} style={{
            display:'flex', alignItems:'center', gap:4, background:'none', border:'none',
            cursor:'pointer', fontSize:12, color:'var(--text3)', fontWeight:600,
            padding:'3px 6px', borderRadius:6, transition:'color .15s',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color='var(--primary)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color='var(--text3)'; }}
          ><RotateCcw size={11} /> Xóa tất cả</button>
        )}

        <div style={{ flex:1 }} />
        <SortDropdown value={filters.sort} onChange={v => set('sort', v)} />
      </div>

      {/* ════ MODAL ════ */}
      {modal && (
        <>
          <div onClick={() => setModal(false)} style={{
            position:'fixed', inset:0, zIndex:299,
            background:'rgba(0,0,0,.48)', backdropFilter:'blur(6px)',
            animation:'ftbFadeIn .2s ease',
          }} />
          <div className="ftb-modal-box" style={{
            position:'fixed', top:'50%', left:'50%',
            transform:'translate(-50%,-50%)',
            width:'92vw', maxWidth:720, maxHeight:'88vh',
            background:'var(--card)', borderRadius:20, zIndex:300,
            display:'flex', flexDirection:'column', overflow:'hidden',
            boxShadow:'0 32px 100px rgba(0,0,0,.24)',
            animation:'ftbPopIn .25s cubic-bezier(.22,1,.36,1)',
          }}>
            {/* Mobile drag handle */}
            <div style={{ textAlign:'center', paddingTop:10, flexShrink:0 }}>
              <div style={{ display:'inline-block', width:36, height:4, borderRadius:2, background:'var(--border2)' }} />
            </div>
            <FilterModalContent
              filters={filters} onChange={onChange}
              selectedBrand={selectedBrand} onBrandSelect={onBrandSelect}
              totalResults={totalResults} onClose={() => setModal(false)}
            />
          </div>
        </>
      )}
    </>
  );
}
