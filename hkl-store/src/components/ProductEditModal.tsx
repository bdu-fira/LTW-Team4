import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, Plus, Trash2, RefreshCw, ChevronDown, Package } from 'lucide-react';
import { adminApi } from './api';
import { useApp } from '../App';
import { formatPrice } from '../types';

interface Props {
  /** null = chế độ TẠO MỚI, number = chế độ CHỈNH SỬA */
  productId: number | null;
  onClose: () => void;
  onSaved: (data: any) => void;
}

/* ── Helpers ── */
function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-')
    + '-' + Date.now();
}

/* ── RAM & Storage quick-select ── */
const RAM_OPTIONS   = ['2GB', '4GB', '6GB', '8GB', '12GB', '16GB', '24GB', '32GB', '64GB'];
const ROM_OPTIONS   = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB'];
const GPU_VRAM      = ['2GB', '4GB', '6GB', '8GB', '12GB', '16GB', '24GB'];
const SSD_OPTIONS   = ['128GB SSD', '256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD'];
const BATTERY_OPTIONS = ['3000mAh', '4000mAh', '4500mAh', '5000mAh', '5500mAh', '6000mAh'];

/* ── Spec quick templates by category ── */
const SPEC_PHONE = [
  'Màn hình', 'Chip xử lý', 'Camera chính', 'Camera selfie',
  'Pin', 'Sạc nhanh', 'Hệ điều hành', 'Kết nối 5G',
  'Bluetooth', 'Kháng nước & bụi', 'Cổng sạc', 'Kích thước', 'Trọng lượng',
];
const SPEC_LAPTOP = [
  'Màn hình', 'CPU', 'GPU', 'Tần số quét', 'Ổ cứng',
  'Pin', 'Sạc nhanh', 'Hệ điều hành', 'Cổng kết nối',
  'Bàn phím', 'Kết nối không dây', 'Webcam', 'Kích thước', 'Trọng lượng',
];
const SPEC_COMMON = [
  'Màn hình', 'CPU', 'GPU', 'Pin', 'Hệ điều hành',
  'Cổng kết nối', 'Bluetooth', 'Kích thước', 'Trọng lượng', 'Bảo hành',
];

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}{required && <span style={{ color: '#ef4444' }}>*</span>}
        {hint && <span style={{ fontSize: 10, fontWeight: 400, color: 'var(--text3)', textTransform: 'none', letterSpacing: 0 }}>· {hint}</span>}
      </label>
      {children}
    </div>
  );
}

const inp: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  border: '1.5px solid var(--border)', borderRadius: 10,
  padding: '9px 12px', fontSize: 13, color: 'var(--text)',
  background: 'var(--bg)', outline: 'none', transition: 'border-color 0.2s',
};
const onFocus = (e: React.FocusEvent<any>) => (e.target.style.borderColor = 'var(--primary)');
const onBlur  = (e: React.FocusEvent<any>) => (e.target.style.borderColor = 'var(--border)');

