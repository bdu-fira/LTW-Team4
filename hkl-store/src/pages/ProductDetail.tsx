import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Star, Heart, ShoppingCart, Zap, CreditCard, ChevronRight, ThumbsUp,
  Shield, Truck, Gift, Package, CheckCircle, MapPin, RotateCcw,
  Tag, Crown, GraduationCap, ChevronDown, Camera, Play,
} from 'lucide-react';
import { useApp } from '../App';
import { SAMPLE_REVIEWS, formatPrice, type Review, type Product } from '../types';
import { reviewApi, productApi, getBaseUrl, accessoryApi } from '../components/api';
import { ProductCard } from './Home';

type ProductMediaItem = {
  type: 'image' | 'video';
  src: string;
  thumb?: string;
};

const VIDEO_EXT_RE = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i;

function normalizeVideoUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('youtube.com/watch?v=')) {
    const u = new URL(trimmed);
    const id = u.searchParams.get('v');
    return id ? `https://www.youtube.com/embed/${id}` : trimmed;
  }
  if (trimmed.includes('youtu.be/')) {
    const id = trimmed.split('youtu.be/')[1]?.split(/[?&]/)[0];
    return id ? `https://www.youtube.com/embed/${id}` : trimmed;
  }
  if (trimmed.includes('youtube.com/shorts/')) {
    const id = trimmed.split('shorts/')[1]?.split(/[?&]/)[0];
    return id ? `https://www.youtube.com/embed/${id}` : trimmed;
  }
  return trimmed;
}

function isVideoUrl(url: string): boolean {
  return /youtube\.com|youtu\.be|vimeo\.com/i.test(url) || VIDEO_EXT_RE.test(url);
}

function isEmbedVideo(url: string): boolean {
  return /youtube\.com\/embed|youtube\.com|youtu\.be|vimeo\.com/i.test(url);
}

function isUsableImageUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || /^data:image\//i.test(url) || /^\/(?!\/)/.test(url);
}


/* helper: map API response → frontend Product */
function mapApiProduct(p: any, index = 0): Product {
  const normBrand = (raw: string) => {
    const map: Record<string, string> = {
      apple: 'apple', samsung: 'samsung', xiaomi: 'xiaomi', oppo: 'oppo',
      vivo: 'vivo', realme: 'realme', nothing: 'nothing', honor: 'honor',
      acer: 'acer', asus: 'asus', dell: 'dell', lenovo: 'lenovo', hp: 'hp',
      msi: 'msi',
    };
    return map[(raw || '').toLowerCase()] || (raw || '').toLowerCase();
  };
  const normCat = (raw: string) => {
    const r = (raw || '').toLowerCase();
    // Điện thoại — cả có dấu lẫn không dấu
    if (r.includes('thoại') || r.includes('thoai') || r.includes('điện thoại') || r === 'phone') return 'phone';
    // Laptop
    if (r.includes('laptop')) return 'laptop';
    // Tablet / máy tính bảng
    if (r.includes('tablet') || r.includes('bảng') || r.includes('bang')) return 'tablet';
    // Tai nghe / audio
    if (r.includes('tai nghe') || r.includes('nghe') || r.includes('audio')) return 'audio';
    // Đồng hồ
    if (r.includes('đồng hồ') || r.includes('dong ho') || r.includes('watch')) return 'watch';
    // Camera
    if (r.includes('camera')) return 'camera';
    // Màn hình / PC
    if (r.includes('màn hình') || r.includes('man hinh') || r.includes(' pc') || r === 'pc') return 'pc';
    return 'accessory';
  };

  /* ── specs: ưu tiên dùng từ DB (JSON column), fallback parse từ description ── */
  const buildSpecs = (dbSpecs: any, desc: string, brandName: string, catName: string): Record<string, string> => {
    // Nếu DB đã có specs hợp lệ → dùng luôn
    if (dbSpecs && typeof dbSpecs === 'object' && !Array.isArray(dbSpecs)) {
      const entries = Object.entries(dbSpecs).filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '');
      if (entries.length > 0) {
        return Object.fromEntries(entries.map(([k, v]) => [k, String(v)]));
      }
    }
    // Fallback: parse từ description
    const s: Record<string, string> = {};
    if (!desc) return s;
    const chip = desc.match(/Chip\s+([\w\s]+?(?:Pro|Max|Ultra|Gen \d+[\+]?)?)/i);
    if (chip) s['Chip xử lý'] = chip[1].trim().replace(/\.$/, '');
    const ram = desc.match(/RAM\s+(\d+GB)/i);
    if (ram) s['RAM'] = ram[1];
    const store = desc.match(/(?:bộ nhớ|SSD)\s+(\d+(?:GB|TB))/i);
    if (store) s['Bộ nhớ'] = store[1];
    const screen = desc.match(/[\d.]+ inch/i);
    if (screen) s['Màn hình'] = screen[0];
    const cam = desc.match(/[Cc]amera\s+(?:chính\s+)?(\d+MP)/);
    if (cam) s['Camera chính'] = cam[1];
    const bat = desc.match(/[Pp]in\s+(\d+mAh)/);
    if (bat) s['Pin'] = bat[1];
    if (brandName) s['Thương hiệu'] = brandName;
    if (catName)   s['Danh mục'] = catName;
    return s;
  };

  /* ── images: lấy mảng images từ DB, fallback về image đơn ── */
  const parseImages = (imagesRaw: any, imageMain: string): string[] => {
    let arr: string[] = [];
    if (Array.isArray(imagesRaw)) {
      arr = imagesRaw.filter((u: any) => typeof u === 'string' && isUsableImageUrl(u));
    } else if (typeof imagesRaw === 'string') {
      try {
        const parsed = JSON.parse(imagesRaw);
        if (Array.isArray(parsed)) arr = parsed.filter((u: any) => typeof u === 'string' && isUsableImageUrl(u));
      } catch { /* ignore */ }
    }
    // Đảm bảo ảnh chính luôn có mặt đầu danh sách
    if (imageMain && isUsableImageUrl(imageMain) && !arr.includes(imageMain)) {
      arr = [imageMain, ...arr];
    }
    if (arr.length === 0 && imageMain && isUsableImageUrl(imageMain)) arr = [imageMain];
    return arr;
  };

  const parseVideos = (raw: any, rawSpecs: any): string[] => {
    const out: string[] = [];
    const pushVideo = (value: any) => {
      if (typeof value !== 'string') return;
      const normalized = normalizeVideoUrl(value);
      if (normalized && isVideoUrl(normalized) && !out.includes(normalized)) out.push(normalized);
    };

    if (Array.isArray(raw)) raw.forEach(pushVideo);
    else if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) parsed.forEach(pushVideo);
        else pushVideo(raw);
      } catch {
        pushVideo(raw);
      }
    } else if (raw && typeof raw === 'object') {
      Object.values(raw).forEach(pushVideo);
    }

    const specVideo = rawSpecs?.Video || rawSpecs?.video || rawSpecs?.['Video review'] || rawSpecs?.['Video giới thiệu'];
    if (Array.isArray(specVideo)) specVideo.forEach(pushVideo);
    else pushVideo(specVideo);

    return out;
  };

  const origPrice = Number(p.price);
  const salePrice = p.sale_price ? Number(p.sale_price) : null;
  const hasDiscount = salePrice !== null && salePrice < origPrice;
  const discPct = p.discount_percent ? Number(p.discount_percent) : 0;

  const imgMain = (p.image && isUsableImageUrl(p.image)) ? p.image : '';
  const allImages = parseImages(p.images, imgMain);
  // Ưu tiên cột video_url riêng, fallback về specs cũ để tương thích ngược
  const videos = parseVideos(p.video_url ?? p.videos ?? p.video, p.specs);
  // thumbnail chính là ảnh đầu tiên của gallery
  const primaryImage = allImages[0] || imgMain;

  const colors = (() => {
    // Ưu tiên đọc từ specs JSON nếu có
    const specsObj = p.specs ? (typeof p.specs === 'string' ? (() => { try { return JSON.parse(p.specs); } catch { return {}; } })() : p.specs) : {};
    const specColor = specsObj['Màu sắc'] || specsObj['Màu'] || specsObj['Color'] || '';
    if (specColor) {
      return specColor.split(/[,，|/]/).map((c: string) => c.trim()).filter(Boolean);
    }
    // Fallback: tìm trong tên sản phẩm
    const ks = ['Đen', 'Trắng', 'Xanh', 'Đỏ', 'Vàng', 'Hồng', 'Tím', 'Xám', 'Bạc', 'Titan', 'Sa Mạc', 'Tự Nhiên'];
    const found = ks.filter(c => p.name?.toLowerCase().includes(c.toLowerCase()));
    return found.length > 0 ? found : ['Đen', 'Trắng', 'Xanh', 'Bạc'];
  })();

  const specsObjForPromo = p.specs ? (typeof p.specs === 'string' ? (() => { try { return JSON.parse(p.specs); } catch { return {}; } })() : p.specs) : {};
  const customPromo = p.promotion || p.custom_promo || specsObjForPromo['Khuyến mãi'] || specsObjForPromo['Khuyen mai'] || null;

  return {
    id: p.id,
    name: p.name,
    brand: normBrand(p.brand_name),
    category: normCat(p.category_name),
    price: hasDiscount ? salePrice! : origPrice,
    oldPrice: hasDiscount ? origPrice : undefined,
    image: primaryImage,
    images: allImages,
    videos,
    rating: p.avg_rating ? Math.round(Number(p.avg_rating)) : 0,
    reviews: p.review_count ? Number(p.review_count) : 0,
    specs: buildSpecs(p.specs, p.description || '', p.brand_name || '', p.category_name || ''),
    _rawSpecs: (p.specs && typeof p.specs === 'object' && !Array.isArray(p.specs)) ? p.specs : {},
    colors,
    stock: p.stock ?? 99,
    description: p.description || '',
    isHot: index % 5 === 0,
    isNew: index % 4 === 0,
    isSale: hasDiscount || discPct > 0,
    customPromo,
    salePercent: hasDiscount
      ? discPct || Math.round((1 - salePrice! / origPrice) * 100)
      : undefined,
  } as any;
}


