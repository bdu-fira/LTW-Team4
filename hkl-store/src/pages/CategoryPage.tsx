import { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../App';
import { ProductCard } from './Home';
import FilterToolBar, { DEFAULT_FILTERS } from '../components/FilterToolBar';
import { adminApi } from '../components/api';
import type { Filters } from '../components/FilterToolBar';
import { PackageSearch } from 'lucide-react';

export default function CategoryPage() {
  const { brandId } = useParams();
  const [searchParams] = useSearchParams();
  const { products, productsLoading, productsError } = useApp();

  const qBrand  = brandId || searchParams.get('brand');
  const qCat    = searchParams.get('cat');
  const qSearch = searchParams.get('q');
  const qSort   = searchParams.get('sort');

  const [selectedBrand, setSelectedBrand] = useState<string | null>(qBrand || null);
  const [filters, setFilters] = useState<Filters>({
    ...DEFAULT_FILTERS,
    category: qCat  || null,
    sort:     qSort || 'default',
  });

  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  // Sync state when URL params change (e.g., clicking mega menu while already on CategoryPage)
  useEffect(() => {
    setSelectedBrand(qBrand || null);
    setFilters(prev => ({ ...prev, category: qCat || null, sort: qSort || 'default' }));
    
    adminApi.getBrands().then(({data}) => { if(data) setBrands(data) });
    adminApi.getCategories().then(({data}) => { if(data) setCategories(data) });
  }, [qBrand, qCat, qSort]);

  const filtered = useMemo(() => {
    let r = [...products];

    // Brand
    if (selectedBrand) {
      const brandObj = brands.find(b => String(b.id) === String(selectedBrand));
      const targetName = brandObj ? brandObj.name.toLowerCase() : String(selectedBrand).toLowerCase();
      r = r.filter(p => p.brand.toLowerCase() === targetName || p.brand.toLowerCase().includes(targetName));
    }

    // Category
    if (filters.category) r = r.filter(p => p.category === filters.category);

    // Search query
    if (qSearch)          r = r.filter(p => p.name.toLowerCase().includes(qSearch.toLowerCase()));

    // Price range
    r = r.filter(p => p.price >= filters.priceMin && p.price <= filters.priceMax);

    // RAM
    if (filters.ram) r = r.filter(p => p.specs?.['RAM'] === filters.ram);

    // Storage (Bộ nhớ)
    if (filters.storage) r = r.filter(p => {
      const mem = p.specs?.['Bộ nhớ'] ?? p.specs?.['Ổ cứng'] ?? '';
      return mem.includes(filters.storage!);
    });

    // CPU
    if (filters.cpu) r = r.filter(p => {
      const cpu = p.specs?.['CPU'] ?? p.specs?.['Vi xử lý'] ?? '';
      return cpu.toLowerCase().includes(filters.cpu!.toLowerCase());
    });

    // GPU / VGA
    if (filters.gpu) r = r.filter(p => {
      const gpu = p.specs?.['VGA'] ?? p.specs?.['Card đồ họa'] ?? p.specs?.['GPU'] ?? '';
      return gpu.toLowerCase().includes(filters.gpu!.toLowerCase());
    });

    // ── Nhu cầu sử dụng ──
    if (filters.needs.includes('gaming')) {
      r = r.filter(p => {
        const ram = parseInt(p.specs?.['RAM'] ?? '0');
        return ram >= 8;
      });
    }
    if (filters.needs.includes('photo')) {
      r = r.filter(p => {
        const cam = p.specs?.['Camera sau'] ?? p.specs?.['Cảm biến'] ?? '';
        return cam !== '' || p.category === 'camera';
      });
    }
    if (filters.needs.includes('student')) {
      r = r.filter(p => p.studentDiscount === true);
    }
    if (filters.needs.includes('work')) {
      r = r.filter(p =>
        p.category === 'laptop' || p.category === 'tablet' || p.category === 'pc'
      );
    }
    if (filters.needs.includes('travel')) {
      r = r.filter(p => {
        const pin = p.specs?.['Pin'] ?? '';
        const pinNum = parseInt(pin.replace(/[^0-9]/g, '')) || 0;
        return pinNum >= 4000 || p.category === 'camera';
      });
    }
    if (filters.needs.includes('creator')) {
      r = r.filter(p => {
        const video = p.specs?.['Video'] ?? '';
        const cam = p.specs?.['Camera sau'] ?? p.specs?.['Cảm biến'] ?? '';
        return video.includes('4K') || cam !== '' || p.category === 'camera';
      });
    }

    // ── Tính năng đặc biệt ──
    if (filters.features.includes('5g')) {
      r = r.filter(p => p.name.includes('5G'));
    }
    if (filters.features.includes('fascharge')) {
      r = r.filter(p => {
        const sac = p.specs?.['Sạc'] ?? '';
        return sac !== '' && parseInt(sac) >= 45;
      });
    }
    if (filters.features.includes('oled')) {
      r = r.filter(p => {
        const screen = (p.specs?.['Màn hình'] ?? '').toLowerCase();
        return screen.includes('oled') || screen.includes('amoled');
      });
    }
    if (filters.features.includes('bigbat')) {
      r = r.filter(p => {
        const pin = p.specs?.['Pin'] ?? '';
        const mah = parseInt(pin.replace(/[^0-9]/g, '')) || 0;
        return mah >= 5000;
      });
    }
    if (filters.features.includes('sale')) {
      r = r.filter(p => (p.salePercent ?? 0) > 0);
    }
    if (filters.features.includes('instock')) {
      r = r.filter(p => (p.stock ?? 0) > 0);
    }

    // Sort
    switch (filters.sort) {
      case 'priceAsc':  r.sort((a, b) => a.price - b.price); break;
      case 'priceDesc': r.sort((a, b) => b.price - a.price); break;
      case 'rating':    r.sort((a, b) => b.rating - a.rating); break;
      case 'newest':    r.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
      case 'discount':  r.sort((a, b) => (b.salePercent || 0) - (a.salePercent || 0)); break;
    }

    return r;
  }, [products, selectedBrand, filters, qSearch]);

  const brandName = brands.find(b => String(b.id) === String(selectedBrand))?.name;
  const catName   = categories.find(c => String(c.id) === String(filters.category))?.name;
  const pageTitle = brandName || catName || (qSearch ? `Kết quả: "${qSearch}"` : 'Tất cả sản phẩm');

  return (
    <div className="container" style={{ padding: '16px 12px 48px' }}>

      <h1 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 16px', letterSpacing: -.3 }}>
        {pageTitle}
      </h1>

      {/* Error banner */}
      {productsError && (
        <div style={{
          background: 'linear-gradient(135deg,#fef2f2,#fff7ed)',
          border: '1px solid #fca5a5', borderRadius: 12,
          padding: '12px 16px', marginBottom: 16,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: '#b91c1c' }}>Không thể kết nối backend</div>
            <div style={{ fontSize: 11, color: '#6b7280' }}>
              Cập nhật <code style={{ background: '#fee2e2', padding: '1px 4px', borderRadius: 3 }}>VITE_API_URL</code> trong file <code style={{ background: '#fee2e2', padding: '1px 4px', borderRadius: 3 }}>.env</code>
            </div>
          </div>
        </div>
      )}

      {/* Loading state */}
      {productsLoading && products.length === 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 12, padding: '48px 0', color: 'var(--text3)',
        }}>
          <div style={{
            width: 24, height: 24,
            border: '3px solid var(--border)', borderTopColor: 'var(--primary)',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
          }} />
          <span style={{ fontSize: 14, fontWeight: 500 }}>Đang tải sản phẩm...</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      <FilterToolBar
        filters={filters}
        onChange={setFilters}
        totalResults={filtered.length}
        selectedBrand={selectedBrand}
        onBrandSelect={setSelectedBrand}
      />

      {/* Grid */}
      <div className="grid-products stagger">
        {filtered.map((p, i) => (
          <ProductCard key={p.id} product={p} animDelay={i * 0.03} />
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && !productsLoading && (
        <div style={{ textAlign: 'center', padding: '64px 16px', animation: 'fadeIn .4s ease' }}>
          <div style={{
            width: 80, height: 80, borderRadius: 20, background: 'var(--card2)',
            margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PackageSearch size={36} style={{ color: 'var(--text3)' }} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 8 }}>
            {productsError ? 'Backend chưa kết nối' : 'Không tìm thấy sản phẩm'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.6 }}>
            {productsError
              ? 'Kiểm tra backend đang chạy và cấu hình VITE_API_URL trong file .env'
              : 'Hãy thử điều chỉnh bộ lọc hoặc thay đổi từ khóa tìm kiếm'}
          </div>
        </div>
      )}
    </div>
  );
}