async function compressImageFile(file: File, maxWidth = 1400, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error(`Không thể xử lý file: ${file.name}`));
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = () => reject(new Error(`Không thể đọc file: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

async function readImageFilesAsDataUrls(fileList: FileList | File[], maxWidth?: number, quality?: number): Promise<string[]> {
  const files = Array.from(fileList).filter(file => file.type.startsWith('image/'));
  const results: string[] = [];
  for (const file of files) {
    try {
      const url = await compressImageFile(file, maxWidth, quality);
      results.push(url);
    } catch (e) {
      console.warn('Skipped file', file?.name, e);
    }
  }
  return results;
}

function normalizeStoredMediaPath(input: string): string {
  const raw = input.trim();
  if (!raw) return '';
  if (/^data:/i.test(raw) || /^https?:\/\//i.test(raw)) return raw;
  const unix = raw.replace(/\\/g, '/');
  const publicIdx = unix.toLowerCase().lastIndexOf('/public/');
  if (publicIdx >= 0) return unix.slice(publicIdx + '/public'.length);
  if (unix.startsWith('/')) return unix;
  if (unix.startsWith('uploads/') || unix.startsWith('banners/') || unix.startsWith('logos/')) return `/${unix}`;
  return raw;
}

/* ── Chip selector helper ── */
function ChipSelect({ options, value, onChange, color = 'var(--primary)' }: {
  options: string[]; value: string; onChange: (v: string) => void; color?: string;
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
      {options.map(opt => {
        const selected = value === opt;
        return (
          <button key={opt} type="button" onClick={() => onChange(selected ? '' : opt)} style={{
            padding: '5px 12px', borderRadius: 20, fontSize: 12, cursor: 'pointer', fontWeight: 600,
            border: `1.5px solid ${selected ? color : 'var(--border)'}`,
            background: selected ? `${color}18` : 'transparent',
            color: selected ? color : 'var(--text2)',
            transition: 'all 0.12s',
          }}>{opt}</button>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   PRODUCT EDIT / CREATE MODAL — renders via portal (fixes transform z-index)
══════════════════════════════════════════════════════ */
export default function ProductEditModal({ productId, onClose, onSaved }: Props) {
  const isCreate = productId === null;
  const { notify } = useApp();
  const [loading, setLoading]   = useState(!isCreate);
  const [saving,  setSaving]    = useState(false);
  const [section, setSection]   = useState<'basic' | 'variants' | 'specs' | 'images'>('basic');

  /* ── Basic fields ── */
  const [name,        setName]        = useState('');
  const [price,       setPrice]       = useState('');
  const [salePrice,   setSalePrice]   = useState('');
  const [stock,       setStock]       = useState('0');
  const [image,       setImage]       = useState('');
  const [description, setDescription] = useState('');
  const [isActive,    setIsActive]    = useState(1);
  const [brandId,     setBrandId]     = useState<number | ''>('');
  const [categoryId,  setCategoryId]  = useState<number | ''>('');

  /* ── Variants: RAM / Storage / GPU ── */
  const [ramValue,  setRamValue]  = useState('');  // single selected value
  const [romValue,  setRomValue]  = useState('');  // bộ nhớ trong (cơ bản)
  const [gpuVram,   setGpuVram]   = useState('');  // VRAM card đồ họa
  const [battery,   setBattery]   = useState('');  // pin
  /* ── Storage variants thực: [{label: '256GB', price: 23941000}, ...] ── */
  const [storageVariants, setStorageVariants] = useState<{label:string; price:string}[]>([]);

  /* ── Specs: key-value pairs (excluding color/ram/rom) ── */
  const [specs,     setSpecs]     = useState<{ key: string; value: string }[]>([]);
  const [colorsStr, setColorsStr] = useState('');

  /* ── Images ── */
  const [images,    setImages]    = useState<string[]>([]);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [videos,    setVideos]    = useState<string[]>([]);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const mainImageFileRef = useRef<HTMLInputElement | null>(null);
  const galleryFilesRef = useRef<HTMLInputElement | null>(null);
  const galleryFolderRef = useRef<HTMLInputElement | null>(null);
  // Khi file picker đang mở, chặn overlay close để tránh bị đá ra modal
  const filePickerOpenRef = useRef(false);
  const isProcessingImagesRef = useRef(false);

  const triggerFilePicker = (inputRef: React.RefObject<HTMLInputElement | null>) => {
    filePickerOpenRef.current = true;
    inputRef.current?.click();
    // Reset flag khi cửa sổ browser lấy lại focus (file dialog đã đóng)
    const reset = () => {
      // Dùng requestAnimationFrame để chờ sau tất cả events phát sinh từ dialog close
      requestAnimationFrame(() => setTimeout(() => { filePickerOpenRef.current = false; }, 500));
    };
    window.addEventListener('focus', reset, { once: true });
    // Fallback: tự reset sau 10s phòng khi event focus không fire
    setTimeout(() => { filePickerOpenRef.current = false; }, 10000);
  };

  /* ── Dropdown lists ── */
  const [brands,     setBrands]     = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    if (galleryFolderRef.current) {
      galleryFolderRef.current.setAttribute('webkitdirectory', '');
      galleryFolderRef.current.setAttribute('directory', '');
    }
  }, [section]);

  /* ── Load data ── */
  useEffect(() => {
    const fetchMeta = async () => {
      const [{ data: b }, { data: c }] = await Promise.all([
        adminApi.getBrands(), adminApi.getCategories(),
      ]);
      if (Array.isArray(b)) setBrands(b);
      if (Array.isArray(c)) setCategories(c);
    };

    if (isCreate) { fetchMeta(); setLoading(false); return; }

    setLoading(true);
    Promise.all([
      adminApi.getProductById(productId!),
      adminApi.getBrands(),
      adminApi.getCategories(),
    ]).then(([{ data: p }, { data: b }, { data: c }]) => {
      if (p) {
        setName(p.name || ''); setPrice(String(p.price || ''));
        setSalePrice(p.sale_price ? String(p.sale_price) : '');
        setStock(String(p.stock ?? 0)); setImage(p.image || '');
        setDescription(p.description || ''); setIsActive(p.is_active ?? 1);
        setBrandId(p.brand_id || ''); setCategoryId(p.category_id || '');
        setImages(Array.isArray(p.images) ? p.images : []);

        const sp: Record<string, any> = p.specs || {};
        const colorKeys = ['Màu sắc', 'Màu', 'Color', 'Màu máy'];
        setColorsStr(colorKeys.map(k => sp[k]).find(Boolean) || '');
        setRamValue(sp['RAM'] || '');
        setRomValue(sp['Bộ nhớ trong'] || sp['Bộ nhớ'] || sp['ROM'] || '');
        setGpuVram(sp['VRAM'] || sp['GPU VRAM'] || '');
        setBattery(sp['Pin'] || '');
        // Load storage_variants
        const raw = sp['storage_variants'];
        if (Array.isArray(raw) && raw.length > 0) {
          setStorageVariants(raw.map((v: any) => ({ label: String(v.label || ''), price: String(v.price || '') })));
        } else {
          setStorageVariants([]);
        }
        // Ưu tiên đọc từ cột video_url riêng, fallback về specs cũ để tương thích ngược
        const rawVideos = p.video_url ?? sp['Video giới thiệu'] ?? sp['Video review'] ?? sp['Video'] ?? sp['video'];
        if (Array.isArray(rawVideos)) {
          setVideos(rawVideos.filter((u: any) => typeof u === 'string' && u.trim()));
        } else if (typeof rawVideos === 'string' && rawVideos.trim()) {
          try {
            const parsed = JSON.parse(rawVideos);
            setVideos(Array.isArray(parsed) ? parsed.filter((u: any) => typeof u === 'string' && u.trim()) : [rawVideos]);
          } catch {
            setVideos([rawVideos]);
          }
        } else {
          setVideos([]);
        }
        const skipKeys = [...colorKeys, 'RAM', 'Bộ nhớ trong', 'Bộ nhớ', 'ROM', 'VRAM', 'GPU VRAM', 'Pin', 'storage_variants', 'Video giới thiệu', 'Video review', 'Video', 'video'];
        setSpecs(Object.entries(sp).filter(([k]) => !skipKeys.includes(k)).map(([key, value]) => ({ key, value: String(value) })));
      }
      if (Array.isArray(b)) setBrands(b);
      if (Array.isArray(c)) setCategories(c);
      setLoading(false);
    });
  }, [productId, isCreate]);

  /* ── Spec helpers ── */
  const addSpec    = (key = '') => setSpecs(prev => key && prev.find(s => s.key === key) ? prev : [...prev, { key, value: '' }]);
  const removeSpec = (i: number) => setSpecs(prev => prev.filter((_, x) => x !== i));
  const updateSpec = (i: number, f: 'key' | 'value', v: string) =>
    setSpecs(prev => prev.map((s, x) => x === i ? { ...s, [f]: v } : s));

  /* ── Image helpers ── */
  const addImage    = () => {
    const u = normalizeStoredMediaPath(newImgUrl);
    if (!u) return;
    setImages(p => [...p, u]);
    setNewImgUrl('');
  };
  const removeImage = (i: number) => setImages(p => p.filter((_, x) => x !== i));
  const addVideo    = () => {
    const u = normalizeStoredMediaPath(newVideoUrl);
    if (!u) return;
    setVideos(p => [...p, u]);
    setNewVideoUrl('');
  };
  const removeVideo = (i: number) => setVideos(p => p.filter((_, x) => x !== i));
  const handleMainImagePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    isProcessingImagesRef.current = true;
    setTimeout(() => { filePickerOpenRef.current = false; }, 500);
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const [first] = await readImageFilesAsDataUrls(files, 900, 0.78);
      if (first) {
        if (first.length > 450000) {
          notify('Ảnh đại diện vẫn còn quá lớn. Hãy chọn ảnh nhỏ hơn hoặc dùng ảnh gallery.', 'warning');
          return;
        }
        setImage(first);
        notify('✅ Đã gắn ảnh đại diện từ máy');
      }
    } catch {
      notify('Không đọc được file ảnh đã chọn', 'error');
    } finally {
      e.target.value = '';
      setTimeout(() => { isProcessingImagesRef.current = false; }, 500);
    }
  };
  const appendPickedImages = async (files: FileList | null, mode: 'files' | 'folder') => {
    if (!files || files.length === 0) return;
    try {
      const urls = await readImageFilesAsDataUrls(files, 1200, 0.8);
      if (urls.length === 0) {
        notify('Không tìm thấy file ảnh hợp lệ', 'warning');
        return;
      }
      const safeUrls = urls.filter(u => u.length <= 1600000);
      if (safeUrls.length === 0) {
        notify('Ảnh đã chọn quá lớn sau khi nén. Hãy giảm kích thước ảnh trước.', 'warning');
        return;
      }
      setImages(prev => [...prev, ...safeUrls]);
      if (safeUrls.length < urls.length) {
        notify(`Đã thêm ${safeUrls.length}/${urls.length} ảnh. Một số ảnh quá lớn nên bị bỏ qua.`, 'warning');
      } else {
        notify(`✅ Đã thêm ${safeUrls.length} ảnh từ ${mode === 'folder' ? 'thư mục' : 'máy'}`);
      }
    } catch {
      notify('Không đọc được ảnh đã chọn', 'error');
    } finally {
      setTimeout(() => { isProcessingImagesRef.current = false; }, 500);
    }
  };
  const handleGalleryFilesPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    isProcessingImagesRef.current = true;
    setTimeout(() => { filePickerOpenRef.current = false; }, 500);
    await appendPickedImages(e.target.files, 'files');
    e.target.value = '';
  };
  const handleGalleryFolderPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    isProcessingImagesRef.current = true;
    setTimeout(() => { filePickerOpenRef.current = false; }, 500);
    await appendPickedImages(e.target.files, 'folder');
    e.target.value = '';
  };

  /* ── Build payload ── */
  const buildPayload = useCallback(() => {
    const specsObj: Record<string, any> = {};
    specs.forEach(({ key, value }) => { if (key.trim()) specsObj[key.trim()] = value.trim(); });
    if (colorsStr.trim()) specsObj['Màu sắc']      = colorsStr.trim();
    if (ramValue.trim())  specsObj['RAM']            = ramValue.trim();
    if (gpuVram.trim())   specsObj['VRAM']           = gpuVram.trim();
    if (battery.trim())   specsObj['Pin']            = battery.trim();
    // storage_variants thực (nếu có) — ưu tiên hơn romValue
    const validSV = storageVariants.filter(v => v.label.trim() && Number(v.price) > 0);
    if (validSV.length > 0) {
      specsObj['storage_variants'] = validSV.map(v => ({ label: v.label.trim(), price: Number(v.price) }));
      // Set "Bộ nhớ trong" = label của option đầu tiên (để hiện trong spec table)
      specsObj['Bộ nhớ trong'] = validSV[0].label.trim();
    } else if (romValue.trim()) {
      specsObj['Bộ nhớ trong'] = romValue.trim();
    }
    const validVideos = videos.map(v => normalizeStoredMediaPath(v)).filter(Boolean);
    // Xóa video khỏi specs (giờ lưu trong cột video_url riêng)
    delete specsObj['Video giới thiệu'];
    delete specsObj['Video'];
    delete specsObj['Video review'];
    const imageTrimmed = normalizeStoredMediaPath(image);
    const imageIsDataUrl = /^data:image\//i.test(imageTrimmed);
    const normalizedImages = [
      ...(imageIsDataUrl ? [imageTrimmed] : []),
      ...images.map(v => normalizeStoredMediaPath(v)).filter(Boolean),
    ].filter((v, idx, arr) => arr.indexOf(v) === idx);

    return {
      name: name.trim(), price: Number(price),
      sale_price:   salePrice && Number(salePrice) > 0 ? Number(salePrice) : null,
      stock:        Number(stock) || 0,
      image:        imageIsDataUrl ? null : (imageTrimmed || null),
      images:       normalizedImages.length > 0 ? normalizedImages : null,
      video_url:    validVideos.length > 0 ? validVideos : null,
      description:  description.trim() || null,
      brand_id:     brandId || null,
      category_id:  categoryId || null,
      is_active:    isActive,
      specs:        Object.keys(specsObj).length > 0 ? specsObj : null,
    };
  }, [name, price, salePrice, stock, image, images, description, brandId, categoryId, isActive, specs, colorsStr, ramValue, romValue, gpuVram, battery, storageVariants, videos]);

  /* ── Save ── */
  const handleSave = async () => {
    if (!name.trim()) { notify('Tên sản phẩm không được để trống!', 'error'); setSection('basic'); return; }
    if (!price || isNaN(Number(price)) || Number(price) <= 0) { notify('Giá sản phẩm không hợp lệ!', 'error'); setSection('basic'); return; }

    setSaving(true);
    const payload = buildPayload();
    const payloadVideos: string[] = Array.isArray(payload.video_url) ? payload.video_url : [];

    if (isCreate) {
      const { data, error } = await adminApi.createProduct({ ...payload, slug: slugify(payload.name) } as any);
      if (error) { notify(error, 'error'); return; }
      const createdId = (data as any)?.id;
      let persisted = data;
      if (createdId) {
        const verify = await adminApi.getProductById(createdId);
        if (verify.data) persisted = verify.data;
      }
      setSaving(false);
      const persistedVideo = (persisted as any)?.video_url;
      const hasVideo = Array.isArray(persistedVideo) ? persistedVideo.length > 0 : !!persistedVideo;
      if (payloadVideos.length > 0 && !hasVideo) {
        notify('Đã lưu sản phẩm nhưng video chưa thấy trong Database. Kiểm tra lại backend.', 'warning');
      } else {
        notify('✅ Đã thêm sản phẩm mới vào Database!');
      }
      onSaved({ id: createdId, ...payload });
    } else {
      const { error } = await adminApi.updateProduct(productId!, payload);
      if (error) { notify(error, 'error'); return; }
      const verify = await adminApi.getProductById(productId!);
      setSaving(false);
      const persistedVideo = (verify.data as any)?.video_url;
      const hasVideo = Array.isArray(persistedVideo) ? persistedVideo.length > 0 : !!persistedVideo;
      if (payloadVideos.length > 0 && !hasVideo) {
        notify('Đã lưu nhưng video chưa có trong Database. Kiểm tra lại backend.', 'warning');
      } else {
        notify('✅ Đã lưu đầy đủ thông tin sản phẩm vào Database!');
      }
      onSaved({ id: productId, ...payload });
    }
  };

  const TABS = [
    { id: 'basic'    as const, label: '📝 Cơ bản' },
    { id: 'variants' as const, label: '🔧 RAM & Bộ nhớ' },
    { id: 'specs'    as const, label: '⚙️ Thông số' },
    { id: 'images'   as const, label: '🖼️ Hình ảnh' },
  ];

  /* ── Portal render (fixes position:fixed inside CSS transform parent) ── */
  const modal = (
    <>
      {/* Overlay */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
      }} />

      {/* Modal */}
      <div style={{
        position: 'fixed', zIndex: 9999,
        top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: '96%', maxWidth: 860,
        maxHeight: '92vh', overflow: 'hidden',
        background: 'var(--card)', borderRadius: 20,
        boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
        display: 'flex', flexDirection: 'column',
        border: '1px solid var(--border)',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 22px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
          background: isCreate
            ? 'linear-gradient(135deg,#22c55e,#16a34a)'
            : 'linear-gradient(135deg,var(--primary),#f97316)',
        }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
            {isCreate ? '➕' : '📦'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {isCreate ? 'Thêm sản phẩm mới' : `Chỉnh sửa sản phẩm #${productId}`}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
              {isCreate ? 'Điền đầy đủ 4 tab · Lưu vào MySQL Database' : 'Mọi thay đổi ghi trực tiếp vào MySQL Database'}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', width: 34, height: 34, borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <X size={17} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg)', borderBottom: '1px solid var(--border)', flexShrink: 0, overflowX: 'auto' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setSection(t.id)} style={{
              background: 'none', border: 'none', padding: '10px 16px', cursor: 'pointer',
              fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
              color: section === t.id ? 'var(--primary)' : 'var(--text2)',
              borderBottom: `2.5px solid ${section === t.id ? 'var(--primary)' : 'transparent'}`,
              transition: 'all 0.15s',
            }}>{t.label}</button>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ width: 34, height: 34, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'pmSpin .8s linear infinite', margin: '0 auto 12px' }} />
              <div style={{ color: 'var(--text2)', fontSize: 13 }}>Đang tải dữ liệu từ Database...</div>
            </div>
          ) : (
            <>
              {/* ══ TAB 1: Cơ bản ══ */}
              {section === 'basic' && (
                <div>
                  <Field label="Tên sản phẩm" required>
                    <input value={name} onChange={e => setName(e.target.value)}
                      style={inp} placeholder="VD: Laptop ASUS ROG Strix G16 R9 RTX5050 16inch"
                      onFocus={onFocus} onBlur={onBlur} />
                  </Field>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12 }}>
                    <Field label="Giá gốc (VNĐ)" required>
                      <input type="number" value={price} onChange={e => setPrice(e.target.value)}
                        style={inp} placeholder="32790000" onFocus={onFocus} onBlur={onBlur} />
                      {price && Number(price) > 0 && <div style={{ fontSize: 11, color: 'var(--primary)', marginTop: 4, fontWeight: 600 }}>{formatPrice(Number(price))}</div>}
                    </Field>
                    <Field label="Giá khuyến mãi">
                      <input type="number" value={salePrice} onChange={e => setSalePrice(e.target.value)}
                        style={inp} placeholder="Để trống nếu không" onFocus={onFocus} onBlur={onBlur} />
                      {salePrice && Number(salePrice) > 0 && price && (
                        <div style={{ fontSize: 11, color: '#22c55e', marginTop: 4, fontWeight: 600 }}>
                          {formatPrice(Number(salePrice))}&nbsp;
                          <span style={{ background: '#ef4444', color: '#fff', borderRadius: 4, padding: '1px 5px', fontSize: 10 }}>
                            -{Math.round((1 - Number(salePrice)/Number(price))*100)}%
                          </span>
                        </div>
                      )}
                    </Field>
                    <Field label="Tồn kho">
                      <input type="number" value={stock} onChange={e => setStock(e.target.value)}
                        style={inp} placeholder="99" onFocus={onFocus} onBlur={onBlur} />
                    </Field>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12 }}>
                    <Field label="Thương hiệu">
                      <div style={{ position: 'relative' }}>
                        <select value={brandId} onChange={e => setBrandId(Number(e.target.value)||'')}
                          style={{ ...inp, appearance: 'none', paddingRight: 32 }} onFocus={onFocus} onBlur={onBlur}>
                          <option value="">-- Chọn thương hiệu --</option>
                          {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text3)' }} />
                      </div>
                    </Field>
                    <Field label="Danh mục">
                      <div style={{ position: 'relative' }}>
                        <select value={categoryId} onChange={e => setCategoryId(Number(e.target.value)||'')}
                          style={{ ...inp, appearance: 'none', paddingRight: 32 }} onFocus={onFocus} onBlur={onBlur}>
                          <option value="">-- Chọn danh mục --</option>
                          {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text3)' }} />
                      </div>
                    </Field>
                  </div>

                  <Field label="Ảnh đại diện" hint="URL web hoặc đường dẫn trong public như /uploads/products/abc.jpg">
                    <input value={image} onChange={e => setImage(e.target.value)}
                      style={inp} placeholder="https://example.com/product.jpg hoặc /uploads/products/abc.jpg" onFocus={onFocus} onBlur={onBlur} />
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      <button type="button" onClick={() => triggerFilePicker(mainImageFileRef)} style={{
                        background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)',
                        padding: '7px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                      }}>
                        📁 Chọn ảnh từ máy
                      </button>
                    </div>
                    <input
                      ref={mainImageFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleMainImagePicked}
                      style={{ display: 'none' }}
                    />
                    {image && (
                      <img src={image} alt="" style={{ marginTop: 8, height: 72, width: 72, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card2)', padding: 5 }}
                        onError={e => { (e.target as HTMLImageElement).style.opacity = '0.2'; }} />
                    )}
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8, lineHeight: 1.5 }}>
                      Ổn định nhất: chép ảnh vào `public/uploads/products/` rồi dán path như `/uploads/products/ten-anh.jpg`.
                    </div>
                  </Field>

                  <Field label="Mô tả sản phẩm">
                    <textarea value={description} onChange={e => setDescription(e.target.value)}
                      style={{ ...inp, minHeight: 80, resize: 'vertical', fontFamily: 'inherit' } as any}
                      placeholder="Mô tả ngắn, nổi bật tính năng chính..." onFocus={onFocus} onBlur={onBlur} />
                  </Field>

                  <Field label="Trạng thái">
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {[{ v:1, label:'● Hiển thị trên cửa hàng', c:'#22c55e' }, { v:0, label:'○ Ẩn khỏi cửa hàng', c:'var(--text3)' }].map(opt => (
                        <button key={opt.v} type="button" onClick={() => setIsActive(opt.v)} style={{
                          flex: '1 1 160px', padding: '8px 12px', borderRadius: 10, cursor: 'pointer',
                          border: `1.5px solid ${isActive === opt.v ? opt.c : 'var(--border)'}`,
                          background: isActive === opt.v ? `${opt.c}18` : 'transparent',
                          color: isActive === opt.v ? opt.c : 'var(--text2)',
                          fontWeight: 600, fontSize: 12, transition: 'all 0.15s',
                        }}>{opt.label}</button>
                      ))}
                    </div>
                  </Field>
                </div>
              )}

              {/* ══ TAB 2: RAM & Bộ nhớ ══ */}
              {section === 'variants' && (
                <div>
                  <div style={{ background: 'var(--card2)', borderRadius: 12, padding: '12px 14px', marginBottom: 16, fontSize: 12, color: 'var(--text2)', border: '1px solid var(--border)' }}>
                    💡 Cấu hình phần cứng cho sản phẩm. <b>Storage Variants</b> cho phép 1 sản phẩm có nhiều mức dung lượng với giá khác nhau (VD: 128GB · 512GB · 1TB).
                  </div>

                  {/* ── Storage Variants thực ── */}
                  <Field label="🗂️ Dung lượng & giá theo phiên bản" hint="Điện thoại/tablet — mỗi phiên bản có giá riêng">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                      {storageVariants.map((sv, i) => (
                        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 36px', gap: 8, alignItems: 'center' }}>
                          <div style={{ position: 'relative' }}>
                            <input value={sv.label} onChange={e => setStorageVariants(p => p.map((x,j) => j===i ? {...x, label: e.target.value} : x))}
                              style={{ ...inp, fontSize: 12 }} placeholder="VD: 128GB" onFocus={onFocus} onBlur={onBlur} />
                          </div>
                          <div style={{ position: 'relative' }}>
                            <input type="number" value={sv.price} onChange={e => setStorageVariants(p => p.map((x,j) => j===i ? {...x, price: e.target.value} : x))}
                              style={{ ...inp, fontSize: 12 }} placeholder="Giá (VD: 23941000)" onFocus={onFocus} onBlur={onBlur} />
                            {sv.price && Number(sv.price) > 0 && <div style={{ fontSize: 10, color: '#22c55e', fontWeight: 700, marginTop: 3 }}>{formatPrice(Number(sv.price))}</div>}
                          </div>
                          <button type="button" onClick={() => setStorageVariants(p => p.filter((_,j) => j!==i))} style={{
                            width: 36, height: 36, borderRadius: 8, border: '1px solid var(--primary-border)', background: 'var(--primary-bg)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                          }}><Trash2 size={12} color="var(--primary)" /></button>
                        </div>
                      ))}
                    </div>
                    {/* Quick-add chips */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
                      {['64GB', '128GB', '256GB', '512GB', '1TB', '2TB'].map(opt => {
                        const alreadyAdded = storageVariants.some(v => v.label === opt);
                        return (
                          <button key={opt} type="button" disabled={alreadyAdded}
                            onClick={() => setStorageVariants(p => [...p, { label: opt, price: '' }])}
                            style={{
                              padding: '4px 11px', borderRadius: 20, fontSize: 11, cursor: alreadyAdded ? 'default' : 'pointer',
                              border: `1.5px solid ${alreadyAdded ? '#22c55e' : 'var(--border)'}`,
                              background: alreadyAdded ? '#22c55e15' : 'var(--card2)',
                              color: alreadyAdded ? '#22c55e' : 'var(--text2)', fontWeight: 600,
                            }}>{alreadyAdded ? '✓ ' : '+ '}{opt}</button>
                        );
                      })}
                    </div>
                    <button type="button" onClick={() => setStorageVariants(p => [...p, { label: '', price: '' }])}
                      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, border: '1.5px dashed var(--border)', background: 'transparent', color: 'var(--text2)', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                      <Plus size={13} /> Thêm phiên bản khác
                    </button>
                    {storageVariants.length > 0 && (
                      <div style={{ marginTop: 10, background: 'var(--card2)', borderRadius: 10, padding: '10px 14px', fontSize: 11, color: 'var(--text2)', border: '1px solid var(--border)' }}>
                        💡 Khi có storage variants, <b>giá gốc</b> ở tab Cơ bản vẫn cần điền — đây là giá tham chiếu / giá thấp nhất.
                      </div>
                    )}
                  </Field>

                  <div style={{ height: 1, background: 'var(--border)', margin: '4px 0 16px' }} />

                  <Field label="RAM" hint="Dành cho điện thoại, laptop, PC">
                    <input value={ramValue} onChange={e => setRamValue(e.target.value)}
                      style={{ ...inp, maxWidth: 260 }}
                      placeholder="VD: 8GB, 12GB+8GB UFS..." onFocus={onFocus} onBlur={onBlur} />
                    <ChipSelect options={RAM_OPTIONS} value={ramValue} onChange={setRamValue} color="#6366f1" />
                  </Field>

                  <Field label="Bộ nhớ trong cơ bản / SSD" hint="Dùng nếu không có variants hoặc cho laptop/PC">
                    <input value={romValue} onChange={e => setRomValue(e.target.value)}
                      style={{ ...inp, maxWidth: 260 }}
                      placeholder="VD: 256GB, 512GB SSD NVMe..." onFocus={onFocus} onBlur={onBlur}
                      disabled={storageVariants.length > 0 && storageVariants.some(v => v.label)} />
                    {storageVariants.length > 0 && <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>⚠️ Bị ghi đè bởi Storage Variants ở trên</div>}
                    <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {[...ROM_OPTIONS.filter(o => !o.includes('SSD')), ...SSD_OPTIONS].map(opt => (
                        <button key={opt} type="button" onClick={() => setRomValue(romValue === opt ? '' : opt)} disabled={storageVariants.length > 0} style={{
                          padding: '4px 10px', borderRadius: 20, fontSize: 11, cursor: 'pointer',
                          border: `1.5px solid ${romValue === opt ? '#f59e0b' : 'var(--border)'}`,
                          background: romValue === opt ? '#f59e0b18' : 'transparent',
                          color: romValue === opt ? '#f59e0b' : 'var(--text2)', fontWeight: 600,
                          opacity: storageVariants.length > 0 ? 0.4 : 1,
                        }}>{opt}</button>
                      ))}
                    </div>
                  </Field>

                  <Field label="VRAM Card đồ họa" hint="Laptop gaming, PC, workstation">
                    <input value={gpuVram} onChange={e => setGpuVram(e.target.value)}
                      style={{ ...inp, maxWidth: 260 }}
                      placeholder="VD: 8GB GDDR6, RTX 4060 8GB..." onFocus={onFocus} onBlur={onBlur} />
                    <ChipSelect options={GPU_VRAM} value={gpuVram} onChange={setGpuVram} color="#10b981" />
                  </Field>

                  <Field label="Dung lượng Pin" hint="Điện thoại, tablet, laptop">
                    <input value={battery} onChange={e => setBattery(e.target.value)}
                      style={{ ...inp, maxWidth: 260 }}
                      placeholder="VD: 5000mAh, 72Wh..." onFocus={onFocus} onBlur={onBlur} />
                    <ChipSelect options={BATTERY_OPTIONS} value={battery} onChange={setBattery} color="#f59e0b" />
                  </Field>

                  <Field label="Màu sắc / Color variants" hint="Phân cách bằng dấu phẩy">
                    <input value={colorsStr} onChange={e => setColorsStr(e.target.value)}
                      style={inp} placeholder="VD: Đen Midnight, Trắng Starlight, Xanh Pacific Blue"
                      onFocus={onFocus} onBlur={onBlur} />
                    {colorsStr && (
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                        {colorsStr.split(',').filter(c => c.trim()).map((c, i) => (
                          <span key={i} style={{ padding: '3px 10px', borderRadius: 20, background: 'var(--card2)', border: '1px solid var(--border)', fontSize: 11 }}>🎨 {c.trim()}</span>
                        ))}
                      </div>
                    )}
                  </Field>
                </div>
              )}

              {/* ══ TAB 3: Thông số kỹ thuật ══ */}
              {section === 'specs' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      Thông số kỹ thuật <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 400 }}>({specs.length} mục)</span>
                    </div>
                    <button type="button" onClick={() => addSpec()} style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      background: 'var(--primary-bg)', border: '1px solid var(--primary-border)',
                      color: 'var(--primary)', padding: '6px 14px', borderRadius: 10,
                      fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    }}>
                      <Plus size={12} /> Thêm thông số
                    </button>
                  </div>

                  {/* Quick templates */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      📱 Điện thoại
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                      {SPEC_PHONE.map(k => {
                        const active = !!specs.find(s => s.key === k);
                        return (
                          <button key={k} type="button" onClick={() => addSpec(k)} disabled={active} style={{
                            padding: '3px 9px', borderRadius: 20, fontSize: 11, cursor: active ? 'default' : 'pointer',
                            border: `1px solid ${active ? 'var(--primary-border)' : 'var(--border)'}`,
                            background: active ? 'var(--primary-bg)' : 'var(--card2)',
                            color: active ? 'var(--primary)' : 'var(--text2)', fontWeight: 500,
                          }}>{active ? '✓ ' : ''}{k}</button>
                        );
                      })}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      💻 Laptop / PC
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                      {SPEC_LAPTOP.map(k => {
                        const active = !!specs.find(s => s.key === k);
                        return (
                          <button key={k} type="button" onClick={() => addSpec(k)} disabled={active} style={{
                            padding: '3px 9px', borderRadius: 20, fontSize: 11, cursor: active ? 'default' : 'pointer',
                            border: `1px solid ${active ? '#10b981' : 'var(--border)'}`,
                            background: active ? '#10b98114' : 'var(--card2)',
                            color: active ? '#10b981' : 'var(--text2)', fontWeight: 500,
                          }}>{active ? '✓ ' : ''}{k}</button>
                        );
                      })}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      📦 Chung
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {SPEC_COMMON.filter(k => !specs.find(s => s.key === k) && !SPEC_PHONE.includes(k) && !SPEC_LAPTOP.includes(k)).map(k => (
                        <button key={k} type="button" onClick={() => addSpec(k)} style={{
                          padding: '3px 9px', borderRadius: 20, fontSize: 11, cursor: 'pointer',
                          border: '1px solid var(--border)', background: 'var(--card2)',
                          color: 'var(--text2)', fontWeight: 500,
                        }}>{k}</button>
                      ))}
                    </div>
                  </div>

                  {specs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--text3)', fontSize: 13, border: '1.5px dashed var(--border)', borderRadius: 12 }}>
                      <div style={{ fontSize: 26, marginBottom: 6 }}>⚙️</div>
                      Chọn thông số từ nút nhanh hoặc nhấn "Thêm thông số"
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {specs.map((s, i) => (
                        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 36px', gap: 7, alignItems: 'center' }}>
                          <input value={s.key} onChange={e => updateSpec(i, 'key', e.target.value)}
                            style={{ ...inp, fontSize: 12, fontWeight: 600 }}
                            placeholder="Tên thông số" onFocus={onFocus} onBlur={onBlur} />
                          <input value={s.value} onChange={e => updateSpec(i, 'value', e.target.value)}
                            style={{ ...inp, fontSize: 12 }}
                            placeholder="Giá trị" onFocus={onFocus} onBlur={onBlur} />
                          <button type="button" onClick={() => removeSpec(i)} style={{
                            width: 36, height: 36, borderRadius: 8, border: '1px solid var(--primary-border)',
                            background: 'var(--primary-bg)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                          }}>
                            <Trash2 size={12} color="var(--primary)" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ══ TAB 4: Hình ảnh ══ */}
              {section === 'images' && (
                <div>
                  <Field label="Thêm ảnh vào gallery" hint="URL web hoặc path trong public, Enter để thêm nhanh">
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input value={newImgUrl} onChange={e => setNewImgUrl(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addImage()}
                        style={{ ...inp, flex: 1 }} placeholder="https://... hoặc /uploads/products/ten-anh.jpg"
                        onFocus={onFocus} onBlur={onBlur} />
                      <button type="button" onClick={addImage} style={{
                        background: 'var(--primary)', border: 'none', color: '#fff',
                        padding: '0 16px', borderRadius: 10, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, flexShrink: 0,
                      }}>
                        <Plus size={13} /> Thêm
                      </button>
                    </div>
                  </Field>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => triggerFilePicker(galleryFilesRef)} style={{
                      background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)',
                      padding: '8px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                    }}>
                      📷 Thêm ảnh từ máy
                    </button>
                    <button type="button" onClick={() => triggerFilePicker(galleryFolderRef)} style={{
                      background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', color: 'var(--primary)',
                      padding: '8px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                    }}>
                      🗂️ Thêm cả thư mục ảnh
                    </button>
                  </div>
                  <div style={{ marginBottom: 14, background: 'var(--card2)', borderRadius: 10, padding: '10px 14px', fontSize: 11, color: 'var(--text2)', border: '1px solid var(--border)' }}>
                    💡 Nếu chọn ảnh từ máy vẫn làm request nặng, hãy chép file vào `public/uploads/products/` rồi dán path `/uploads/products/...` ở đây. Cách này ổn định hơn nhiều.
                  </div>
                  <input
                    ref={galleryFilesRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryFilesPicked}
                    style={{ display: 'none' }}
                  />
                  <input
                    ref={galleryFolderRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryFolderPicked}
                    style={{ display: 'none' }}
                  />
                  {images.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--text3)', fontSize: 13, border: '1.5px dashed var(--border)', borderRadius: 12 }}>
                      <div style={{ fontSize: 26, marginBottom: 6 }}>🖼️</div>
                      Chưa có ảnh gallery nào
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 10 }}>
                      {images.map((url, i) => (
                        <div key={i} style={{ borderRadius: 10, overflow: 'hidden', border: '1.5px solid var(--border)', background: 'var(--card2)' }}>
                          <img src={url} alt="" style={{ width: '100%', height: 100, objectFit: 'contain', display: 'block', padding: 6 }}
                            onError={e => { (e.target as HTMLImageElement).style.opacity = '0.2'; }} />
                          <div style={{ padding: '6px 8px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 10, color: 'var(--text3)' }}>#{i+1}</span>
                            <button type="button" onClick={() => removeImage(i)} style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 6, padding: '2px 6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                              <Trash2 size={11} color="var(--primary)" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ height: 1, background: 'var(--border)', margin: '18px 0' }} />

                  <Field label="Thêm URL video sản phẩm" hint="YouTube hoặc MP4 trực tiếp">
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input value={newVideoUrl} onChange={e => setNewVideoUrl(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addVideo()}
                        style={{ ...inp, flex: 1 }} placeholder="https://youtube.com/watch?v=... hoặc https://...mp4"
                        onFocus={onFocus} onBlur={onBlur} />
                      <button type="button" onClick={addVideo} style={{
                        background: '#111827', border: 'none', color: '#fff',
                        padding: '0 16px', borderRadius: 10, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, flexShrink: 0,
                      }}>
                        <Plus size={13} /> Thêm video
                      </button>
                    </div>
                  </Field>
                  {videos.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '22px 0', color: 'var(--text3)', fontSize: 13, border: '1.5px dashed var(--border)', borderRadius: 12 }}>
                      <div style={{ fontSize: 24, marginBottom: 6 }}>🎬</div>
                      Chưa có video sản phẩm
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {videos.map((url, i) => (
                        <div key={i} style={{
                          borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card2)',
                          padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                        }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3, fontWeight: 700 }}>VIDEO #{i + 1}</div>
                            <div style={{ fontSize: 12, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {url}
                            </div>
                          </div>
                          <button type="button" onClick={() => removeVideo(i)} style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <Trash2 size={12} color="var(--primary)" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: 10, background: 'var(--card2)', borderRadius: 10, padding: '10px 14px', fontSize: 11, color: 'var(--text2)', border: '1px solid var(--border)' }}>
                    💡 Video sẽ được lưu cùng dữ liệu sản phẩm và tự hiện thành thumbnail "Video" ở trang chi tiết sản phẩm.
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 22px', borderTop: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexShrink: 0, background: 'var(--card2)', gap: 10, flexWrap: 'wrap',
        }}>
          <div style={{ fontSize: 11, color: 'var(--text3)' }}>
            {saving ? '🔄 Đang lưu vào Database...'
              : isCreate ? '✨ Tạo sản phẩm mới — điền đủ 4 tab'
              : `📦 Sản phẩm #${productId} — lưu trực tiếp MySQL`}
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <button type="button" onClick={onClose} style={{
              padding: '8px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer',
              border: '1.5px solid var(--border)', background: 'transparent', color: 'var(--text2)',
            }}>Hủy</button>
            <button type="button" onClick={handleSave} disabled={saving || loading} style={{
              padding: '8px 22px', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 700,
              background: saving || loading ? 'var(--border)'
                : isCreate ? '#22c55e' : 'var(--primary)',
              color: '#fff', cursor: saving || loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', gap: 7, opacity: saving || loading ? 0.7 : 1,
              transition: 'all 0.2s',
            }}>
              {saving
                ? <><RefreshCw size={14} style={{ animation: 'pmSpin .8s linear infinite' }} /> Đang lưu...</>
                : isCreate ? <><Package size={14} /> Thêm vào Database</>
                : <><Save size={14} /> Lưu vào Database</>
              }
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pmSpin { to { transform: rotate(360deg); } }
        select { color: var(--text); }
        select option { background: var(--card); color: var(--text); }
      `}</style>
    </>
  );

  /* Render ra document.body để thoát khỏi CSS transform của AdminRoute */
  return createPortal(modal, document.body);
}