/* ─────────────────────────────────── */
/* IMAGE PLACEHOLDER                   */
/* ─────────────────────────────────── */
function ProductImagePlaceholder({ name }: { name: string }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return (
    <div style={{
      width: '100%', height: 320,
      background: 'linear-gradient(145deg, #f8f8f8 0%, #efefef 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16,
    }}>
      <div style={{
        width: 100, height: 100, borderRadius: 28,
        background: 'linear-gradient(135deg, #e5e7eb, #d1d5db)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Camera size={40} color="#9ca3af" />
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 36, fontWeight: 900, color: '#d1d5db', letterSpacing: -1 }}>{initials}</div>
        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>Chưa có hình ảnh</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────── */
/* PRODUCT DETAIL                      */
/* ─────────────────────────────────── */
export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleFavorite, isFavorite, user, setLoginOpen, notify, products: ctxProducts } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selColor, setSelColor] = useState(0);
  const [selStorage, setSelStorage] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'specs' | 'reviews' | 'commit' | 'acc'>('specs');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(0);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [imgErr, setImgErr] = useState(false);
  const [selMedia, setSelMedia] = useState(0);
  // ✅ Tồn kho thực tế từ API (cập nhật theo thời gian thực)
  const [liveStock, setLiveStock] = useState<number | null>(null);
  const [accessories, setAccessories] = useState<any[]>([]);

  // Reset variant + fetch reviews khi chuyển sản phẩm
  useEffect(() => {
    setSelColor(0);
    setSelStorage(0);
    setReviews([]);
    if (!id) return;
    reviewApi.getByProduct(Number(id)).then(({ data }) => {
      if (Array.isArray(data) && data.length > 0) {
        const mapped: Review[] = data.map((r: any) => ({
          id: r.id,
          user: r.user_name || r.user?.name || 'Ẩn danh',
          avatar: (r.user_name || r.user?.name || 'A')[0].toUpperCase(),
          rating: r.rating,
          date: new Date(r.created_at || Date.now()).toLocaleDateString('vi-VN'),
          text: r.comment || r.text || '',
          helpful: r.helpful_count || 0,
          tags: r.tags || [],
          replies: Array.isArray(r.replies) ? r.replies.map((x: any) => ({
            id: x.id ?? `${r.id}-${Math.random()}`,
            user: x.user_name || x.user?.name || 'Hỗ trợ',
            role: x.role || 'support',
            text: x.text || x.reply || '',
            date: new Date(x.created_at || Date.now()).toLocaleDateString('vi-VN'),
          })) : [],
        }));
        setReviews(mapped);
      }
      // Không fallback về SAMPLE_REVIEWS — chỉ hiển thị đánh giá thật
    }).catch(() => {});
  }, [id]);

  /* Fetch sản phẩm từ API */
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setImgErr(false);
    setSelMedia(0);
    setLiveStock(null);
    setQty(1);
    getBaseUrl().then(BASE => {
      fetch(`${BASE}/products/${id}`, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
      })
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
        .then(data => { setProduct(mapApiProduct(data, Number(id))); })
        .catch(() => {
          const found = ctxProducts.find(p => p.id === Number(id));
          if (found) setProduct(found);
        })
        .finally(() => setLoading(false));
    });
  }, [id]);

  /* ✅ Fetch tồn kho thực tế (độc lập, poll mỗi 30s) */
  useEffect(() => {
    if (!id) return;
    const fetchStock = () => {
      productApi.getStock(Number(id)).then(({ data }) => {
        if (data && data.stock !== undefined) setLiveStock(data.stock);
      }).catch(() => {});
    };
    fetchStock();
    const timer = setInterval(fetchStock, 30000); // refresh mỗi 30 giây
    return () => clearInterval(timer);
  }, [id]);

  /* ✅ Fetch phụ kiện theo sản phẩm — CHỈ hiện phụ kiện đã gắn cho sản phẩm này */
  useEffect(() => {
    if (!id) return;
    setAccessories([]); // reset khi chuyển sản phẩm
    accessoryApi.getByProduct(Number(id)).then(({ data }) => {
      if (Array.isArray(data) && data.length > 0) {
        setAccessories(data.filter((a: any) => a.is_active !== 0));
      }
      // Không fallback lấy tất cả — chỉ hiện phụ kiện được gắn riêng cho sản phẩm
    }).catch(() => {
      // Lỗi API thì để trống, không hiện phụ kiện lung tung
    });
  }, [id]);

  /* ✅ SSE real-time: lắng nghe events từ App.tsx (qua DOM custom events) */
  useEffect(() => {
    if (!id) return;

    // Admin cập nhật sản phẩm (ảnh, giá, ...) → patch product state ngay
    const onProductUpdated = (e: Event) => {
      const { productId, changes } = (e as CustomEvent).detail;
      if (productId !== Number(id)) return;
      setProduct(prev => {
        if (!prev) return prev;
        const p = { ...prev };
        if (changes.image && typeof changes.image === 'string') {
          p.image = changes.image;
          // Cập nhật gallery
          if (p.images && p.images.length > 0) {
            p.images = [changes.image, ...p.images.filter((u: string) => u !== changes.image)];
          } else {
            p.images = [changes.image];
          }
          setSelMedia(0);
          setImgErr(false);
        }
        if (changes.name   !== undefined) p.name  = String(changes.name);
        if (changes.price  !== undefined) p.price = Number(changes.price);
        if (changes.stock  !== undefined) setLiveStock(Number(changes.stock));
        return p;
      });
    };

    // Admin ẩn/hiện review → reload reviews
    const onReviewsUpdated = (e: Event) => {
      const { productId } = (e as CustomEvent).detail;
      if (productId !== Number(id)) return;
      reviewApi.getByProduct(Number(id)).then(({ data }) => {
        if (Array.isArray(data)) {
          const mapped: Review[] = data.map((r: any) => ({
            id: r.id,
            user: r.user_name || 'Ẩn danh',
            avatar: (r.user_name || 'A')[0].toUpperCase(),
            rating: r.rating,
            date: new Date(r.created_at || Date.now()).toLocaleDateString('vi-VN'),
            text: r.comment || '',
            helpful: r.helpful_count || 0,
            tags: r.tags || [],
            replies: Array.isArray(r.replies) ? r.replies.map((x: any) => ({
              id: x.id ?? `${r.id}-${Math.random()}`,
              user: x.user_name || x.user?.name || 'Hỗ trợ',
              role: x.role || 'support',
              text: x.text || x.reply || '',
              date: new Date(x.created_at || Date.now()).toLocaleDateString('vi-VN'),
            })) : [],
          }));
          setReviews(mapped);
        }
      }).catch(() => {});
    };

    window.addEventListener('hkl:product_updated', onProductUpdated);
    window.addEventListener('hkl:reviews_updated', onReviewsUpdated);
    return () => {
      window.removeEventListener('hkl:product_updated', onProductUpdated);
      window.removeEventListener('hkl:reviews_updated', onReviewsUpdated);
    };
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{
          width: 48, height: 48, border: '4px solid var(--border)',
          borderTopColor: 'var(--primary)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite', margin: '0 auto 16px',
        }} />
        <div style={{ fontSize: 15, color: 'var(--text3)' }}>Đang tải sản phẩm...</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <Camera size={56} style={{ color: 'var(--border2)', marginBottom: 16 }} />
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Không tìm thấy sản phẩm</div>
        <div style={{ fontSize: 14, color: 'var(--text3)', marginBottom: 24 }}>Sản phẩm không tồn tại hoặc đã bị xóa</div>
        <button onClick={() => navigate('/category')} className="btn-primary" style={{ padding: '12px 28px', borderRadius: 12 }}>
          Xem sản phẩm khác
        </button>
      </div>
    );
  }

  const related = ctxProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const fav = isFavorite(product.id);

  /* ── Category-aware variant config ── */
  const cat = product.category || '';

  // Có chọn "Dung lượng" (điện thoại / tablet)
  const showStorageVariants = cat === 'phone' || cat === 'tablet';
  // Có chọn "Cấu hình" (laptop / PC) — RAM + SSD
  const showConfigVariants  = cat === 'laptop' || cat === 'pc';
  // Có chọn màu (hầu hết, trừ laptop/PC thường không đổi màu)
  const showColors = product.colors.length > 0 && cat !== 'laptop' && cat !== 'pc';

  const basePrice    = product.price;
  const baseOldPrice = product.oldPrice;

  /* ── Storage variants: ưu tiên đọc từ DB (specs.storage_variants) ── */
  const storageVariants: { label: string; price: number }[] = (() => {
    if (!showStorageVariants) return [];
    // Đọc storage_variants thực từ DB
    const rawSV = (product as any)._rawSpecs?.storage_variants;
    if (Array.isArray(rawSV) && rawSV.length > 0) {
      return rawSV
        .filter((v: any) => v.label && Number(v.price) > 0)
        .map((v: any) => ({ label: String(v.label), price: Number(v.price) }));
    }
    // Fallback: tính bằng hệ số từ bộ nhớ cơ bản trong specs
    const base = product.specs?.['B\u1ed9 nh\u1edb trong'] || product.specs?.['B\u1ed9 nh\u1edb'] || '';
    if (!base) return [{ label: '128GB', price: basePrice }];
    const m = base.match(/(\d+)\s*(GB|TB)/i);
    if (!m) return [{ label: base, price: basePrice }];
    const num = parseInt(m[1]);
    const unit = m[2].toUpperCase();
    const bp = basePrice;
    if (unit === 'TB') return [
      { label: '512GB', price: Math.round(bp * 0.72 / 1000) * 1000 },
      { label: '1TB',   price: bp },
      { label: '2TB',   price: Math.round(bp * 1.42 / 1000) * 1000 },
    ];
    if (num >= 512) return [
      { label: '256GB', price: Math.round(bp * 0.78 / 1000) * 1000 },
      { label: '512GB', price: bp },
      { label: '1TB',   price: Math.round(bp * 1.28 / 1000) * 1000 },
    ];
    if (num >= 256) return [
      { label: '128GB', price: Math.round(bp * 0.82 / 1000) * 1000 },
      { label: '256GB', price: bp },
      { label: '512GB', price: Math.round(bp * 1.32 / 1000) * 1000 },
    ];
    return [
      { label: '64GB',  price: Math.round(bp * 0.78 / 1000) * 1000 },
      { label: '128GB', price: bp },
      { label: '256GB', price: Math.round(bp * 1.26 / 1000) * 1000 },
    ];
  })();

  /* ── Config variants: chỉ dùng cho laptop / PC ── */
  const configVariants: { label: string; sub: string; priceMultiplier: number }[] = (() => {
    if (!showConfigVariants) return [];
    const ram  = product.specs?.['RAM'] || product.specs?.['B\u1ed9 nh\u1edb RAM'] || '';
    const ssd  = product.specs?.['\u1ed4 c\u1ee9ng'] || product.specs?.['SSD'] || product.specs?.['B\u1ed9 nh\u1edb'] || '';
    // Parse RAM
    const ramMatch = ram.match(/(\d+)\s*GB/i);
    const ramGB = ramMatch ? parseInt(ramMatch[1]) : 8;
    // Parse SSD
    const ssdMatch = ssd.match(/(\d+)\s*(GB|TB)/i);
    const ssdNum  = ssdMatch ? parseInt(ssdMatch[1]) : 512;
    const ssdUnit = ssdMatch ? ssdMatch[2].toUpperCase() : 'GB';
    const ssdGB   = ssdUnit === 'TB' ? ssdNum * 1024 : ssdNum;
    // T\u1ea1o 3 c\u1ea5u h\u00ecnh: th\u1ea5p / chu\u1ea9n / cao
    const r1 = ramGB <= 8  ? ramGB : Math.max(8, ramGB / 2);
    const r2 = ramGB;
    const r3 = ramGB * 2;
    const s1 = ssdGB <= 256 ? ssdGB : ssdGB / 2;
    const s2 = ssdGB;
    const s3 = ssdGB * 2;
    const fmtSSD = (gb: number) => gb >= 1024 ? `${gb/1024}TB` : `${gb}GB`;
    return [
      { label: `${r1}GB RAM`,  sub: `SSD ${fmtSSD(s1)}`, priceMultiplier: 0.82 },
      { label: `${r2}GB RAM`,  sub: `SSD ${fmtSSD(s2)}`, priceMultiplier: 1 },
      { label: `${r3}GB RAM`,  sub: `SSD ${fmtSSD(s3)}`, priceMultiplier: 1.38 },
    ];
  })();

  // Giá hiển thị theo variant đang chọn
  const selectedStorageVariant = showStorageVariants ? (storageVariants[selStorage] || storageVariants[0]) : null;
  const selectedConfigVariant  = showConfigVariants  ? (configVariants[selStorage]  || configVariants[0])  : null;

  const displayPrice: number = (() => {
    if (showStorageVariants && selectedStorageVariant) return selectedStorageVariant.price;
    if (showConfigVariants  && selectedConfigVariant)  return Math.round(basePrice * selectedConfigVariant.priceMultiplier / 1000) * 1000;
    return basePrice;
  })();
  const displayOldPrice: number | undefined = (() => {
    if (!baseOldPrice) return undefined;
    if (showStorageVariants && selectedStorageVariant) {
      // scale old price by same ratio
      const ratio = selectedStorageVariant.price / basePrice;
      return Math.round(baseOldPrice * ratio / 1000) * 1000;
    }
    if (showConfigVariants && selectedConfigVariant) return Math.round(baseOldPrice * selectedConfigVariant.priceMultiplier / 1000) * 1000;
    return baseOldPrice;
  })();
  const saved = displayOldPrice ? displayOldPrice - displayPrice : 0;

  // Label dung lượng đang chọn (cho hiển thị trong spec table)
  const selectedStorageLabel = selectedStorageVariant?.label || '';
  const selectedVariantLabel = showStorageVariants ? selectedStorageLabel
    : showConfigVariants ? `${selectedConfigVariant?.label} / ${selectedConfigVariant?.sub}`
    : '';

  // Màu đang chọn
  const selectedColorName = product.colors[selColor] || product.colors[0] || '';

  const getDynamicPromoText = () => {
    if ((product as any).customPromo) {
      return { bold: 'Ưu đãi độc quyền', text: ` – ${(product as any).customPromo}` };
    }
    const cat = (product.category || '').toLowerCase();
    if (cat === 'phone') return { bold: 'Giảm 1.000.000đ', text: ' khi mua kèm Đồng hồ thông minh hoặc Tai nghe' };
    if (cat === 'laptop' || cat === 'pc') return { bold: 'Tặng Balo chính hãng', text: ' & Giảm thêm 500k khi mua kèm Chuột không dây' };
    if (cat === 'camera') return { bold: 'Tặng thẻ nhớ 64GB', text: ' & Giảm 30% khi mua kèm phụ kiện Camera' };
    if (cat === 'watch') return { bold: 'Giảm 500.000đ', text: ' khi mua kèm Điện thoại smartphone' };
    if (cat === 'audio') return { bold: 'Tặng 3 tháng Spotify', text: ' & Giảm 10% khi mua kèm Ốp bảo vệ tai nghe' };
    return { bold: 'Giảm đến 20%', text: ' khi mua kèm các phụ kiện công nghệ khác' };
  };

  const dynamicPromo = getDynamicPromoText();

  const promos = [
    { 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="14" rx="2"></rect><path d="M12 5a3 3 0 1 0-3 3"></path><path d="M15 8a3 3 0 1 0-3-3"></path><path d="M12 8v14"></path><path d="M3 15h18"></path></svg>, 
      bold: dynamicPromo.bold, text: dynamicPromo.text, link: true 
    },
    { 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>, 
      bold: 'Trả góp 0%', text: ' qua Visa/Mastercard – đến 12 tháng không lãi', link: true 
    },
    { 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>, 
      bold: 'Thu cũ đổi mới', text: ' – giảm thêm đến 2.000.000đ khi đổi máy cũ', link: true 
    },
    { 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>, 
      bold: 'Bảo hành chính hãng', text: ' 12 tháng tại tất cả cửa hàng HKL', link: false 
    },
  ];

  const commits = [
    { icon: <Truck     size={18}/>, c:'#10b981', title:'Giao hàng miễn phí',   desc:'Toàn quốc, nội thành 2–4 giờ'   },
    { icon: <Shield    size={18}/>, c:'var(--primary)', title:'Bảo hành 12 tháng', desc:'Tại tất cả cửa hàng HKL'          },
    { icon: <RotateCcw size={18}/>, c:'#6366f1', title:'Đổi trả 30 ngày',      desc:'Hoàn tiền 100% nếu lỗi nhà sản xuất' },
    { icon: <Gift      size={18}/>, c:'#f59e0b', title:'Hộp quà miễn phí',     desc:'Đóng gói sang trọng, tặng kèm quà'   },
    { icon: <Tag       size={18}/>, c:'#ec4899', title:'Cam kết giá tốt nhất', desc:'Hoàn tiền nếu nơi khác rẻ hơn'       },
    { icon: <Crown     size={18}/>, c:'#d97706', title:'Ưu đãi thành viên',     desc:'Tích điểm HKL-Member mỗi đơn hàng'  },
  ];

  const submitReview = async () => {
    if (!newReview.trim()) return;
    if (!user) { notify('Vui lòng đăng nhập để gửi đánh giá!', 'error'); setLoginOpen(true); return; }

    // Thêm review optimistic trước
    const tempReview: Review = {
      id: Date.now(), user: user.name, avatar: user.name[0].toUpperCase(),
      rating: newRating, date: 'Vừa xong', text: newReview, helpful: 0,
    };
    setReviews(p => [tempReview, ...p]);
    setNewReview('');

    // Gửi lên API
    const { error } = await reviewApi.create({
      product_id: Number(id),
      rating: newRating,
      comment: tempReview.text,
    });
    if (error) {
      notify('Gửi thất bại: ' + error, 'error');
      setReviews(p => p.filter(r => r.id !== tempReview.id));
    } else {
      notify('Đã gửi đánh giá thành công! ⭐');
    }
  };

  const canReply = user?.role === 'support' || user?.role === 'admin';
  const submitReply = async (reviewId: number) => {
    const t = replyText.trim();
    if (!t) return;
    if (!canReply) { notify('Chỉ tài khoản hỗ trợ mới có thể trả lời bình luận', 'warning'); return; }
    setReplyText('');
    setReplyingTo(null);
    // optimistic
    setReviews(prev => prev.map(r => r.id === reviewId ? {
      ...r,
      replies: [
        ...(r.replies || []),
        { id: `tmp-${Date.now()}`, user: user?.name || 'Hỗ trợ', role: user?.role as any, text: t, date: 'Vừa xong' },
      ],
    } : r));

    const { error } = await reviewApi.reply(reviewId, { text: t });
    if (error) {
      notify('Trả lời thất bại: ' + error, 'error');
      // fallback: reload reviews
      reviewApi.getByProduct(Number(id)).then(({ data }) => {
        if (Array.isArray(data)) {
          const mapped: Review[] = data.map((rr: any) => ({
            id: rr.id,
            user: rr.user_name || 'Ẩn danh',
            avatar: (rr.user_name || 'A')[0].toUpperCase(),
            rating: rr.rating,
            date: new Date(rr.created_at || Date.now()).toLocaleDateString('vi-VN'),
            text: rr.comment || '',
            helpful: rr.helpful_count || 0,
            tags: rr.tags || [],
            replies: Array.isArray(rr.replies) ? rr.replies.map((x: any) => ({
              id: x.id ?? `${rr.id}-${Math.random()}`,
              user: x.user_name || x.user?.name || 'Hỗ trợ',
              role: x.role || 'support',
              text: x.text || x.reply || '',
              date: new Date(x.created_at || Date.now()).toLocaleDateString('vi-VN'),
            })) : [],
          }));
          setReviews(mapped);
        }
      });
    } else {
      notify('✅ Đã trả lời bình luận');
      // refresh to get true id
      if (id) reviewApi.getByProduct(Number(id)).then(({ data }) => {
        if (Array.isArray(data)) {
          const mapped: Review[] = data.map((rr: any) => ({
            id: rr.id,
            user: rr.user_name || 'Ẩn danh',
            avatar: (rr.user_name || 'A')[0].toUpperCase(),
            rating: rr.rating,
            date: new Date(rr.created_at || Date.now()).toLocaleDateString('vi-VN'),
            text: rr.comment || '',
            helpful: rr.helpful_count || 0,
            tags: rr.tags || [],
            replies: Array.isArray(rr.replies) ? rr.replies.map((x: any) => ({
              id: x.id ?? `${rr.id}-${Math.random()}`,
              user: x.user_name || x.user?.name || 'Hỗ trợ',
              role: x.role || 'support',
              text: x.text || x.reply || '',
              date: new Date(x.created_at || Date.now()).toLocaleDateString('vi-VN'),
            })) : [],
          }));
          setReviews(mapped);
        }
      });
    }
  };

  // Danh sách tất cả ảnh của sản phẩm (từ images[] hoặc fallback image đơn)
  const allImages: string[] = (() => {
    if (product.images && product.images.length > 0) return product.images;
    if (product.image) return [product.image];
    return [];
  })();
  const allVideos: string[] = Array.isArray((product as any).videos) ? (product as any).videos : [];
  const mediaItems: ProductMediaItem[] = [
    ...allImages.map(src => ({ type: 'image' as const, src })),
    ...allVideos.map(src => ({ type: 'video' as const, src, thumb: allImages[0] || product.image })),
  ];
  const currentMedia = mediaItems[selMedia] || mediaItems[0] || null;
  const curImgSrc = currentMedia?.type === 'image' ? currentMedia.src : '';
  const hasImage = !!curImgSrc && !imgErr;

  return (
    <>
      <style>{`
        @keyframes fadeInUp { from { opacity:0; transform:translateY(16px);} to { opacity:1; transform:none; } }
        @keyframes shimmer { 0%,100%{opacity:.5} 50%{opacity:1} }
        @keyframes zoomPulse { 0%{transform:scale(1)} 50%{transform:scale(1.03)} 100%{transform:scale(1)} }

        .pd { max-width: 1200px; margin: 0 auto; padding: 24px 20px 80px; animation: fadeInUp .5s ease both; }

        /* —— BREADCRUMB —— */
        .pd-bc { display:flex; align-items:center; gap:6px; font-size:12.5px; margin-bottom:24px; color:var(--text3); flex-wrap:wrap; }
        .pd-bc-link { cursor:pointer; color:var(--text2); font-weight:600; transition:color .15s; }
        .pd-bc-link:hover { color:var(--primary); }

        /* —— MAIN GRID —— */
        .pd-grid { display:grid; grid-template-columns:1fr 460px; gap:28px; margin-bottom:44px; align-items:start; }

        /* ══ IMAGE GALLERY ══ */
        .pd-gallery { display:flex; gap:14px; }

        /* Vertical thumbnails */
        .pd-thumbs-v { display:flex; flex-direction:column; gap:10px; width:76px; flex-shrink:0; }
        .pd-thumb-v {
          width:76px; height:76px; border-radius:12px;
          border:2px solid var(--border); background:#fff;
          display:flex; align-items:center; justify-content:center;
          cursor:pointer; overflow:hidden; transition:all .22s;
          flex-shrink:0; position:relative;
        }
        .pd-thumb-v img { width:82%; height:82%; object-fit:contain; mix-blend-mode:darken; transition:transform .2s; }
        .pd-thumb-v:hover img { transform:scale(1.08); }
        .pd-thumb-v.on { border-color:var(--primary); box-shadow:0 0 0 3px rgba(215,0,24,.12), 0 4px 16px rgba(215,0,24,.18); }
        /* On mobile: gallery column + thumbnails go below main image */
        @media (max-width:960px) {
          .pd-gallery { flex-direction:column-reverse !important; }
          .pd-thumbs-v { order:2; }
        }
        .pd-thumb-v.on::after { content:''; position:absolute; left:0; top:0; right:0; bottom:0; border-radius:10px; background:rgba(215,0,24,.04); }
        .pd-thumb-v-video {
          width:100%; height:100%;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          gap:4px; background:linear-gradient(135deg, #101828, #1f2937);
          color:#fff;
        }
        .pd-thumb-v-video span { font-size:10px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; }

        /* Main image area */
        .pd-img-wrap { flex:1; position:relative; min-width:0; overflow:visible; }
        .pd-img-main {
          width:100%; border-radius:20px;
          border:1.5px solid var(--border);
          background:var(--card);
          overflow:hidden; cursor:zoom-in;
          box-shadow:0 8px 40px rgba(0,0,0,.08);
          position:relative;
        }
        .pd-img-main.is-video {
          background:#000;
          cursor:default;
          height:460px;
          display:flex; align-items:center; justify-content:center;
        }
        .pd-img-main img {
          width:100%; height:auto; display:block;
          transition:transform .5s cubic-bezier(0.2,0.8,0.2,1);
        }
        .pd-img-main:hover img { transform:scale(1.04); }
        .pd-video-main {
          width:100%; height:100%; display:flex; align-items:center; justify-content:center;
          background:#000;
          padding:0;
          box-sizing:border-box;
        }
        .pd-video-main iframe,
        .pd-video-main video {
          width:100%; height:100%; border:none; border-radius:0; background:#000;
          box-shadow:none;
        }
        .pd-video-chip {
          position:absolute; left:14px; bottom:14px; z-index:3;
          display:inline-flex; align-items:center; gap:6px;
          background:rgba(0,0,0,.68); color:#fff;
          padding:7px 12px; border-radius:999px;
          font-size:11px; font-weight:800; backdrop-filter:blur(8px);
        }

        /* Zoom badge */
        .pd-zoom-badge {
          position:absolute; bottom:14px; right:14px;
          background:rgba(0,0,0,.5); color:#fff;
          font-size:10px; font-weight:700; padding:5px 10px;
          border-radius:20px; display:flex; align-items:center; gap:5px;
          backdrop-filter:blur(6px); pointer-events:none;
          opacity:0; transition:opacity .2s;
        }
        .pd-img-main:hover .pd-zoom-badge { opacity:1; }

        /* Badge overlay */
        .pd-badges { position:absolute; top:14px; left:14px; z-index:3; display:flex; flex-direction:column; gap:7px; }
        .pd-badge { display:inline-flex; align-items:center; gap:4px; padding:5px 11px; border-radius:8px; font-size:11px; font-weight:800; letter-spacing:.2px; box-shadow:0 2px 8px rgba(0,0,0,.15); }

        /* Fav button */
        .pd-fav-btn {
          position:absolute; top:14px; right:14px; z-index:3;
          width:40px; height:40px; border-radius:50%;
          background:rgba(255,255,255,.9); border:1.5px solid var(--border);
          display:flex; align-items:center; justify-content:center;
          cursor:pointer; transition:all .2s;
          box-shadow:0 4px 16px rgba(0,0,0,.12);
          backdrop-filter:blur(8px);
        }
        .pd-fav-btn:hover { transform:scale(1.1); box-shadow:0 6px 20px rgba(215,0,24,.25); }

        /* Nav arrows */
        .pd-img-nav {
          position:absolute; top:50%; transform:translateY(-50%);
          width:36px; height:36px; border-radius:50%;
          background:rgba(255,255,255,.9); border:1.5px solid var(--border);
          display:flex; align-items:center; justify-content:center;
          cursor:pointer; z-index:3; transition:all .2s;
          box-shadow:0 2px 12px rgba(0,0,0,.12); backdrop-filter:blur(6px);
          font-size:16px; font-weight:700; color:var(--text); user-select:none;
        }
        .pd-img-nav:hover { background:#fff; box-shadow:0 4px 18px rgba(215,0,24,.18); color:var(--primary); }
        .pd-img-nav.prev { left:-18px; }
        .pd-img-nav.next { right:-18px; }
        .pd-img-nav:disabled { opacity:.3; cursor:default; }
        @media (max-width:768px) {
          .pd-img-nav.prev { left:8px; }
          .pd-img-nav.next { right:8px; }
        }

        /* Dot indicators */
        .pd-dots { display:flex; gap:6px; justify-content:center; margin-top:14px; }
        .pd-dot { width:7px; height:7px; border-radius:50%; background:var(--border); transition:all .2s; cursor:pointer; }
        .pd-dot.on { background:var(--primary); width:20px; border-radius:4px; }

        /* Mini trust badges below gallery */
        .pd-trust { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-top:16px; }
        .pd-trust-item {
          display:flex; flex-direction:column; align-items:center; gap:6px;
          padding:14px 8px; background:var(--card);
          border:1.5px solid var(--border); border-radius:14px;
          text-align:center; transition:all .2s;
        }
        .pd-trust-item:hover { border-color:var(--primary); transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,.07); }

        /* ══ RIGHT PANEL ══ */
        .pd-panel {
          background:var(--card); border:1.5px solid var(--border);
          border-radius:22px; position:sticky; top:84px;
          box-shadow:0 16px 60px rgba(0,0,0,.09); overflow:hidden;
        }
        .pd-panel-inner { padding:26px; display:flex; flex-direction:column; gap:18px; }
        .pd-divider { height:1px; background:var(--border); margin:0 -26px; }

        /* Brand badge */
        .pd-brand-pill {
          background:linear-gradient(135deg,var(--primary),#f97316);
          color:#fff; border-radius:8px;
          padding:4px 14px; font-size:11px; font-weight:900;
          text-transform:uppercase; letter-spacing:1px;
          box-shadow:0 3px 10px rgba(215,0,24,.3);
        }

        /* Price area */
        .pd-price-area {
          background:linear-gradient(135deg,rgba(215,0,24,.05),rgba(249,115,22,.03));
          border:1.5px solid rgba(215,0,24,.15); border-radius:16px; padding:18px 20px;
        }
        .pd-price-main { font-size:34px; font-weight:900; color:var(--primary); letter-spacing:-1.5px; line-height:1; }

        /* Variant chips */
        .pd-chip {
          padding:9px 18px; border-radius:10px;
          border:1.5px solid var(--border); background:var(--card2);
          font-size:13px; font-weight:600; cursor:pointer;
          transition:all .18s; color:var(--text2);
        }
        .pd-chip:hover { border-color:var(--primary); color:var(--primary); }
        .pd-chip.on { background:var(--primary-bg); border-color:var(--primary); color:var(--primary); font-weight:800; box-shadow:0 2px 10px rgba(215,0,24,.14); }

        /* Promo box */
        .pd-promo { background:var(--card2); border:1px solid var(--border); border-radius:14px; padding:14px 16px; }
        .pd-promo-row { display:flex; align-items:flex-start; gap:10px; padding:8px 0; }
        .pd-promo-row + .pd-promo-row { border-top:1px dashed var(--border); }

        /* CTA Buttons */
        .pd-cta-group { display:flex; gap:10px; }
        @media (max-width:480px) {
          .pd-cta-group { gap:8px; }
        }
        .pd-cta-cart {
          flex:1; padding:15px; border-radius:14px;
          border:2px solid var(--primary); background:var(--primary-bg);
          color:var(--primary); font-size:14px; font-weight:800;
          cursor:pointer; display:flex; align-items:center;
          justify-content:center; gap:8px; transition:all .22s;
        }
        .pd-cta-cart:hover { background:var(--primary); color:#fff; transform:translateY(-1px); box-shadow:0 8px 24px rgba(215,0,24,.25); }
        .pd-cta-buy {
          flex:1.6; padding:15px; border-radius:14px; border:none;
          background:linear-gradient(135deg,var(--primary) 0%,#f97316 100%);
          color:#fff; font-size:14px; font-weight:800;
          cursor:pointer; display:flex; align-items:center;
          justify-content:center; gap:8px; transition:all .22s;
          box-shadow:0 8px 24px rgba(215,0,24,.35);
        }
        .pd-cta-buy:hover { transform:translateY(-2px); box-shadow:0 14px 36px rgba(215,0,24,.45); }
        .pd-cta-buy:active { transform:translateY(0); }

        /* Qty */
        .pd-qty { display:flex; align-items:center; border:1.5px solid var(--border); border-radius:12px; overflow:hidden; }
        .pd-qty-btn { width:40px; height:42px; background:var(--card2); border:none; cursor:pointer; font-size:20px; color:var(--text); transition:background .15s; }
        .pd-qty-btn:hover { background:var(--primary-bg); color:var(--primary); }
        .pd-qty-n { width:50px; text-align:center; font-size:16px; font-weight:900; border-left:1px solid var(--border); border-right:1px solid var(--border); }

        /* Tabs */
        .pd-tabs { display:flex; background:var(--card); border:1.5px solid var(--border); border-radius:16px; padding:5px; gap:4px; overflow-x:auto; scrollbar-width:none; margin-bottom:24px; }
        .pd-tabs::-webkit-scrollbar { display:none; }
        .pd-tab { flex-shrink:0; padding:10px 22px; border-radius:11px; border:none; background:transparent; cursor:pointer; font-size:13px; font-weight:600; color:var(--text2); transition:all .2s; white-space:nowrap; }
        .pd-tab.on { background:var(--primary); color:#fff; box-shadow:0 4px 16px rgba(215,0,24,.3); }
        .pd-tab:hover:not(.on) { background:var(--hover); color:var(--text); }

        /* Spec table */
        .pd-spec { display:flex; padding:14px 24px; align-items:flex-start; gap:12px; }
        .pd-spec:nth-child(even) { background:var(--card2); }
        .pd-spec-k { width:200px; flex-shrink:0; font-size:12px; font-weight:700; color:var(--text3); text-transform:uppercase; letter-spacing:.6px; padding-top:2px; }
        .pd-spec-v { font-size:14px; font-weight:500; color:var(--text); line-height:1.6; }

        /* Commit grid */
        .pd-commit-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:14px; margin-bottom:32px; }

        /* Responsive */
        @media (max-width:960px) {
          .pd-grid { display:flex !important; flex-direction:column !important; gap:22px !important; }
          .pd-panel { position:static !important; width:100% !important; }
          .pd-thumbs-v { flex-direction:row !important; width:100% !important; flex-wrap:nowrap !important; overflow-x:auto !important; scrollbar-width:none !important; }
          .pd-thumbs-v::-webkit-scrollbar { display:none !important; }
          .pd-gallery { flex-direction:column-reverse !important; width:100% !important; }
          .pd-thumb-v { width:64px !important; height:64px !important; }
          .pd-commit-grid { grid-template-columns:repeat(2,1fr) !important; }
        }
        @media (max-width:768px) {
          .pd { padding:14px 12px 60px; }
          .pd-bc { font-size:11px; margin-bottom:16px; }
          .pd-panel-inner { padding:20px 16px; }
          .pd-price-main { font-size:28px; }
          .pd-img-main { border-radius:16px; }
          .pd-img-nav.prev { left:6px; }
          .pd-img-nav.next { right:6px; }
          .pd-tabs { border-radius:12px; padding:4px; }
          .pd-tab { padding:9px 16px; font-size:12px; }
          .pd-spec-k { width:130px; font-size:11px; }
          .pd-trust { grid-template-columns:1fr 1fr 1fr; gap:8px; }
          .pd-promo { padding:12px 14px; }
        }
        @media (max-width:640px) {
          .pd { padding:12px 14px 56px; }
          .pd-panel-inner { padding:16px 14px; }
          .pd-price-main { font-size:26px; }
          .pd-img-main { min-height:260px; border-radius:14px; }
          .pd-commit-grid { grid-template-columns:1fr; gap:10px; }
          .pd-trust { grid-template-columns:1fr; gap:6px; }
          .pd-trust-item { flex-direction:row; padding:10px 14px; text-align:left; }
          .pd-cta-cart, .pd-cta-buy { font-size:13px; padding:13px; border-radius:12px; }
          .pd-spec { flex-direction:column; gap:4px; padding:10px 14px; }
          .pd-spec-k { width:100%; }
          .pd-badges { top:10px; left:10px; }
          .pd-fav-btn { top:10px; right:10px; }
          .pd-bc { overflow-x:auto; flex-wrap:nowrap; scrollbar-width:none; -ms-overflow-style:none; }
          .pd-bc::-webkit-scrollbar { display:none; }
          .pd-bc span { white-space:nowrap; flex-shrink:0; }
        }
        @media (max-width:480px) {
          .pd { padding:10px 10px 50px; }
          .pd-bc { font-size:10px; }
          .pd-price-main { font-size:24px; }
          .pd-panel-inner { padding:14px 12px; }
          .pd-thumb-v { width:52px !important; height:52px !important; }
          .pd-tab { padding:8px 12px; font-size:11px; }
          .pd-chip { padding:8px 12px; font-size:12px; }
          .pd-promo { padding:10px 12px; }
          .pd-promo-row { gap:8px; padding:6px 0; }
        }

        /* ── Uiverse Star Rating ── */
        .uv-radio { display:flex; flex-direction:row-reverse; justify-content:flex-end; gap:6px; }
        .uv-radio > input { position:absolute; appearance:none; }
        .uv-radio > label {
          cursor:pointer; font-size:28px; position:relative;
          display:inline-block; transition:transform .3s ease;
        }
        .uv-radio > label > svg { fill:#ccc; transition:fill .3s ease; }
        .uv-radio > label::before,
        .uv-radio > label::after {
          content:""; position:absolute;
          width:5px; height:5px;
          background-color:#ff9e0b;
          border-radius:50%; opacity:0; transform:scale(0);
          transition: transform .4s ease, opacity .4s ease;
        }
        .uv-radio > label::before { top:-12px; left:50%; transform:translateX(-50%) scale(0); }
        .uv-radio > label::after  { bottom:-12px; left:50%; transform:translateX(-50%) scale(0); }
        .uv-radio > label:hover::before,
        .uv-radio > label:hover::after { opacity:1; transform:translateX(-50%) scale(1.5); }
        /* hover: sáng sao đang trỏ + tất cả sao trước (~ sibling trong row-reverse) */
        .uv-radio > label:hover > svg,
        .uv-radio > label:hover ~ label > svg {
          fill:#ff9e0b !important;
          filter:drop-shadow(0 0 10px rgba(255,158,11,.85)) !important;
        }
        .uv-radio > label:hover { transform:scale(1.2); }
        /* checked: giữ lit sau khi click */
        .uv-radio > input:checked + label > svg,
        .uv-radio > input:checked ~ label > svg {
          fill:#ffa723;
          filter:drop-shadow(0 0 8px rgba(255,158,11,.7));
        }
        @keyframes uv-pulse {
          0%   { transform:scale(1); }
          100% { transform:scale(1.15); }
        }
        @keyframes uv-shimmer {
          0%   { filter:drop-shadow(0 0 8px rgba(255,158,11,.5)); }
          100% { filter:drop-shadow(0 0 18px rgba(255,158,11,1)); }
        }
      `}</style>

      <div className="pd">

        {/* Breadcrumb */}
        <nav className="pd-bc">
          <span className="pd-bc-link" onClick={() => navigate('/')}>Trang chủ</span>
          <ChevronRight size={11} />
          <span className="pd-bc-link" onClick={() => navigate('/category')}>Sản phẩm</span>
          <ChevronRight size={11} />
          <span className="pd-bc-link" onClick={() => navigate(`/category?cat=${product.category}`)}>
            {(() => {
              switch ((product.category || '').toLowerCase()) {
                case 'phone': return 'Điện thoại';
                case 'laptop': return 'Laptop';
                case 'tablet': return 'Máy tính bảng';
                case 'audio': return 'Âm thanh';
                case 'watch': return 'Đồng hồ';
                case 'pc': return 'Máy tính để bàn';
                case 'camera': return 'Máy ảnh';
                case 'accessory': return 'Phụ kiện';
                default: return product.category;
              }
            })()}
          </span>
          <ChevronRight size={11} />
          <span style={{ color:'var(--text)', fontWeight:700, maxWidth:280, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{product.name}</span>
        </nav>

        {/* ══ MAIN GRID ══ */}
        <div className="pd-grid">

          {/* ─── LEFT: Image Gallery ─── */}
          <div>
            <div className="pd-gallery">

              {/* Vertical thumbnails — chỉ hiện khi có >= 2 ảnh */}
              {mediaItems.length > 1 && (
                <div className="pd-thumbs-v">
                  {mediaItems.map((item, i) => (
                    <div
                      key={i}
                      className={`pd-thumb-v ${selMedia === i ? 'on' : ''}`}
                      onClick={() => { setSelMedia(i); setImgErr(false); }}
                      title={item.type === 'video' ? `Video ${i + 1}` : `Ảnh ${i + 1}`}
                    >
                      {item.type === 'image' ? (
                        <img src={item.src} alt={`${product.name} ảnh ${i + 1}`} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      ) : (
                        <div className="pd-thumb-v-video">
                          <Play size={18} fill="currentColor" />
                          <span>Video</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Main image */}
              <div className="pd-img-wrap">
                {/* Badges */}
                <div className="pd-badges">
                  {product.isSale && product.salePercent && (
                    <span className="pd-badge" style={{ background:'var(--primary)', color:'#fff' }}>-{product.salePercent}%</span>
                  )}
                  {product.isNew && <span className="pd-badge" style={{ background:'#10b981', color:'#fff' }}>✨ Mới</span>}
                  {product.isHot && <span className="pd-badge" style={{ background:'linear-gradient(135deg,#f59e0b,#ef4444)', color:'#fff' }}>🔥 Hot</span>}
                </div>

                {/* Fav button */}
                <button
                  className="pd-fav-btn"
                  onClick={() => { if (!user) { setLoginOpen(true); return; } toggleFavorite(product); }}
                >
                  <Heart size={18} fill={fav ? 'var(--primary)' : 'none'} color={fav ? 'var(--primary)' : 'var(--text3)'} />
                </button>

                {/* Nav arrows — chỉ hiện khi có nhiều ảnh */}
                {mediaItems.length > 1 && (
                  <>
                    <button
                      className="pd-img-nav prev"
                      disabled={selMedia === 0}
                      onClick={() => { setSelMedia(i => Math.max(0, i - 1)); setImgErr(false); }}
                    >‹</button>
                    <button
                      className="pd-img-nav next"
                      disabled={selMedia === mediaItems.length - 1}
                      onClick={() => { setSelMedia(i => Math.min(mediaItems.length - 1, i + 1)); setImgErr(false); }}
                    >›</button>
                  </>
                )}

                <div className={`pd-img-main ${currentMedia?.type === 'video' ? 'is-video' : ''}`}>
                  {currentMedia?.type === 'video' ? (
                    <div className="pd-video-main">
                      {isEmbedVideo(currentMedia.src) ? (
                        <iframe
                          src={currentMedia.src + (currentMedia.src.includes('?') ? '&' : '?') + 'autoplay=1&mute=1'}
                          title={`${product.name} video`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <video controls autoPlay muted playsInline preload="metadata" poster={currentMedia.thumb}>
                          <source src={currentMedia.src} />
                        </video>
                      )}
                    </div>
                  ) : hasImage ? (
                    <img src={curImgSrc} alt={product.name} onError={() => setImgErr(true)} />
                  ) : (
                    <ProductImagePlaceholder name={product.name} />
                  )}
                  {currentMedia?.type === 'image' ? (
                    <div className="pd-zoom-badge">
                      <Camera size={11} /> Di chuột để phóng to
                    </div>
                  ) : (
                    <div className="pd-video-chip">
                      <Play size={12} fill="currentColor" /> Video giới thiệu
                    </div>
                  )}
                </div>

                {/* Dot indicators */}
                {mediaItems.length > 1 && (
                  <div className="pd-dots">
                    {mediaItems.map((_, i) => (
                      <div
                        key={i}
                        className={`pd-dot ${selMedia === i ? 'on' : ''}`}
                        onClick={() => { setSelMedia(i); setImgErr(false); }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Trust badges */}
            <div className="pd-trust">
              {[
                { 
                  icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>, 
                  label: 'Hàng chính hãng', sub: 'Bảo đảm 100%' 
                },
                { 
                  icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>, 
                  label: 'Giao nhanh 2–4h', sub: 'Nội thành' 
                },
                { 
                  icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v6h6"></path><path d="M21 12A9 9 0 0 0 6 5.3L3 8"></path><path d="M21 22v-6h-6"></path><path d="M3 12a9 9 0 0 0 15 6.7l3-2.7"></path></svg>, 
                  label: 'Đổi trả 30 ngày', sub: 'Hoàn tiền đủ' 
                },
              ].map(c => (
                <div key={c.label} className="pd-trust-item">
                  <span style={{ fontSize:24 }}>{c.icon}</span>
                  <span style={{ fontSize:11, fontWeight:800, color:'var(--text)', lineHeight:1.3 }}>{c.label}</span>
                  <span style={{ fontSize:10, color:'var(--text3)' }}>{c.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ─── RIGHT: Buy Panel ─── */}
          <div className="pd-panel">
            <div className="pd-panel-inner">

              {/* Brand + Stock */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8 }}>
                <span className="pd-brand-pill">{product.brand}</span>
                {product.stock > 0
                  ? <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'#10b981', fontWeight:800 }}>
                      <CheckCircle size={14} /> Còn hàng ({product.stock})
                    </span>
                  : <span style={{ fontSize:12, color:'var(--text3)', fontWeight:800 }}>Hết hàng</span>
                }
              </div>

              {/* Title */}
              <h1 style={{ fontSize:20, fontWeight:900, margin:0, lineHeight:1.45, letterSpacing:-.5, color:'var(--text)' }}>{product.name}</h1>

              {/* Rating */}
              <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                <div style={{ display:'flex', gap:2 }}>
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} size={14}
                      fill={i <= product.rating ? '#f59e0b' : 'none'}
                      color={i <= product.rating ? '#f59e0b' : '#d4d4d8'}
                    />
                  ))}
                </div>
                <span style={{ fontSize:13, fontWeight:900, color:'#f59e0b' }}>{product.rating}.0</span>
                <span style={{ fontSize:12, color:'var(--text3)' }}>({product.reviews} đánh giá)</span>
                {product.sales && product.sales > 0 ? (
                  <span style={{
                    marginLeft:'auto', fontSize:11, color:'var(--text2)', fontWeight:700,
                    background:'var(--card2)', border:'1px solid var(--border)',
                    padding:'3px 10px', borderRadius:20, letterSpacing:.2
                  }}>🔥 Đã bán {product.sales}</span>
                ) : null}
              </div>

              <div className="pd-divider" />

              {/* Price */}
              <div className="pd-price-area">
                <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginBottom:8 }}>
                  <span className="pd-price-main">{formatPrice(displayPrice)}</span>
                  {product.salePercent && (
                    <span style={{
                      background:'linear-gradient(135deg,var(--primary),#f97316)',
                      color:'#fff', fontSize:12, fontWeight:900,
                      padding:'4px 10px', borderRadius:8,
                      boxShadow:'0 3px 10px rgba(215,0,24,.28)'
                    }}>-{product.salePercent}%</span>
                  )}
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  {displayOldPrice && (
                    <span style={{ fontSize:14, textDecoration:'line-through', color:'var(--text3)', fontWeight:500 }}>
                      {formatPrice(displayOldPrice)}
                    </span>
                  )}
                  {saved > 0 && (
                    <span style={{
                      fontSize:12, fontWeight:800, color:'#10b981',
                      background:'rgba(16,185,129,.12)', padding:'3px 10px',
                      borderRadius:8, border:'1px solid rgba(16,185,129,.2)'
                    }}>✓ Tiết kiệm {formatPrice(saved)}</span>
                  )}
                </div>
              </div>

              {/* Storage (chỉ điện thoại / tablet) */}
              {showStorageVariants && storageVariants.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: .7, marginBottom: 10 }}>
                    Dung lượng — <span style={{ color: 'var(--primary)', textTransform: 'none', letterSpacing: 0 }}>{selectedStorageLabel}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {storageVariants.map((v, i) => (
                      <button
                        key={v.label}
                        className={`pd-chip ${selStorage === i ? 'on' : ''}`}
                        onClick={() => setSelStorage(i)}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '8px 16px' }}
                      >
                        <span style={{ fontWeight: 800 }}>{v.label}</span>
                        <span style={{ fontSize: 11, opacity: 0.75, fontWeight: 600 }}>{formatPrice(v.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Cấu hình (chỉ laptop / PC) */}
              {showConfigVariants && configVariants.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: .7, marginBottom: 10 }}>
                    Cấu hình — <span style={{ color: 'var(--primary)', textTransform: 'none', letterSpacing: 0 }}>{selectedVariantLabel}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {configVariants.map((v, i) => {
                      const vPrice = Math.round(basePrice * v.priceMultiplier / 1000) * 1000;
                      return (
                        <button
                          key={v.label + v.sub}
                          className={`pd-chip ${selStorage === i ? 'on' : ''}`}
                          onClick={() => setSelStorage(i)}
                          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '8px 16px' }}
                        >
                          <span style={{ fontWeight: 800 }}>{v.label}</span>
                          <span style={{ fontSize: 11, opacity: 0.8, fontWeight: 600 }}>{v.sub}</span>
                          <span style={{ fontSize: 11, opacity: 0.7, fontWeight: 600 }}>{formatPrice(vPrice)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Màu sắc (không hiện với laptop/PC) */}
              {showColors && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: .7, marginBottom: 10 }}>
                    Màu sắc — <span style={{ color: 'var(--primary)', textTransform: 'none', letterSpacing: 0, fontWeight: 800 }}>{selectedColorName}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {product.colors.map((c, i) => (
                      <button
                        key={i}
                        className={`pd-chip ${selColor === i ? 'on' : ''}`}
                        onClick={() => setSelColor(i)}
                        title={c}
                      >{c}</button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pd-divider" />

              {/* Promotions */}
              <div className="pd-promo">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 7, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Tag size={13} color="#fff" />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800 }}>Khuyến mãi đặc biệt</span>
                </div>
                {promos.map((p, i) => (
                  <div key={i} className="pd-promo-row">
                    <span style={{ fontSize: 16, flexShrink: 0, marginTop: 2 }}>{p.icon}</span>
                    <span style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text)' }}>
                      <b>{p.bold}</b>{p.text}
                      {p.link && <span style={{ color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', marginLeft: 4 }} onClick={() => notify('Vui lòng chat với nhân viên hỗ trợ để biết thêm chi tiết về chương trình khuyến mãi này.', 'info')}>xem chi tiết →</span>}
                    </span>
                  </div>
                ))}
              </div>

              {/* Installment */}
              <div style={{
                background:'linear-gradient(135deg,#1e3a8a,#2563eb)',
                borderRadius:14, padding:'14px 18px',
                display:'flex', alignItems:'center', justifyContent:'space-between', gap:12,
                boxShadow:'0 8px 24px rgba(37,99,235,.3)',
              }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:900, color:'#fff', letterSpacing:-.2 }}>💳 Trả góp 0% — Phí 0đ</div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,.7)', marginTop:4 }}>Qua Visa, Mastercard, JCB • 3–24 tháng</div>
                </div>
                <div style={{ display:'flex', gap:5 }}>
                  {['VISA','MC','JCB'].map(c => (
                    <div key={c} style={{
                      background:'rgba(255,255,255,.15)', backdropFilter:'blur(4px)',
                      border:'1px solid rgba(255,255,255,.3)',
                      borderRadius:6, padding:'4px 8px',
                      fontSize:9, fontWeight:900, color:'#fff', letterSpacing:.5
                    }}>{c}</div>
                  ))}
                </div>
              </div>

              <div className="pd-divider" />

              {/* Qty + stock indicator */}
              {(() => {
                const currentStock = liveStock !== null ? liveStock : (product.stock ?? 99);
                const isOutOfStock = currentStock === 0;
                const isLowStock = currentStock > 0 && currentStock <= 5;
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', flexShrink: 0 }}>Số lượng</span>
                    <div className="pd-qty" style={{ opacity: isOutOfStock ? 0.4 : 1 }}>
                      <button className="pd-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))} disabled={isOutOfStock}>−</button>
                      <span className="pd-qty-n">{qty}</span>
                      <button className="pd-qty-btn"
                        onClick={() => setQty(q => Math.min(currentStock, q + 1))}
                        disabled={isOutOfStock || qty >= currentStock}>+</button>
                    </div>
                    {isOutOfStock
                      ? <span style={{ fontSize: 12, color: '#ef4444', fontWeight: 800 }}>⚠ Hết hàng</span>
                      : isLowStock
                      ? <span style={{ fontSize: 12, color: '#f59e0b', fontWeight: 700 }}>🔥 Chỉ còn {currentStock} sản phẩm!</span>
                      : <span style={{ fontSize: 11, color: 'var(--text3)' }}>Còn {currentStock} sản phẩm</span>
                    }
                  </div>
                );
              })()}

              {/* CTA Buttons */}
              {(() => {
                const currentStock = liveStock !== null ? liveStock : (product.stock ?? 99);
                const isOutOfStock = currentStock === 0;
                return (
                  <div className="pd-cta-group">
                    <button
                      className="pd-cta-cart"
                      disabled={isOutOfStock}
                      style={{ opacity: isOutOfStock ? 0.5 : 1, cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}
                      onClick={() => {
                        if (!user) { setLoginOpen(true); notify('Vui lòng đăng nhập', 'warning'); return; }
                        addToCart({
                          ...product,
                          price: displayPrice,
                          oldPrice: displayOldPrice,
                          name: `${product.name}${selectedVariantLabel ? ' – ' + selectedVariantLabel : ''}${selectedColorName ? ' – ' + selectedColorName : ''}`,
                          selectedColor: selectedColorName,
                        } as any, qty);
                      }}
                    ><ShoppingCart size={16} /> {isOutOfStock ? 'Hết hàng' : 'Thêm giỏ'}</button>
                    <button
                      className="pd-cta-buy"
                      disabled={isOutOfStock}
                      style={{ opacity: isOutOfStock ? 0.5 : 1, cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}
                      onClick={() => {
                        if (!user) { setLoginOpen(true); notify('Vui lòng đăng nhập', 'warning'); return; }
                        addToCart({
                          ...product,
                          price: displayPrice,
                          oldPrice: displayOldPrice,
                          name: `${product.name}${selectedVariantLabel ? ' – ' + selectedVariantLabel : ''}${selectedColorName ? ' – ' + selectedColorName : ''}`,
                          selectedColor: selectedColorName,
                        } as any, qty);
                        navigate('/checkout');
                      }}
                    ><Zap size={16} fill="#fff" /> {isOutOfStock ? 'Tạm hết' : 'Mua ngay'}</button>
                  </div>
                );
              })()}

              <div className="pd-divider" />

              {/* Delivery */}
              <div style={{
                display:'flex', alignItems:'center', gap:12,
                background:'rgba(16,185,129,.07)', border:'1px solid rgba(16,185,129,.2)',
                borderRadius:12, padding:'11px 14px'
              }}>
                <div style={{
                  width:36, height:36, borderRadius:10,
                  background:'rgba(16,185,129,.15)', border:'1px solid rgba(16,185,129,.25)',
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0
                }}>
                  <Truck size={17} color="#10b981" />
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:800, color:'var(--text)' }}>Giao hàng miễn phí</div>
                  <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>Nội thành 2–4h · Toàn quốc dự kiến ngày mai</div>
                </div>
                <span style={{
                  marginLeft:'auto', fontSize:11, fontWeight:800,
                  color:'#10b981', background:'rgba(16,185,129,.12)',
                  padding:'3px 10px', borderRadius:20, flexShrink:0
                }}>FREE</span>
              </div>

              {/* Member/Student discount */}
              {(product.memberDiscount || product.studentDiscount) && (
                <>
                  <div className="pd-divider" />
                  <div style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 12, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {product.memberDiscount && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                        <Crown size={14} color="var(--primary)" />
                        <span><b style={{ color: 'var(--primary)' }}>HKL-Member</b> giảm thêm <b style={{ color: 'var(--primary)' }}>{formatPrice(product.memberDiscount)}</b></span>
                      </div>
                    )}
                    {product.studentDiscount && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                        <GraduationCap size={14} color="#10b981" />
                        <span><b style={{ color: '#10b981' }}>HKL-Student</b> giảm thêm <b style={{ color: '#10b981' }}>500.000đ</b></span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ══ TABS ══ */}
        <div className="pd-tabs">
          {[
            { id: 'specs' as const,  label: 'Thông số kỹ thuật'   },
            { id: 'commit' as const, label: 'Cam kết & Chính sách' },
            { id: 'reviews' as const,label: `Đánh giá (${reviews.length})`    },
            { id: 'acc' as const,    label: 'Phụ kiện mua kèm'     },
          ].map(t => (
            <button key={t.id} className={`pd-tab ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>

        {/* ── SPECS ── */}
        {tab === 'specs' && (
          <div className="animate-fadeIn" style={{ background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:20, overflow:'hidden', marginBottom:32, boxShadow:'0 8px 40px rgba(0,0,0,.06)' }}>
            {/* Header */}
            <div style={{ padding:'16px 24px', background:'linear-gradient(135deg,var(--card2),var(--card))', borderBottom:'1.5px solid var(--border)', display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:4, height:22, background:'linear-gradient(180deg,var(--primary),#f97316)', borderRadius:3 }} />
              <span style={{ fontWeight:900, fontSize:15, letterSpacing:-.3 }}>Thông số kỹ thuật chi tiết</span>
              <span style={{ marginLeft:'auto', fontSize:11, color:'var(--text3)', background:'var(--hover)', padding:'3px 10px', borderRadius:20 }}>{Object.keys(product.specs).length} mục</span>
            </div>
            {Object.entries(product.specs).length > 0 ? Object.entries(product.specs)
              .filter(([k]) => k !== 'storage_variants') // ẩn mảng JSON thô
              .map(([k, v], i) => {
                // Hiện "Bộ nhớ trong" theo variant đang chọn
                const displayVal = (k === 'Bộ nhớ trong' || k === 'Bộ nhớ' || k === 'ROM')
                  && selectedStorageLabel
                  ? selectedStorageLabel
                  : String(v);
                return (
                  <div key={k} className="pd-spec" style={{ background: i % 2 === 0 ? 'transparent' : 'var(--card2)', borderBottom:'1px solid var(--border)', transition:'background .15s' }}>
                    <span className="pd-spec-k">{k}</span>
                    <span className="pd-spec-v">{displayVal}</span>
                  </div>
                );
              }) : (
              <div style={{ padding:'40px', textAlign:'center', color:'var(--text3)' }}>
                <Package size={36} style={{ marginBottom:12, opacity:.3 }} />
                <div style={{ fontSize:14, fontWeight:600 }}>Chưa có thông số kỹ thuật</div>
              </div>
            )}
            {product.description && (
              <div style={{ padding:'20px 24px', borderTop:'1.5px solid var(--border)', background:'var(--card2)' }}>
                <div style={{ fontWeight:900, marginBottom:10, fontSize:14, display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ fontSize:16 }}>📝</span> Mô tả sản phẩm
                </div>
                <div style={{ fontSize:14, lineHeight:1.9, color:'var(--text2)' }}>{product.description}</div>
              </div>
            )}
          </div>
        )}

        {/* ── COMMIT ── */}
        {tab === 'commit' && (
          <div className="animate-fadeIn pd-commit-grid" style={{ marginBottom:32 }}>
            {commits.map((c, i) => (
              <div key={i} style={{
                display:'flex', alignItems:'flex-start', gap:16,
                padding:'22px 20px', background:'var(--card)',
                border:'1.5px solid var(--border)', borderRadius:20,
                transition:'all .22s', cursor:'default',
                boxShadow:'0 2px 12px rgba(0,0,0,.04)',
                animation:`fadeInUp .4s ease ${i*.07}s both`,
              }}
                onMouseEnter={e => { const d=e.currentTarget as HTMLDivElement; d.style.transform='translateY(-3px)'; d.style.boxShadow=`0 12px 32px ${c.c}20`; d.style.borderColor=`${c.c}50`; }}
                onMouseLeave={e => { const d=e.currentTarget as HTMLDivElement; d.style.transform=''; d.style.boxShadow='0 2px 12px rgba(0,0,0,.04)'; d.style.borderColor=''; }}
              >
                <div style={{
                  width:52, height:52, borderRadius:16, flexShrink:0,
                  background:`linear-gradient(135deg,${c.c}22,${c.c}10)`,
                  border:`1.5px solid ${c.c}35`,
                  display:'flex', alignItems:'center', justifyContent:'center', color:c.c,
                  boxShadow:`0 4px 14px ${c.c}25`,
                }}>
                  {c.icon}
                </div>
                <div>
                  <div style={{ fontWeight:900, fontSize:14, marginBottom:6, color:'var(--text)' }}>{c.title}</div>
                  <div style={{ fontSize:12.5, color:'var(--text3)', lineHeight:1.6 }}>{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── REVIEWS ── */}
        {tab === 'reviews' && (
          <div className="animate-fadeIn" style={{ marginBottom:32 }}>
            {/* Rating overview — tính từ dữ liệu thật */}
            {(() => {
              const total = reviews.length;
              const avgRating = total > 0
                ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / total) * 10) / 10
                : 0;
              const dist = [5,4,3,2,1].map(s => ({
                star: s,
                count: reviews.filter(r => r.rating === s).length,
                pct: total > 0 ? Math.round(reviews.filter(r => r.rating === s).length / total * 100) : 0,
              }));
              return (
                <div style={{
                  background:'var(--card)', border:'1.5px solid var(--border)',
                  borderRadius:20, padding:'28px 24px', marginBottom:16,
                  display:'flex', gap:40, alignItems:'center', flexWrap:'wrap',
                  boxShadow:'0 4px 20px rgba(0,0,0,.05)'
                }}>
                  <div style={{ textAlign:'center', minWidth:110 }}>
                    <div style={{ fontSize:60, fontWeight:900, color:'#f59e0b', lineHeight:1, letterSpacing:-2 }}>
                      {total > 0 ? avgRating.toFixed(1) : '—'}
                    </div>
                    <div style={{ display:'flex', gap:3, justifyContent:'center', margin:'10px 0 6px' }}>
                      {[1,2,3,4,5].map(i => <Star key={i} size={16} fill={i<=Math.round(avgRating)?'#f59e0b':'none'} color={i<=Math.round(avgRating)?'#f59e0b':'#d4d4d8'} />)}
                    </div>
                    <div style={{ fontSize:12, color:'var(--text3)', fontWeight:700 }}>{total} đánh giá</div>
                  </div>
                  <div style={{ flex:1, minWidth:200 }}>
                    {dist.map(({ star, pct }) => (
                      <div key={star} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:9 }}>
                        <span style={{ fontSize:12, width:8, fontWeight:800, color:'var(--text2)' }}>{star}</span>
                        <Star size={11} fill="#f59e0b" color="#f59e0b" />
                        <div style={{ flex:1, height:8, background:'var(--card2)', borderRadius:6, overflow:'hidden' }}>
                          <div style={{
                            width:`${pct}%`, height:'100%',
                            background:'linear-gradient(90deg,#f59e0b,#f97316)', borderRadius:6,
                            transition:'width .8s ease'
                          }} />
                        </div>
                        <span style={{ fontSize:11, color:'var(--text3)', width:34, textAlign:'right', fontWeight:600 }}>{pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Write review */}
            <div style={{ background:'var(--card)', border:'1.5px solid var(--border)', borderRadius:20, padding:'22px 24px', marginBottom:16, boxShadow:'0 4px 20px rgba(0,0,0,.04)' }}>
              <div style={{ fontWeight:900, marginBottom:16, fontSize:15, display:'flex', alignItems:'center', gap:8 }}>
                <span style={{ fontSize:18 }}>✍️</span> Chia sẻ nhận xét của bạn
              </div>
              <div style={{ display:'flex', gap:4, marginBottom:16, alignItems:'center' }}>
                <span style={{ fontSize:13, color:'var(--text2)', marginRight:6, fontWeight:600 }}>Chất lượng:</span>
                <div className="uv-radio">
                  {[5,4,3,2,1].map(s => (
                    <>
                      <input
                        key={`inp-${s}`}
                        value={s}
                        name="pd-rating"
                        type="radio"
                        id={`pd-rating-${s}`}
                        checked={newRating === s}
                        onChange={() => setNewRating(s)}
                      />
                      <label key={`lbl-${s}`} title={`${s} sao`} htmlFor={`pd-rating-${s}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 576 512">
                          <path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z"/>
                        </svg>
                      </label>
                    </>
                  ))}
                </div>
                <span style={{ fontSize:13, fontWeight:800, color:'#f59e0b', marginLeft:4 }}>{newRating}/5 ★</span>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <input value={newReview} onChange={e => setNewReview(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && submitReview()}
                  placeholder="Chia sẻ cảm nhận về sản phẩm..."
                  className="input-field" style={{ flex:1, borderRadius:12 }}
                />
                <button onClick={submitReview} className="btn-primary" style={{ padding:'0 24px', borderRadius:12, fontWeight:800 }}>Gửi</button>
              </div>
            </div>

            {/* Review list hoặc empty state */}
            {reviews.length === 0 ? (
              <div style={{
                background:'var(--card)', border:'1.5px solid var(--border)',
                borderRadius:18, padding:'48px 24px', textAlign:'center',
                boxShadow:'0 2px 12px rgba(0,0,0,.04)',
              }}>
                <div style={{ fontSize:56, marginBottom:16 }}>⭐</div>
                <div style={{ fontSize:16, fontWeight:800, marginBottom:8 }}>Chưa có đánh giá nào</div>
                <div style={{ fontSize:13, color:'var(--text3)', lineHeight:1.7 }}>
                  Hãy là người đầu tiên chia sẻ cảm nhận về sản phẩm này!<br/>
                  Đánh giá của bạn sẽ giúp ích cho người mua khác.
                </div>
              </div>
            ) : reviews.map((r, idx) => (
              <div key={r.id} style={{
                background:'var(--card)', border:'1.5px solid var(--border)',
                borderRadius:18, padding:'20px 22px', marginBottom:12,
                animation:`fadeInUp .4s ease ${idx*.06}s both`,
                boxShadow:'0 2px 12px rgba(0,0,0,.04)',
              }}>
                <div style={{ display:'flex', gap:14, marginBottom:12 }}>
                  <div style={{
                    width:44, height:44, borderRadius:14, fontWeight:900, fontSize:18,
                    background:'linear-gradient(135deg,var(--primary),#f97316)',
                    color:'#fff', display:'flex', alignItems:'center',
                    justifyContent:'center', flexShrink:0, boxShadow:'0 4px 14px rgba(215,0,24,.25)'
                  }}>{r.avatar}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
                      <div>
                        <div style={{ fontWeight:800, fontSize:14, display:'flex', alignItems:'center', gap:7 }}>
                          {r.user}
                          <span style={{ fontSize:10, fontWeight:700, color:'#10b981', background:'rgba(16,185,129,.1)', padding:'2px 7px', borderRadius:10, border:'1px solid rgba(16,185,129,.2)' }}>✓ Đã mua</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:4 }}>
                          <div style={{ display:'flex', gap:1 }}>{[1,2,3,4,5].map(i => <Star key={i} size={12} fill={i<=r.rating?'#f59e0b':'none'} color={i<=r.rating?'#f59e0b':'#d4d4d8'} />)}</div>
                          <span style={{ fontSize:11, color:'var(--text3)' }}>{r.date}</span>
                        </div>
                      </div>
                      <button style={{
                        display:'flex', alignItems:'center', gap:5,
                        background:'var(--card2)', border:'1px solid var(--border)',
                        borderRadius:10, padding:'6px 14px',
                        cursor:'pointer', fontSize:12, color:'var(--text2)', fontWeight:600,
                        transition:'all .15s',
                      }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor='var(--primary)'; (e.currentTarget as HTMLButtonElement).style.color='var(--primary)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor=''; (e.currentTarget as HTMLButtonElement).style.color=''; }}
                      >
                        <ThumbsUp size={13} /> Hữu ích ({r.helpful})
                      </button>
                    </div>
                  </div>
                </div>
                <div style={{ fontSize:14, lineHeight:1.75, paddingLeft:58, color:'var(--text2)' }}>{r.text}</div>
                {r.tags && (
                  <div style={{ display:'flex', gap:6, marginTop:12, paddingLeft:58, flexWrap:'wrap' }}>
                    {r.tags.map(tag => (
                      <span key={tag} style={{ background:'rgba(16,185,129,.1)', color:'#10b981', padding:'3px 10px', borderRadius:8, fontSize:11, fontWeight:700, border:'1px solid rgba(16,185,129,.2)' }}>{tag}</span>
                    ))}
                  </div>
                )}

                {/* Replies */}
                {(r.replies && r.replies.length > 0) && (
                  <div style={{ marginTop: 12, paddingLeft: 58 }}>
                    <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                      Phản hồi từ HKL
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {r.replies.map(rep => (
                        <div key={String(rep.id)} style={{
                          background: 'rgba(59,130,246,.06)',
                          border: '1px solid rgba(59,130,246,.18)',
                          borderRadius: 14,
                          padding: '10px 12px',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                            <div style={{ fontSize: 12, fontWeight: 900, color: '#2563eb' }}>
                              {rep.user} {rep.role === 'admin' ? '(Admin)' : '(Hỗ trợ)'}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--text3)' }}>{rep.date}</div>
                          </div>
                          <div style={{ marginTop: 6, fontSize: 13, color: 'var(--text2)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                            {rep.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reply box (support/admin) */}
                {canReply && (
                  <div style={{ marginTop: 12, paddingLeft: 58 }}>
                    {replyingTo === r.id ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && submitReply(r.id)}
                          placeholder="Trả lời bình luận này..."
                          className="input-field"
                          style={{ flex: 1, borderRadius: 12 }}
                          autoFocus
                        />
                        <button onClick={() => submitReply(r.id)} className="btn-primary" style={{ padding: '0 16px', borderRadius: 12, fontWeight: 900 }}>
                          Gửi
                        </button>
                        <button onClick={() => { setReplyingTo(null); setReplyText(''); }} style={{
                          padding: '0 14px', borderRadius: 12, border: '1px solid var(--border)',
                          background: 'var(--card2)', cursor: 'pointer', fontWeight: 800, color: 'var(--text2)',
                        }}>
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => { setReplyingTo(r.id); setReplyText(''); }} style={{
                        padding: '8px 12px', borderRadius: 12, border: '1px solid rgba(59,130,246,.25)',
                        background: 'rgba(59,130,246,.08)', cursor: 'pointer', fontWeight: 900, color: '#2563eb',
                      }}>
                        Trả lời bình luận
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── ACCESSORIES ── */}
        {tab === 'acc' && (
          <div className="animate-fadeIn" style={{ marginBottom:32 }}>
            {accessories.length === 0 ? (
              <div style={{ textAlign:'center', padding:'60px 20px', background:'var(--card)', borderRadius:20, border:'1.5px solid var(--border)' }}>
                <Package size={48} style={{ color:'var(--border2)', marginBottom:16 }} />
                <div style={{ fontSize:16, fontWeight:800, marginBottom:8 }}>Chưa có phụ kiện</div>
                <div style={{ fontSize:13, color:'var(--text3)' }}>Hiện chưa có phụ kiện đi kèm cho sản phẩm này</div>
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))', gap:16 }}>
                {accessories.map((a, idx) => (
                  <div key={a.id} style={{
                    background:'var(--card)', border:'1.5px solid var(--border)',
                    borderRadius:20, overflow:'hidden', cursor:'pointer', transition:'all .24s',
                    animation:`fadeInUp .4s ease ${idx*.08}s both`,
                    boxShadow:'0 2px 12px rgba(0,0,0,.04)',
                  }}
                    onMouseEnter={e => { const d=e.currentTarget as HTMLDivElement; d.style.transform='translateY(-5px)'; d.style.boxShadow='0 16px 40px rgba(0,0,0,.12)'; d.style.borderColor='var(--primary)'; }}
                    onMouseLeave={e => { const d=e.currentTarget as HTMLDivElement; d.style.transform=''; d.style.boxShadow='0 2px 12px rgba(0,0,0,.04)'; d.style.borderColor='var(--border)'; }}
                  >
                    {/* Image */}
                    <div style={{ height:160, background:'#f8fafc', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                      {a.image ? (
                        <img src={a.image} style={{ width:'100%', height:'100%', objectFit:'contain', padding:12 }} alt={a.name} />
                      ) : (
                        <div style={{ fontSize:40 }}>🎧</div>
                      )}
                    </div>
                    <div style={{ padding:'14px 16px 16px' }}>
                      <div style={{ fontSize:11, color:'var(--text3)', marginBottom:4, fontWeight:600 }}>{a.brand_name || ''} · {a.category_name || 'Phụ kiện'}</div>
                      <div style={{ fontSize:13, fontWeight:700, marginBottom:10, lineHeight:1.5, color:'var(--text)', minHeight:38 }}>{a.name}</div>
                      <div style={{ color:'var(--primary)', fontWeight:900, fontSize:16, letterSpacing:-.3, marginBottom:12 }}>{formatPrice(a.price)}</div>
                      <button
                        onClick={() => {
                          if (!user) { setLoginOpen(true); return; }
                          addToCart({ id: a.id, name: a.name, price: a.price, image: a.image || '', brand: a.brand_name || '', category: 'accessory', rating: 5, reviews: 0, specs: {}, colors: [], stock: 99 });
                        }}
                        className="btn-primary"
                        style={{ padding:'9px 0', fontSize:12, borderRadius:10, width:'100%', fontWeight:800 }}
                      >
                        <ShoppingCart size={13} /> Thêm vào giỏ
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Related */}
        {related.length > 0 && (
          <div style={{ borderTop:'1.5px solid var(--border)', paddingTop:36, marginTop:8 }}>
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
              <div style={{ width:5, height:28, background:'linear-gradient(180deg,var(--primary),#f97316)', borderRadius:4, boxShadow:'0 4px 14px rgba(215,0,24,.3)' }} />
              <div>
                <h3 style={{ fontSize:22, fontWeight:900, margin:0, letterSpacing:-.5 }}>Sản phẩm tương tự</h3>
                <div style={{ fontSize:12, color:'var(--text3)', marginTop:3 }}>Các sản phẩm bạn có thể quan tâm</div>
              </div>
            </div>
            <div className="grid-products stagger">
              {related.map((p, i) => <ProductCard key={p.id} product={p} animDelay={i*.06} />)}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
