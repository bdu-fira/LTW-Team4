/* ══════════════════════════════════════
   HKL STORE — Type Definitions
   ══════════════════════════════════════ */

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  specs: Record<string, string>;
  colors: string[];
  isHot?: boolean;
  isNew?: boolean;
  isSale?: boolean;
  salePercent?: number;
  studentDiscount?: boolean;
  memberDiscount?: number;
  stock: number;
  sales?: number;
  description?: string;
}

export interface CartItem extends Product {
  qty: number;
  selectedColor?: string;
}

export interface User {
  id?: string;
  name: string;
  phone: string;
  email: string;
  avatar?: string;
  rank: 'HKL-Member' | 'HKL-MEM' | 'HKL-VIP';
  role?: 'admin' | 'user' | 'support';
  points: number;
  joinDate?: string;
  dob?: string;
  isStudent?: boolean;
  addresses?: { id: string; name: string; phone: string; location: string; isDefault?: boolean }[];
}

export interface Order {
  id: string;
  date: string;
  items: { name: string; qty: number; price: number; image?: string }[];
  total: number;
  status: 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';
  address?: string;
  payment?: string;
  payment_method?: string;
}

export interface Review {
  id: number;
  user: string;
  avatar: string;
  rating: number;
  date: string;
  text: string;
  helpful: number;
  tags?: string[];
  images?: string[];
  replies?: {
    id: number | string;
    user: string;
    role?: 'admin' | 'support' | 'user';
    text: string;
    date: string;
  }[];
}

