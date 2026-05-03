import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, MapPin, Search, Check, Loader2 } from 'lucide-react';

type Province = { code: number; name: string };
type District = { code: number; name: string };
type Ward = { code: number; name: string };

interface AddressSelectProps {
  value: string; // The full string address
  onChange: (value: string, provinceName?: string) => void;
  placeholder?: string;
  className?: string;
}

/* ══════════════════════════════════════
   CUSTOM GLASS DROPDOWN COMPONENT
   ══════════════════════════════════════ */
function GlassDropdown({ 
  label, 
  options, 
  value, 
  onSelect, 
  disabled, 
  loading 
}: { 
  label: string; 
  options: { code: number; name: string }[]; 
  value: number | ''; 
  onSelect: (code: number, name: string) => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', clickOutside);
    return () => document.removeEventListener('mousedown', clickOutside);
  }, []);

  const selectedName = options.find(o => o.code === value)?.name || '';
  const filtered = options.filter(o => o.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={ref} style={{ position: 'relative', flex: 1, minWidth: 0 }}>
      {/* Trigger */}
      <div 
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{
          height: 44, padding: '0 12px', borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--card2)', border: '1px solid var(--border)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.6 : 1, fontSize: 13, fontWeight: 500,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}
      >
        <span style={{ color: selectedName ? 'var(--text)' : 'var(--text3)' }}>
          {selectedName || label}
        </span>
        {loading ? <Loader2 size={14} className="animate-spin" /> : <ChevronDown size={14} style={{ transform: isOpen ? 'rotate(180deg)' : '', transition: '0.2s' }} />}
      </div>

      {/* Menu - Glassmorphism */}
      {isOpen && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
          zIndex: 999, background: 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderRadius: 16, border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          padding: '8px', maxHeight: 300, display: 'flex', flexDirection: 'column',
          animation: 'glassIn 0.25s ease-out',
        }}>
          <style>{`
            @keyframes glassIn { from { opacity: 0; transform: translateY(-10px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
            [data-theme='dark'] .glass-item:hover { background: rgba(255,255,255,0.1) !important; }
            .glass-item:hover { background: rgba(0,0,0,0.05); }
          `}</style>
          
          <div style={{ 
            position: 'relative', marginBottom: 6, 
            background: 'rgba(255, 255, 255, 0.3)', borderRadius: 10,
            border: '1px solid rgba(255, 255, 255, 0.5)'
          }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#666' }} />
            <input 
              autoFocus
              placeholder="Tìm kiếm..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', background: 'none', border: 'none', padding: '8px 8px 8px 32px',
                fontSize: 13, outline: 'none', color: '#111'
              }}
            />
          </div>

          <div style={{ overflowY: 'auto', flex: 1, paddingRight: 4 }}>
            {filtered.map(o => (
              <div 
                key={o.code}
                className="glass-item"
                onClick={() => { onSelect(o.code, o.name); setIsOpen(false); setSearch(''); }}
                style={{
                  padding: '10px 12px', borderRadius: 10, fontSize: 13,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', transition: '0.15s', color: '#111', fontWeight: value === o.code ? 700 : 400
                }}
              >
                {o.name}
                {value === o.code && <Check size={14} color="var(--primary)" />}
              </div>
            ))}
            {filtered.length === 0 && <div style={{ padding: 20, textAlign: 'center', fontSize: 12, color: '#666' }}>Không tìm thấy</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AddressSelect({ value, onChange, placeholder, className }: AddressSelectProps) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);

  const [pCode, setPCode] = useState<number | ''>('');
  const [dCode, setDCode] = useState<number | ''>('');
  const [wCode, setWCode] = useState<number | ''>('');
  const [street, setStreet] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [dLoading, setDLoading] = useState(false);
  const [wLoading, setWLoading] = useState(false);

  // Initialize from value logic (kept from before)
  useEffect(() => {
    if (value && provinces.length > 0 && !pCode && !dCode && !wCode) {
      setStreet(value);
    }
  }, [value, provinces.length, pCode, dCode, wCode]);

  useEffect(() => {
    fetch('https://provinces.open-api.vn/api/p/')
      .then(res => res.json())
      .then(data => {
        setProvinces(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!pCode) { setDistricts([]); setWards([]); setDCode(''); setWCode(''); return; }
    setDLoading(true);
    fetch(`https://provinces.open-api.vn/api/p/${pCode}?depth=2`)
      .then(res => res.json())
      .then(data => { setDistricts(data.districts || []); setDLoading(false); })
      .catch(() => setDLoading(false));
  }, [pCode]);

  useEffect(() => {
    if (!dCode) { setWards([]); setWCode(''); return; }
    setWLoading(true);
    fetch(`https://provinces.open-api.vn/api/d/${dCode}?depth=2`)
      .then(res => res.json())
      .then(data => { setWards(data.wards || []); setWLoading(false); })
      .catch(() => setWLoading(false));
  }, [dCode]);

  const triggerChange = (st: string, pC: number|'', dC: number|'', wC: number|'') => {
    let parts = [st.trim()];
    const w = wards.find(x => x.code === wC)?.name;
    const d = districts.find(x => x.code === dC)?.name;
    const p = provinces.find(x => x.code === pC)?.name;

    if (w) parts.push(w);
    if (d) parts.push(d);
    if (p) parts.push(p);

    const fullAddr = parts.filter(Boolean).join(', ');
    onChange(fullAddr, p);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Street Field */}
      <div style={{ position: 'relative' }}>
        <MapPin size={16} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--text3)' }} />
        <input
          type="text"
          className={className}
          placeholder={placeholder || "Số nhà, tên đường"}
          value={street}
          onChange={e => { setStreet(e.target.value); triggerChange(e.target.value, pCode, dCode, wCode); }}
          style={{ paddingLeft: 38 }}
        />
      </div>

      {/* Selectors Group */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
        gap: 10 
      }}>
        <GlassDropdown 
          label="Tỉnh/Thành" 
          options={provinces} 
          value={pCode} 
          loading={loading}
          onSelect={(code) => { setPCode(code); setDCode(''); setWCode(''); triggerChange(street, code, '', ''); }} 
        />
        <GlassDropdown 
          label="Quận/Huyện" 
          options={districts} 
          value={dCode} 
          disabled={!pCode} 
          loading={dLoading}
          onSelect={(code) => { setDCode(code); setWCode(''); triggerChange(street, pCode, code, ''); }} 
        />
        <GlassDropdown 
          label="Phường/Xã" 
          options={wards} 
          value={wCode} 
          disabled={!dCode} 
          loading={wLoading}
          onSelect={(code) => { setWCode(code); triggerChange(street, pCode, dCode, code); }} 
        />
      </div>
    </div>
  );
}