export interface Brand {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface CheckoutInfo {
  name: string;
  phone: string;
  email: string;
  address: string;
  province: string;
  note: string;
}

export interface AppContextType {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  toggleTheme: () => void;
  user: User | null;
  setUser: (u: User | null) => void;
  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (id: number) => void;
  updateCartQty: (id: number, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  favorites: Product[];
  toggleFavorite: (product: Product) => void;
  isFavorite: (id: number) => boolean;
  orders: Order[];
  addOrder: (order: Order) => void;
  notify: (msg: string, type?: 'success' | 'error' | 'warning') => void;
  searchHistory: string[];
  addSearchHistory: (q: string) => void;
}

export const PROVINCES = [
  'Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng',
  'Biên Hòa', 'Huế', 'Nha Trang', 'Vũng Tàu', 'Đà Lạt',
  'Bình Dương', 'Long An', 'Tây Ninh', 'Bến Tre', 'Quảng Ninh',
  'Bắc Ninh', 'Thanh Hóa', 'Nghệ An', 'Thái Nguyên', 'Lâm Đồng',
];

export const BRANDS: Brand[] = [
  { id: 'apple', name: 'Apple' },
  { id: 'samsung', name: 'Samsung' },
  { id: 'xiaomi', name: 'Xiaomi' },
  { id: 'oppo', name: 'OPPO' },
  { id: 'vivo', name: 'Vivo' },
  { id: 'realme', name: 'Realme' },
  { id: 'nothing', name: 'Nothing' },
  { id: 'honor', name: 'HONOR' },
  { id: 'asus', name: 'ASUS' },
  { id: 'dell', name: 'Dell' },
  { id: 'hp', name: 'HP' },
  { id: 'lenovo', name: 'Lenovo' },
  { id: 'acer', name: 'Acer' },
  { id: 'msi', name: 'MSI' },
  { id: 'sony', name: 'Sony' },
  { id: 'gopro', name: 'GoPro' },
  { id: 'insta360', name: 'Insta360' },
  { id: 'dji', name: 'DJI' },
];

export const CATEGORIES: Category[] = [
  { id: 'phone', name: 'Điện thoại' },
  { id: 'laptop', name: 'Laptop' },
  { id: 'tablet', name: 'Tablet' },
  { id: 'watch', name: 'Đồng hồ TM' },
  { id: 'audio', name: 'Âm thanh' },
  { id: 'camera', name: 'Camera' },
  { id: 'pc', name: 'PC & Màn hình' },
  { id: 'accessory', name: 'Phụ kiện' },
];

/* ══════════════════════════════════════
   PRODUCTS — Đồng bộ từ DB wdbbandocongnghe2
   (41 sản phẩm, voucher GiamGia10 = -10%)
   ══════════════════════════════════════ */
export const PRODUCTS: Product[] = [
  /* ── APPLE ── */
  {
    id: 1, name: 'iPhone 17 Pro Max 1TB Cam Vũ Trụ', brand: 'apple', category: 'phone',
    price: 42291000, oldPrice: 46990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-max.png',
    rating: 5, reviews: 42,
    specs: { 'Chip': 'A20 Pro', 'RAM': '8GB', 'Bộ nhớ': '1TB', 'Màn hình': '6.9" Super Retina XDR OLED', 'Camera sau': '48MP + 48MP + 12MP', 'Pin': '5000mAh', 'Hệ điều hành': 'iOS 26' },
    colors: ['Cam Vũ Trụ', 'Đen', 'Trắng', 'Titan Tự Nhiên'],
    isHot: true, isNew: true, isSale: true, salePercent: 10, studentDiscount: true, memberDiscount: 450000, stock: 35,
    description: 'Siêu phẩm cao cấp nhất, màu Cam Vũ Trụ độc quyền, chip A20.',
  },
  {
    id: 2, name: 'iPhone 17 Pro 256GB Cam Vũ Trụ', brand: 'apple', category: 'phone',
    price: 30591000, oldPrice: 33990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro.png',
    rating: 5, reviews: 38,
    specs: { 'Chip': 'A19 Pro', 'RAM': '8GB', 'Bộ nhớ': '256GB', 'Màn hình': '6.3" Super Retina XDR OLED', 'Camera sau': '48MP + 48MP + 12MP', 'Pin': '4685mAh', 'Hệ điều hành': 'iOS 26' },
    colors: ['Cam Vũ Trụ', 'Bạc', 'Xanh Đậm', 'Đen'],
    isHot: true, isNew: true, isSale: true, salePercent: 10, studentDiscount: true, memberDiscount: 340000, stock: 50,
    description: 'Thiết kế Titan siêu nhẹ, màu Cam Vũ Trụ cực hot.',
  },
  {
    id: 3, name: 'iPhone 16 Pro Max 256GB Titan Sa Mạc', brand: 'apple', category: 'phone',
    price: 34490000, oldPrice: 36990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-16-pro-max.png',
    rating: 5, reviews: 55,
    specs: { 'Chip': 'A18 Pro', 'RAM': '8GB', 'Bộ nhớ': '256GB', 'Màn hình': '6.9" Super Retina XDR OLED', 'Camera sau': '48MP + 48MP + 12MP', 'Pin': '4685mAh', 'Hệ điều hành': 'iOS 18' },
    colors: ['Titan Sa Mạc', 'Titan Đen', 'Titan Trắng', 'Titan Tự Nhiên'],
    isHot: true, isSale: true, salePercent: 7, studentDiscount: true, memberDiscount: 340000, stock: 65,
    description: 'Hàng chính hãng VN/A, Camera 48MP đỉnh cao.',
  },
  {
    id: 4, name: 'iPad Pro M5 13 inch Tandem OLED', brand: 'apple', category: 'tablet',
    price: 31990000, oldPrice: 35000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/ipad-pro-m4-13-inch.png',
    rating: 5, reviews: 24,
    specs: { 'Chip': 'Apple M5', 'RAM': '16GB', 'Bộ nhớ': '256GB', 'Màn hình': '13" Tandem OLED Ultra Retina XDR', 'Pin': '10 giờ', 'Hệ điều hành': 'iPadOS 18' },
    colors: ['Bạc', 'Xám'],
    isNew: true, isHot: true, stock: 28,
    description: 'Màn hình OLED kép, siêu mỏng, hiệu năng vô đối.',
  },
  {
    id: 5, name: 'AirPods Pro Gen 3', brand: 'apple', category: 'audio',
    price: 6990000, oldPrice: 7990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/i/airpods-pro-3.png',
    rating: 5, reviews: 35,
    specs: { 'Chip': 'H3', 'Pin': '6 giờ (30 giờ case)', 'Chống ồn': 'Chủ động thích ứng AI', 'Kết nối': 'Bluetooth 5.4', 'Cổng sạc': 'USB-C' },
    colors: ['Trắng'],
    isNew: true, isHot: true, isSale: true, salePercent: 13, stock: 100,
    description: 'Chống ồn AI, cổng sạc Type-C mới.',
  },
  {
    id: 6, name: 'Apple Watch Ultra 3', brand: 'apple', category: 'watch',
    price: 23490000, oldPrice: 25990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/p/apple-watch-ultra-2.png',
    rating: 5, reviews: 19,
    specs: { 'Chip': 'S10 SiP', 'Màn hình': '49mm Always-On LTPO OLED', 'Vỏ': 'Titan tự nhiên', 'Pin': '60 giờ', 'GPS': 'Dual-Band L1+L5', 'Độ sâu nước': '100m' },
    colors: ['Titan Tự Nhiên'],
    isNew: true, isHot: true, isSale: true, salePercent: 10, stock: 20,
    description: 'Đồng hồ thông minh thám hiểm, pin siêu trâu.',
  },
  /* ── SAMSUNG ── */
  {
    id: 7, name: 'Samsung Galaxy S26 Ultra 1TB AI', brand: 'samsung', category: 'phone',
    price: 30591000, oldPrice: 33990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra_2.png',
    rating: 5, reviews: 38,
    specs: { 'Chip': 'Snapdragon 8 Elite 2', 'RAM': '12GB', 'Bộ nhớ': '1TB', 'Màn hình': '6.9" Dynamic AMOLED 2X', 'Camera sau': '200MP + 50MP + 50MP + 12MP', 'Pin': '5000mAh' },
    colors: ['Tím Titanium', 'Đen', 'Xanh', 'Bạc'],
    isHot: true, isNew: true, isSale: true, salePercent: 10, studentDiscount: true, memberDiscount: 340000, stock: 42,
    description: 'Đỉnh cao Galaxy AI, Zoom 200x, kèm bút S-Pen.',
  },
  {
    id: 8, name: 'Samsung Galaxy Z Fold8 512GB', brand: 'samsung', category: 'phone',
    price: 38691000, oldPrice: 42990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-z-fold6.png',
    rating: 5, reviews: 14,
    specs: { 'Chip': 'Snapdragon 8 Elite 2', 'RAM': '12GB', 'Bộ nhớ': '512GB', 'Màn hình trong': '7.6" Dynamic AMOLED 2X', 'Màn hình ngoài': '6.3" AMOLED', 'Pin': '4400mAh' },
    colors: ['Xanh Hải Quân', 'Trắng Kem', 'Đen'],
    isNew: true, isHot: true, isSale: true, salePercent: 10, stock: 12,
    description: 'Màn hình gập không nếp gấp, cực kỳ mỏng nhẹ.',
  },
  {
    id: 9, name: 'Samsung Galaxy Tab S11 Ultra', brand: 'samsung', category: 'tablet',
    price: 25990000, oldPrice: 28990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-tab-s10-ultra.png',
    rating: 5, reviews: 16,
    specs: { 'Chip': 'Snapdragon 8 Gen 4', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '14.6" Dynamic AMOLED 2X', 'Pin': '11200mAh', 'Hệ điều hành': 'Android 16' },
    colors: ['Xám', 'Kem'],
    isNew: true, isSale: true, salePercent: 10, stock: 22,
    description: 'Màn hình 14.6 inch siêu lớn cho công việc và giải trí.',
  },
  {
    id: 10, name: 'Samsung Galaxy Buds 3 Pro', brand: 'samsung', category: 'audio',
    price: 4990000, oldPrice: 5990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-buds-3-pro.png',
    rating: 4, reviews: 22,
    specs: { 'Driver': 'Coaxial 2-way', 'Pin': '6 giờ (30 giờ case)', 'Chống ồn': 'ANC Thích Ứng', 'Kết nối': 'Bluetooth 5.4' },
    colors: ['Bạc', 'Đen'],
    isSale: true, salePercent: 17, stock: 80,
    description: 'Âm thanh Hi-Fi 24bit cao cấp.',
  },
  {
    id: 11, name: 'Samsung Galaxy Watch 7 Pro', brand: 'samsung', category: 'watch',
    price: 8990000, oldPrice: 9990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-watch-ultra.png',
    rating: 4, reviews: 18,
    specs: { 'Màn hình': '47mm AMOLED', 'Pin': '60 giờ', 'Tính năng': 'Đo huyết áp, nhịp tim, SpO2', 'GPS': 'Siêu chính xác', 'Hệ điều hành': 'Wear OS 5' },
    colors: ['Đen', 'Trắng Kem'],
    isNew: true, isSale: true, salePercent: 10, stock: 45,
    description: 'Đo huyết áp, nhịp tim và phân tích cơ thể.',
  },
  /* ── XIAOMI ── */
  {
    id: 12, name: 'Xiaomi 16 Ultra Leica', brand: 'xiaomi', category: 'phone',
    price: 27490000, oldPrice: 30000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-15-ultra.png',
    rating: 5, reviews: 18,
    specs: { 'Chip': 'Snapdragon 8 Elite 2', 'RAM': '16GB', 'Bộ nhớ': '512GB', 'Màn hình': '6.73" AMOLED 120Hz', 'Camera sau': '200MP Leica', 'Pin': '6100mAh', 'Sạc': '150W' },
    colors: ['Đen', 'Trắng'],
    isHot: true, isNew: true, isSale: true, salePercent: 8, stock: 30,
    description: 'Camera Leica 1 inch, Sạc nhanh 150W.',
  },
  {
    id: 13, name: 'Xiaomi Pad 7 Pro 12.4 inch', brand: 'xiaomi', category: 'tablet',
    price: 12900000, oldPrice: 14500000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png',
    rating: 5, reviews: 13,
    specs: { 'Chip': 'Snapdragon 8s Gen 3', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '12.4" LCD 144Hz', 'Pin': '10000mAh', 'Sạc': '45W' },
    colors: ['Đen', 'Xanh', 'Xám'],
    isNew: true, isSale: true, salePercent: 11, stock: 35,
    description: 'Tablet chiến game 144Hz giá tốt.',
  },
  /* ── OPPO ── */
  {
    id: 14, name: 'Oppo Find X8 Pro 5G', brand: 'oppo', category: 'phone',
    price: 24900000, oldPrice: 27000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-x8-pro.png',
    rating: 5, reviews: 11,
    specs: { 'Chip': 'Dimensity 9400', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '6.82" AMOLED 120Hz', 'Camera sau': '50MP + 50MP + 50MP Hasselblad', 'Pin': '5910mAh' },
    colors: ['Đen', 'Trắng Ngọc Trai'],
    isNew: true, isSale: true, salePercent: 8, stock: 25,
    description: 'Chuyên gia chân dung với cụm camera Hasselblad.',
  },
  {
    id: 15, name: 'Oppo Enco X3', brand: 'oppo', category: 'audio',
    price: 3500000, oldPrice: 3990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-enco-free3.png',
    rating: 4, reviews: 9,
    specs: { 'Driver': '11mm + 6mm', 'Pin': '5 giờ (25 giờ case)', 'Chống ồn': 'ANC 49dB', 'Kết nối': 'Bluetooth 5.4' },
    colors: ['Trắng', 'Đen'],
    isSale: true, salePercent: 12, stock: 60,
    description: 'Tai nghe True Wireless âm thanh vòm.',
  },
  /* ── VIVO ── */
  {
    id: 16, name: 'Vivo X200 Pro 5G', brand: 'vivo', category: 'phone',
    price: 22990000, oldPrice: 25000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/v/i/vivo-x200-ultra.png',
    rating: 5, reviews: 9,
    specs: { 'Chip': 'Dimensity 9400', 'RAM': '16GB', 'Bộ nhớ': '512GB', 'Màn hình': '6.82" AMOLED 120Hz', 'Camera sau': '200MP + 50MP + 50MP Zeiss', 'Pin': '6000mAh' },
    colors: ['Đen', 'Trắng'],
    isNew: true, isHot: true, isSale: true, salePercent: 8, stock: 20,
    description: 'Camera ống kính Zeiss siêu nét.',
  },
  {
    id: 17, name: 'Vivo Pad 3 Pro 13 inch', brand: 'vivo', category: 'tablet',
    price: 14500000, oldPrice: 16000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png',
    rating: 4, reviews: 7,
    specs: { 'Chip': 'Dimensity 9300+', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '13" 144Hz', 'Pin': '11500mAh' },
    colors: ['Đen', 'Xanh'],
    isNew: true, isSale: true, salePercent: 9, stock: 18,
  },
  /* ── REALME ── */
  {
    id: 18, name: 'Realme GT 6 Pro 5G', brand: 'realme', category: 'phone',
    price: 15990000, oldPrice: 17500000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/r/e/realme-gt-6.png',
    rating: 4, reviews: 12,
    specs: { 'Chip': 'Snapdragon 8s Gen 3', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '6.78" AMOLED 120Hz', 'Pin': '5500mAh', 'Sạc': '120W' },
    colors: ['Đen', 'Trắng', 'Xanh'],
    isNew: true, isSale: true, salePercent: 9, stock: 40,
    description: 'Điện thoại gaming tầm trung hiệu năng cao.',
  },
  {
    id: 19, name: 'Realme Buds Air 6 Pro', brand: 'realme', category: 'audio',
    price: 1890000, oldPrice: 2200000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/r/e/realme-buds-air-5-pro.png',
    rating: 4, reviews: 15,
    specs: { 'Driver': '11mm', 'Pin': '8 giờ (36 giờ case)', 'Chống ồn': 'ANC 50dB', 'Kết nối': 'Bluetooth 5.3' },
    colors: ['Trắng', 'Vàng Nhạt'],
    isSale: true, salePercent: 14, stock: 90,
    description: 'Tai nghe chống ồn giá hạt dẻ.',
  },
  /* ── NOTHING ── */
  {
    id: 20, name: 'Nothing Phone (3) 256GB', brand: 'nothing', category: 'phone',
    price: 16500000, oldPrice: 18000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/n/o/nothing-phone-3a-pro.png',
    rating: 5, reviews: 11,
    specs: { 'Chip': 'Snapdragon 8 Gen 3', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '6.77" AMOLED 120Hz', 'Camera sau': '50MP + 50MP + 50MP', 'Pin': '5000mAh' },
    colors: ['Đen', 'Trắng'],
    isNew: true, isHot: true, isSale: true, salePercent: 8, stock: 40,
    description: 'Thiết kế trong suốt tích hợp dải LED Glyph.',
  },
  {
    id: 21, name: 'Nothing Ear (3)', brand: 'nothing', category: 'audio',
    price: 3490000, oldPrice: 3990000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/n/o/nothing-ear-2.png',
    rating: 5, reviews: 8,
    specs: { 'Driver': '11mm', 'Pin': '6 giờ (36 giờ case)', 'Chống ồn': 'ANC Thích Ứng', 'Kết nối': 'Bluetooth 5.3' },
    colors: ['Trắng', 'Đen'],
    isSale: true, salePercent: 13, stock: 55,
    description: 'Tai nghe thiết kế trong suốt dị biệt.',
  },
  /* ── HONOR ── */
  {
    id: 22, name: 'Honor Magic 7 Pro 512GB', brand: 'honor', category: 'phone',
    price: 23990000, oldPrice: 26000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/h/o/honor-magic7-pro.png',
    rating: 4, reviews: 10,
    specs: { 'Chip': 'Kirin 9020', 'RAM': '12GB', 'Bộ nhớ': '512GB', 'Màn hình': '6.8" OLED 120Hz Cong', 'Camera sau': '50MP + 50MP + 200MP', 'Pin': '5850mAh' },
    colors: ['Đen', 'Trắng', 'Xanh'],
    isNew: true, isSale: true, salePercent: 8, stock: 25,
    description: 'Màn hình OLED cong tràn viền đẹp mắt.',
  },
  {
    id: 23, name: 'Honor MagicPad 2 12.3 inch', brand: 'honor', category: 'tablet',
    price: 13900000, oldPrice: 15500000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png',
    rating: 4, reviews: 6,
    specs: { 'Chip': 'Kirin 9000S', 'RAM': '8GB', 'Bộ nhớ': '256GB', 'Màn hình': '12.3" 144Hz', 'Pin': '10100mAh' },
    colors: ['Xám', 'Đen'],
    isSale: true, salePercent: 10, stock: 18,
    description: 'Tablet hỗ trợ công việc đa nhiệm.',
  },
  /* ── ACER ── */
  {
    id: 24, name: 'Laptop Acer Predator Helios 18', brand: 'acer', category: 'laptop',
    price: 55000000, oldPrice: 60000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/c/acer-predator-helios-18.png',
    rating: 5, reviews: 11,
    specs: { 'CPU': 'Intel Core i9-14900HX', 'RAM': '32GB DDR5', 'Bộ nhớ': '2TB SSD', 'Màn hình': '18" QHD+ 165Hz', 'Card đồ họa': 'RTX 5080 16GB', 'Pin': '90Wh' },
    colors: ['Đen Predator'],
    isHot: true, isSale: true, salePercent: 8, stock: 10,
    description: 'Quái vật Gaming RTX 5080.',
  },
  {
    id: 25, name: 'Màn hình Acer Nitro 27 inch 2K 180Hz', brand: 'acer', category: 'pc',
    price: 6500000, oldPrice: 7500000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/man-hinh-acer-nitro-27.png',
    rating: 4, reviews: 20,
    specs: { 'Kích thước': '27 inch', 'Độ phân giải': '2K 2560x1440', 'Tần số quét': '180Hz', 'Panel': 'IPS', 'Thời gian phản hồi': '1ms' },
    colors: ['Đen'],
    isSale: true, salePercent: 13, stock: 30,
    description: 'Màn hình chiến game siêu mượt.',
  },
  /* ── ASUS ── */
  {
    id: 26, name: 'Laptop Asus ROG Zephyrus G16 2025', brand: 'asus', category: 'laptop',
    price: 48900000, oldPrice: 52000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-zephyrus-g16-2025.png',
    rating: 5, reviews: 15,
    specs: { 'CPU': 'AMD Ryzen 9 AI HX 370', 'RAM': '32GB LPDDR5X', 'Bộ nhớ': '1TB SSD', 'Màn hình': '16" 2.5K OLED 240Hz', 'Card đồ họa': 'RTX 5070 Ti 12GB', 'Trọng lượng': '1.8kg' },
    colors: ['Nhôm Nguyên Khối'],
    isHot: true, isNew: true, isSale: true, salePercent: 6, stock: 15,
    description: 'Laptop Gaming nhôm nguyên khối, siêu mỏng.',
  },
  {
    id: 27, name: 'PC Asus ROG Strix G15 Gaming', brand: 'asus', category: 'pc',
    price: 32000000, oldPrice: 35000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-strix-g16-2025.png',
    rating: 4, reviews: 8,
    specs: { 'CPU': 'AMD Ryzen 7 7700X', 'RAM': '32GB DDR5', 'Bộ nhớ': '1TB SSD', 'Card đồ họa': 'RTX 5070 12GB', 'Hệ điều hành': 'Windows 11' },
    colors: ['Đen ROG'],
    isSale: true, salePercent: 9, stock: 12,
    description: 'Máy bộ PC Gaming lắp sẵn tiện lợi.',
  },
  /* ── DELL ── */
  {
    id: 28, name: 'Laptop Dell XPS 16 2026', brand: 'dell', category: 'laptop',
    price: 52000000, oldPrice: 56000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/e/dell-xps-15-9530.png',
    rating: 5, reviews: 14,
    specs: { 'CPU': 'Intel Core Ultra 9 285H', 'RAM': '32GB LPDDR5X', 'Bộ nhớ': '1TB SSD', 'Màn hình': '16" 4K+ OLED 120Hz', 'Card đồ họa': 'RTX 5070 8GB', 'Pin': '99.5Wh' },
    colors: ['Bạc', 'Đen'],
    isNew: true, isHot: true, isSale: true, salePercent: 7, stock: 10,
    description: 'Thiết kế sang trọng đẳng cấp doanh nhân.',
  },
  {
    id: 29, name: 'Màn hình Dell UltraSharp 32 inch 4K', brand: 'dell', category: 'pc',
    price: 18500000, oldPrice: 20000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/man-hinh-dell-27-s2722dc.png',
    rating: 5, reviews: 18,
    specs: { 'Kích thước': '32 inch', 'Độ phân giải': '4K 3840x2160', 'Panel': 'IPS', 'Color Gamut': 'sRGB 100%, DCI-P3 95%', 'Kết nối': 'USB-C 90W, HDMI 2.1' },
    colors: ['Đen'],
    isSale: true, salePercent: 8, stock: 20,
    description: 'Màn hình chuyên đồ họa chuẩn màu.',
  },
  /* ── LENOVO ── */
  {
    id: 30, name: 'Laptop Lenovo Legion 9i Gen 10', brand: 'lenovo', category: 'laptop',
    price: 65000000, oldPrice: 70000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/e/lenovo-ideapad-5-pro-16.png',
    rating: 5, reviews: 12,
    specs: { 'CPU': 'Intel Core i9-14900HX', 'RAM': '64GB DDR5', 'Bộ nhớ': '2TB SSD', 'Màn hình': '16" Mini-LED 240Hz', 'Card đồ họa': 'RTX 5080 16GB', 'Tản nhiệt nước': 'Tích hợp' },
    colors: ['Carbon Đen'],
    isHot: true, isSale: true, salePercent: 7, stock: 8,
    description: 'Laptop tản nhiệt nước tích hợp cực xịn.',
  },
  {
    id: 31, name: 'Tablet Lenovo Legion Y700 8.8 inch', brand: 'lenovo', category: 'tablet',
    price: 11500000, oldPrice: 13000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png',
    rating: 4, reviews: 9,
    specs: { 'Chip': 'Snapdragon 8 Gen 3', 'RAM': '12GB', 'Bộ nhớ': '256GB', 'Màn hình': '8.8" 144Hz AMOLED', 'Pin': '6550mAh' },
    colors: ['Xám Titan'],
    isSale: true, salePercent: 12, stock: 20,
    description: 'Máy tính bảng 8 inch chuyên chơi game.',
  },
  /* ── HP ── */
  {
    id: 32, name: 'Laptop HP Spectre x360 14 2026', brand: 'hp', category: 'laptop',
    price: 38900000, oldPrice: 42000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/h/p/hp-envy-x360-16.png',
    rating: 5, reviews: 16,
    specs: { 'CPU': 'Intel Core Ultra 7 258V', 'RAM': '32GB LPDDR5X', 'Bộ nhớ': '1TB SSD', 'Màn hình': '14" 2.8K OLED 120Hz Touch', 'Pin': '17 giờ', 'Trọng lượng': '1.4kg' },
    colors: ['Vàng Đen', 'Bạc Tự Nhiên'],
    isNew: true, isSale: true, salePercent: 7, stock: 15,
    description: 'Laptop doanh nhân xoay gập 360 độ.',
  },
  {
    id: 33, name: 'PC HP Omen 45L Gaming Desktop', brand: 'hp', category: 'pc',
    price: 45000000, oldPrice: 50000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-strix-g16-2025.png',
    rating: 4, reviews: 7,
    specs: { 'CPU': 'Intel Core i9-14900K', 'RAM': '32GB DDR5', 'Bộ nhớ': '2TB SSD', 'Card đồ họa': 'RTX 5080 16GB', 'Tản nhiệt': 'AIO 360mm' },
    colors: ['Đen Kính'],
    isSale: true, salePercent: 10, stock: 6,
    description: 'PC thùng kính sang trọng, làm mát tốt.',
  },
  /* ── MSI ── */
  {
    id: 34, name: 'Laptop MSI Titan 18 HX AI', brand: 'msi', category: 'laptop',
    price: 85500000, oldPrice: 95000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/s/msi-titan-18-hx.png',
    rating: 5, reviews: 8,
    specs: { 'CPU': 'Intel Core i9-14980HX', 'RAM': '64GB DDR5', 'Bộ nhớ': '4TB SSD', 'Màn hình': '18" 4K Mini-LED 120Hz', 'Card đồ họa': 'RTX 5090 24GB', 'Cổng': 'Thunderbolt 5' },
    colors: ['Đen'],
    isHot: true, isSale: true, salePercent: 10, stock: 5,
    description: 'Laptop thay thế PC mạnh nhất thế giới.',
  },
  {
    id: 35, name: 'Màn hình MSI MPG 32 QD-OLED 240Hz', brand: 'msi', category: 'pc',
    price: 25000000, oldPrice: 28000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/man-hinh-acer-nitro-27.png',
    rating: 5, reviews: 14,
    specs: { 'Kích thước': '32 inch', 'Độ phân giải': '4K QD-OLED', 'Tần số quét': '240Hz', 'Thời gian phản hồi': '0.03ms', 'HDR': 'DisplayHDR True Black 400' },
    colors: ['Đen'],
    isNew: true, isSale: true, salePercent: 11, stock: 12,
    description: 'Màn hình OLED đem lại màu đen sâu thẳm.',
  },
  /* ── GOPRO ── */
  {
    id: 36, name: 'GoPro Hero 14 Black', brand: 'gopro', category: 'camera',
    price: 11500000, oldPrice: 12500000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro-hero-13-black.png',
    rating: 5, reviews: 22,
    specs: { 'Sensor': '23MP', 'Video': '5.3K/60fps', 'Chống rung': 'HyperSmooth 6.0', 'Pin': '1800mAh', 'Chống nước': '10m không cần vỏ', 'GPS': 'Tích hợp' },
    colors: ['Đen'],
    isNew: true, isHot: true, isSale: true, salePercent: 8, stock: 30,
    description: 'Camera hành trình chống rung 6.0.',
  },
  {
    id: 37, name: 'Gậy GoPro 3-Way 2.0 Lightweight', brand: 'gopro', category: 'accessory',
    price: 1600000, oldPrice: 1900000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro-handler-floating-grip.png',
    rating: 4, reviews: 18,
    specs: { 'Chức năng': '3-trong-1: Gậy, Tay cầm, Chân máy', 'Chiều dài': '9.8–19.7 inch', 'Tải trọng': '500g' },
    colors: ['Đen'],
    isSale: true, salePercent: 16, stock: 50,
    description: 'Gậy mở rộng đa năng chính hãng GoPro.',
  },
  /* ── INSTA360 ── */
  {
    id: 38, name: 'Camera Insta360 X5 360° 8K', brand: 'insta360', category: 'camera',
    price: 12900000, oldPrice: 14000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/n/insta360-x4.png',
    rating: 5, reviews: 10,
    specs: { 'Sensor': '1/1.28" CMOS', 'Video': '8K/30fps 360°', 'Chống rung': 'FlowState', 'Pin': '2290mAh', 'Chống nước': '10m không cần vỏ' },
    colors: ['Đen'],
    isNew: true, isHot: true, isSale: true, salePercent: 8, stock: 20,
    description: 'Quay video 360 độ độ phân giải 8K.',
  },
  {
    id: 39, name: 'Gậy tàng hình Insta360 Invisible 114cm', brand: 'insta360', category: 'accessory',
    price: 650000, oldPrice: 800000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro-handler-floating-grip.png',
    rating: 4, reviews: 25,
    specs: { 'Chiều dài': '34–114cm', 'Chất liệu': 'Carbon fiber siêu nhẹ', 'Khả năng': 'Tàng hình trong video 360' },
    colors: ['Đen'],
    isSale: true, salePercent: 19, stock: 80,
    description: 'Tự động biến mất trong khung hình 360.',
  },
  /* ── DJI ── */
  {
    id: 40, name: 'Flycam DJI Mini 5 Pro Fly More', brand: 'dji', category: 'camera',
    price: 21000000, oldPrice: 23000000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/j/dji-mini-4-pro.png',
    rating: 5, reviews: 20,
    specs: { 'Camera': '4/3" CMOS 48MP', 'Video': '4K/120fps', 'Thời gian bay': '46 phút', 'Trọng lượng': '249g', 'Phạm vi': '20km', 'Chướng ngại vật': '6 hướng' },
    colors: ['Xám'],
    isNew: true, isHot: true, isSale: true, salePercent: 9, stock: 18,
    description: 'Flycam siêu nhẹ dưới 250g, cảm biến đa hướng.',
  },
  {
    id: 41, name: 'DJI Osmo Pocket 4 Creator Combo', brand: 'dji', category: 'camera',
    price: 14500000, oldPrice: 15500000,
    image: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/j/dji-osmo-pocket-3.png',
    rating: 5, reviews: 16,
    specs: { 'Cảm biến': '1" CMOS', 'Video': '4K/120fps', 'Gimbal': '3 trục ổn định AI', 'Pin': '2300mAh (135 phút)', 'Màn hình': '2" cảm ứng' },
    colors: ['Đen', 'Trắng Kem'],
    isNew: true, isHot: true, isSale: true, salePercent: 6, stock: 25,
    description: 'Camera cầm tay siêu nhỏ gọn chống rung gimbal.',
  },
];

export const SAMPLE_REVIEWS: Review[] = [
  { id: 1, user: 'Phạm Chính Thiện', avatar: 'P', rating: 5, date: '1 ngày trước', text: 'Cấu hình rất mạnh, máy chạy mượt mà. Camera chụp rất đẹp, rất hài lòng với sản phẩm này.', helpful: 12 },
  { id: 2, user: 'Hoàng Minh Thành', avatar: 'H', rating: 5, date: '4 ngày trước', text: 'Hiệu năng siêu mạnh mẽ, thời lượng pin cực khủng, chất lượng camera chụp đẹp, chuyên nghiệp. Rất đáng đồng tiền bỏ ra.', helpful: 8, tags: ['Hiệu năng mạnh', 'Pin trâu', 'Camera đẹp'] },
  { id: 3, user: 'Nguyễn Hữu Vinh', avatar: 'N', rating: 5, date: '1 tuần trước', text: 'Điện thoại đẹp quá, hiệu năng mạnh mẽ, camera sắc nét. Giao hàng nhanh, đóng gói cẩn thận.', helpful: 15, tags: ['Hiệu năng mạnh', 'Camera đẹp'] },
  { id: 4, user: 'Tuyền', avatar: 'T', rating: 4, date: '2 tuần trước', text: 'Sản phẩm tốt, giao hàng nhanh. HKL-Member được giảm giá thêm nữa rất thích.', helpful: 5 },
  { id: 5, user: 'Huỳnh Hạnh', avatar: 'H', rating: 5, date: '3 ngày trước', text: 'Mua cho bạn gái, bạn gái rất thích. Màu cam vũ trụ đẹp xuất sắc!', helpful: 20 },
];

// Helpers
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
};

export const getStatusLabel = (status: Order['status']): { text: string; color: string } => {
  const map: Record<string, { text: string; color: string }> = {
    pending:    { text: 'Chờ xác nhận',    color: 'var(--gold)'    },
    processing: { text: 'Đã thanh toán',   color: '#10b981'       },
    confirmed:  { text: 'Đã xác nhận',     color: 'var(--blue)'   },
    shipping:   { text: 'Đang giao hàng',  color: 'var(--blue)'   },
    delivered:  { text: 'Đã nhận hàng',    color: 'var(--green)'  },
    cancelled:  { text: 'Đã hủy',          color: 'var(--primary)' },
  };
  return map[status] || { text: status, color: 'var(--text2)' };
};