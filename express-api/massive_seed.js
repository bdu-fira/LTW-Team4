const mysql = require("mysql2/promise");

const brands = {
  apple: 1, samsung: 2, xiaomi: 3, oppo: 4, vivo: 5, realme: 6, nothing: 7, honor: 8,
  acer: 9, asus: 10, dell: 11, lenovo: 12, hp: 13, msi: 14, gopro: 15, insta360: 16, dji: 17,
  lg: 18 // LG for monitors fallback
};

const cats = {
  phone: 1, laptop: 2, camera: 3, acc: 4, audio: 5, tablet: 6, watch: 7, monitor: 8
};

const products = [
  // ================= APPLE =================
  {
    name: "iPhone 15 Pro Max (256GB | 512GB | 1TB) | Chính hãng VN/A",
    price: 29490000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-15-pro-max_3.png",
    description: "Thiết kế Titan chuẩn hàng không vũ trụ siêu nhẹ. Trải nghiệm giải trí và chơi game cực mượt với vi xử lý A17 Pro (ray tracing phần cứng). Nút Action Button tùy chỉnh phím tắt siêu nhanh. Camera chính 48MP zoom quang 5X độc quyền.",
    brand: brands.apple, category: cats.phone,
    specs: { "Màn hình": "6.7 inch Super Retina XDR OLED", "Chip": "Apple A17 Pro", "RAM": "8GB", "Camera": "Chính 48MP + Siêu rộng 12MP + Tele 12MP zoom 5X", "Pin": "4422 mAh, Sạc nhanh 20W", "Trọng lượng": "221g" }
  },
  {
    name: "iPhone 15 Pro (128GB | 256GB | 512GB)",
    price: 24990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-15-pro_2_1.png",
    description: "Nhỏ gọn nhưng mang sức mạnh Titan. Màn hình 6.1 inch cầm lọt thỏm trong lòng bàn tay. Apple A17 Pro chơi mượt các tựa game console. Camera 48MP chụp chân dung thế hệ mới.",
    brand: brands.apple, category: cats.phone,
    specs: { "Màn hình": "6.1 inch Super Retina XDR OLED", "Chip": "Apple A17 Pro", "RAM": "8GB", "Camera": "12MP Tele zoom 3X", "Pin": "3274 mAh" }
  },
  {
    name: "iPhone 15 Plus (128GB | 256GB)",
    price: 22490000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-15-plus_1__1.png",
    description: "Diện tích màn hình rộng, pin dùng thả ga 2 ngày. Có Dynamic Island độc đáo thay thế tai thỏ. Chip A16 Bionic tối ưu và mát mẻ.",
    brand: brands.apple, category: cats.phone,
    specs: { "Màn hình": "6.7 inch OLED", "Chip": "Apple A16 Bionic", "RAM": "6GB", "Pin": "4383 mAh", "Tính năng": "Dynamic Island, Cổng Type-C" }
  },
  {
    name: "MacBook Pro 14 M3 Pro 2023 (18GB | 512GB)",
    price: 49990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/macbook-pro-14-inch-m3-pro_1.png",
    description: "Sức mạnh M3 Pro 11-core vượt trội, băng thông 150GB/s giúp render video nặng trong tích tắc. Màn hình Liquid Retina XDR độ sáng 1600 nits. Pin duy trì đến 18 giờ làm việc.",
    brand: brands.apple, category: cats.laptop,
    specs: { "Màn hình": "14.2 inch Liquid Retina XDR", "Chip": "Apple M3 Pro", "RAM": "18GB", "Ổ cứng": "512GB SSD", "Cổng kết nối": "MagSafe 3, 3x Thunderbolt 4, SDXC" }
  },
  {
    name: "MacBook Air 15 M3 2024 (8GB | 256GB | 512GB)",
    price: 32990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/macbook-air-m3-15-inch_1__1.jpg",
    description: "MacBook Air 15 inch mỏng nhẹ tuyệt đối nay đã sở hữu sức mạnh M3 mới. Chạy 2 màn hình ngoài khi gập máy. Không trang bị quạt giúp tản nhiệt hoàn toàn vô thanh.",
    brand: brands.apple, category: cats.laptop,
    specs: { "Màn hình": "15.3 inch Liquid Retina", "Chip": "Apple M3", "RAM": "8GB Unified", "Trọng lượng": "1.51 kg", "Pin": "18 tiếng" }
  },
  {
    name: "iPad Pro 11 M4 2024 (256GB | 512GB | 1TB)",
    price: 28990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/ipad-pro-m4-11-inch-wifi_1.png",
    description: "Tablet mỏng nhẹ nhất thế giới (5.3mm). Trang bị chip M4 tích hợp NPU. Màn hình Tandem OLED cực kỳ chói lọi.",
    brand: brands.apple, category: cats.tablet,
    specs: { "Màn hình": "11 inch Ultra Retina XDR", "Chip": "Apple M4", "Độ mỏng": "5.3mm", "Hỗ trợ": "Apple Pencil Pro" }
  },
  {
    name: "Apple Watch Series 9 45mm GPS",
    price: 10490000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/p/apple-watch-series-9-45mm_1.jpg",
    description: "Đồng hồ thông minh theo dõi sức khỏe đỉnh cao. Chip S9 mới với thao tác Chạm hai lần (màn hình chạm không cần sờ). Độ sáng tăng vọt 2000 nits.",
    brand: brands.apple, category: cats.watch,
    specs: { "Kích thước": "45mm", "Màn hình": "Retina LTPO OLED", "Tính năng": "Đo ECG, Nồng độ oxy, Chạm kép Double Tap" }
  },

  // ================= SAMSUNG =================
  {
    name: "Samsung Galaxy S24 Ultra 5G (256GB | 512GB | 1TB)",
    price: 33990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/s/ss-s24-ultra-xam-222.png",
    description: "Quyền năng Galaxy AI, khoanh vùng tìm kiếm. Khung viền Titanium bền bỉ, màn hình kính chống lóa cực đỉnh. Camera 200MP xuất sắc bắt zoom trong đêm.",
    brand: brands.samsung, category: cats.phone,
    specs: { "Màn hình": "6.8 inch QHD+ Dynamic AMOLED 2X 120Hz", "Chip": "Snapdragon 8 Gen 3 for Galaxy", "RAM": "12GB", "Camera": "200MP OIS, Tele 50MP 5X", "Pin": "5000mAh, sạc nhanh 45W" }
  },
  {
    name: "Samsung Galaxy S24 Plus 5G (256GB | 512GB)",
    price: 26990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s24-plus-den-1_1.jpg",
    description: "Kích thước lý tưởng cùng cấu hình mạnh. Màn hình viền siêu mỏng, độ sáng 2600 nits.",
    brand: brands.samsung, category: cats.phone,
    specs: { "Màn hình": "6.7 inch QHD+", "Chip": "Exynos 2400", "RAM": "12GB", "Pin": "4900mAh" }
  },
  {
    name: "Samsung Galaxy Z Fold5 5G (256GB | 512GB)",
    price: 30990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/z/f/z-fold-5-xanh_2__1.jpg",
    description: "Sự tiến hóa của màn hình gập bản lề giọt nước, nhẹ hơn rất nhiều, làm việc cực kì thoải mái.",
    brand: brands.samsung, category: cats.phone,
    specs: { "Màn hình ngoài": "6.2 inch", "Màn hình trong": "7.6 inch", "Chip": "Snapdragon 8 Gen 2", "Bản lề": "Flex (gập khít 100%)" }
  },
  {
    name: "Samsung Galaxy Z Flip5 5G (256GB | 512GB)",
    price: 20990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/m/sm-f731_zflip5_openfront_mint_230526.jpg",
    description: "Màn hình phụ Flex Window khổng lồ 3.4 inch bao trùm mặt trước. Quay chụp selfie bằng camera chính siêu dễ dàng.",
    brand: brands.samsung, category: cats.phone,
    specs: { "Màn hình phụ": "3.4 inch", "Chip": "Snapdragon 8 Gen 2", "Chống nước": "IPX8", "Pin": "3700 mAh" }
  },
  {
    name: "Samsung Galaxy Tab S9 FE+ WiFi (128GB | 256GB)",
    price: 10990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/a/galaxy-tab-s9-fe-plus_1.jpg",
    description: "Tặng kèm S Pen nam châm. Chống nước IP68. Màn hình tần số quét 90Hz, loa AKG kép Dolby Atmos.",
    brand: brands.samsung, category: cats.tablet,
    specs: { "Màn hình": "12.4 inch WUXGA+", "RAM": "8GB", "S Pen": "Có sẵn trong hộp", "Chuẩn bảo vệ": "Kháng nước chống bụi IP68" }
  },

  // ================= XIAOMI =================
  {
    name: "Xiaomi 14 Ultra 5G (16GB RAM | 512GB)",
    price: 29990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-14-ultra-den-1_1.png",
    description: "Vua chụp ảnh với công nghệ kết hợp với Leica. Khẩu độ tuỳ chỉnh vật lý cực kì bá đạo. Cấu hình mạnh nhất Snapdragon thế hệ mới.",
    brand: brands.xiaomi, category: cats.phone,
    specs: { "Màn hình": "6.73 inch AMOLED 120Hz", "Chip": "Snapdragon 8 Gen 3", "Ống kính": "4 cụm Leica 50MP", "Sạc": "90W có dây, 80W không dây" }
  },
  {
    name: "Xiaomi Redmi Note 13 Pro+ 5G (8GB | 256GB)",
    price: 10990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-redmi-note-13-pro-plus-1_1_2.jpg",
    description: "Đại diện tầm trung cấu hình flagship khủng. Camera 200MP chống rung OIS, sạc siêu cao tốc 120W, màn hình cong tràn hai cạnh mượt mà.",
    brand: brands.xiaomi, category: cats.phone,
    specs: { "Màn hình": "6.67 inch cong 3D", "Camera": "200 MP", "Pin": "5000 mAh - Sạc đầy 19 phút (120W)" }
  },
  {
    name: "Xiaomi Pad 6S Pro (8GB | 256GB)",
    price: 13990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/p/a/pad-6-pro.jpg",
    description: "Màn hình 144Hz tỉ lệ 3:2 vàng cho văn phòng. Chạy Snapdragon 8 Gen 2 dư sức cấu hình chiến Genshin rực lửa.",
    brand: brands.xiaomi, category: cats.tablet,
    specs: { "Màn hình": "12.4 inch 144Hz 3K", "Chip": "Snapdragon 8 Gen 2", "Sạc nhanh": "120W" }
  },

  // ================= OPPO =================
  {
    name: "OPPO Find N3 Fold 5G (16GB RAM | 512GB)",
    price: 41990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-n3_1_1.png",
    description: "Camera hợp tác Hasselblad thách thức Samsung. Màn hình nếp gấp gần như vô hình. Bản lề 1 triệu lần gập. Thiết kế mặt lưng da cao cấp.",
    brand: brands.oppo, category: cats.phone,
    specs: { "Màn hình ngoài": "6.3 inch", "Màn hình trong": "7.8 inch", "Trọng lượng": "239g", "Sạc": "SuperVOOC 67W" }
  },
  {
    name: "OPPO Reno11 F 5G (8GB | 256GB)",
    price: 8590000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-reno11-f_1_1.jpg",
    description: "Ông vua chân dung AI. Làm đẹp làn da trắng hồng chuyên nghiệp. Thiết kế vân đá từ tính lóa mắt.",
    brand: brands.oppo, category: cats.phone,
    specs: { "Camera chân dung": "64MP siêu thu sáng", "Pin": "5000 mAh", "Chip": "MediaTek Dimensity 7050", "ROM": "256GB" }
  },

  // ================= VIVO & REALME =================
  {
    name: "Vivo V30 5G (12GB RAM | 512GB)",
    price: 13990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/v/i/vivo-v30_1.png",
    description: "Hệ thống vòng sáng thông minh Aura Light 3.0 tự động điều tiết ánh sáng chụp ảnh cho mặt rạng rỡ. Siêu mỏng nhưng chôn viên pin 5000mAh.",
    brand: brands.vivo, category: cats.phone,
    specs: { "Màn hình": "6.78 inch AMOLED 1.5K", "Chip": "Snapdragon 7 Gen 3", "Độ mỏng": "7.45 mm" }
  },
  {
    name: "Realme 12 Pro+ 5G (12GB RAM | 256GB)",
    price: 10990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/r/e/realme-12-pro-plus_1.jpg",
    description: "Ống kính Telecope cao cấp trên dòng máy tầm trung, Zoom 120X như vệ tinh.",
    brand: brands.realme, category: cats.phone,
    specs: { "Thiết kế": "Lưng da thuần chay ốp viền vàng đồng", "Camera Tele": "Ống kính tiềm vọng 64MP", "RAM": "12GB mở rộng 24GB" }
  },

  // ================= LAPTOPS: ASUS, MSI, DELL, LENOVO, HP =================
  {
    name: "Laptop ASUS ROG Zephyrus G14 2024 (1TB SSD | 32GB RAM)",
    price: 54990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-zephyrus-g14-oled-2024.jpg",
    description: "Bẻ cong định luật: Laptop Gaming bằng Nhôm nguyên khối nặng đúng 1.5kg. Ryzen 9 thế hệ mới xử lý mượt mà. Màn hình OLED chuẩn màu đỉnh cao.",
    brand: brands.asus, category: cats.laptop,
    specs: { "CPU": "AMD Ryzen 9 8945HS", "VGA": "NVIDIA GeForce RTX 4060 8GB", "RAM": "32GB LPDDR5X", "Màn hình": "14 inch 3K OLED 120Hz" }
  },
  {
    name: "Laptop ASUS TUF Gaming F15 FX507ZC4 (512GB SSD | 8GB RAM)",
    price: 19990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/a/laptop-asus-tuf-gaming-f15-fx507zc4-hn095w_1_2.png",
    description: "Hào quang của các game thủ sinh viên. Core i5 Gen 12 và RTX 3050 là quá thừa mượt để đánh các tựa eSport FPS.",
    brand: brands.asus, category: cats.laptop,
    specs: { "CPU": "Intel Core i5-12500H", "VGA": "RTX 3050 4GB", "Màn hình": "15.6 FHD 144Hz", "Độ bền": "Chuẩn quân đội MIL-STD-810H" }
  },
  {
    name: "Laptop ASUS Vivobook 15 OLED A1505ZA (512GB SSD)",
    price: 16990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/a/laptop-asus-vivobook-a1505za-l11000w.png",
    description: "Laptop giá rẻ nhưng đi kèm màn hình Lumina OLED tỉ lệ 100% DCI-P3 cực kỳ nịnh mắt. Kèm bản Windows bản quyền.",
    brand: brands.asus, category: cats.laptop,
    specs: { "Màn hình": "15.6 inch OLED", "CPU": "Intel Core i5-12500H", "Màu sắc": "Bạc mờ" }
  },
  {
    name: "Laptop MSI Titan 18 HX A14VIG (4TB SSD | 128GB RAM)",
    price: 135990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/s/msi-titan-18-hx-a14vig_1.png",
    description: "Quái thú vương giả của thế giới công nghệ. Touchpad RGB phát sáng liền mạch. Màn hình MiniLED đẳng cấp điện ảnh 4K.",
    brand: brands.msi, category: cats.laptop,
    specs: { "CPU": "Intel Core i9-14900HX", "VGA": "RTX 4090 16GB", "RAM": "128GB", "Lưu trữ": "4TB PCIe Gen5", "Màn hình": "18 inch UHD+ Mini-LED 120Hz" }
  },
  {
    name: "Laptop MSI Bravo 15 B7ED (512GB SSD)",
    price: 14590000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/b/r/bravo_15_b7ed_rx_6550m_5.png",
    description: "Mua laptop gaming ở mức giá chỉ bằng laptop văn phòng? Sự kết hợp giữa đội đỏ AMD toàn tập.",
    brand: brands.msi, category: cats.laptop,
    specs: { "CPU": "AMD Ryzen 5 7535HS", "VGA": "Radeon RX 6550M 4GB", "Màn hình": "15.6 FHD 144Hz" }
  },
  {
    name: "Laptop Dell XPS 13 Plus 9320 (1TB SSD | 16GB RAM)",
    price: 45990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/e/6/e6_5.jpg",
    description: "Đột phá thiết kế với dải Touchbar tàng hình, touchpad ẩn liền mạch. Màn OLED viền mỏng vô hạn.",
    brand: brands.dell, category: cats.laptop,
    specs: { "CPU": "Intel Core i7-1360P", "Màn hình": "13.4 inch 3.5K OLED Touch", "Trọng lượng": "1.26kg", "Touchpad": "Forcepad Haptic" }
  },
  {
    name: "Màn hình Dell UltraSharp 27 4K U2723QE",
    price: 14990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/u/2/u2723qe_1.png",
    description: "Công nghệ IPS Black lần đầu xuất hiện mang lại độ tương phản cực sâu cho dân thiết kế đồ hoạ. Daisy chain hỗ trợ Type C 90W truyền hình ảnh, sạc ngược một cáp duy nhất.",
    brand: brands.dell, category: cats.monitor,
    specs: { "Độ phân giải": "4K (3840 x 2160)", "Tấm nền": "IPS Black", "Chuẩn màu": "98% DCI-P3", "Cổng giao tiếp": "USB-C 90W PD" }
  },
  {
    name: "Laptop Lenovo Legion Pro 5 16IRX9 (1TB SSD | 16GB RAM)",
    price: 39990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/1/_/1_254_3.png",
    description: "Bộ não AI thông minh điều tốc quạt tối ưu trận chiên. Card 4070 8GB full TGP không giới hạn hiệu năng. Cổng cắm giấu đuôi sau cực tinh tế.",
    brand: brands.lenovo, category: cats.laptop,
    specs: { "CPU": "Core i7-14700HX", "VGA": "RTX 4070 8GB", "Màn hình": "16 inch 2.5K 240Hz 500nits G-SYNC" }
  },
  {
    name: "Laptop Lenovo IdeaPad Slim 5 (512GB SSD | 16GB RAM)",
    price: 15490000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/e/lenovo-ideapad-5-1_1.jpg",
    description: "Doanh nhân hoặc sinh viên hiện đại cần sự gọn gàng nhẹ tay dưới 1.2kg. Khung viền kim loại bền bỉ. Mở khóa vân tay một trạm.",
    brand: brands.lenovo, category: cats.laptop,
    specs: { "CPU": "Core 5 120U", "RAM": "16GB", "Màn hình": "14 inch FHD+ OLED", "Khối lượng": "1.17 kg" }
  },

  // ================= CAMERAS: DJI, GOPRO =================
  {
    name: "Flycam DJI Mini 4 Pro (Bản Combo Fly More)",
    price: 25990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/j/dji-mini-4-pro-3.jpg",
    description: "Phiên bản Combo tặng kèm 3 pin và trạm sạc dài hơi. Tính năng theo dõi vật thể siêu thông minh, quay thẳng góc đọc ngang. Nhẹ 249g không cần làm đơn xin bay.",
    brand: brands.dji, category: cats.camera,
    specs: { "Trọng lượng": "< 249g", "Cảm biến": "1/1.3-inch CMOS", "Video": "4K/60fps HDR Mật Độ", "Pin": "Chuyến bay dài 34 phút x 3", "Truyền sóng": "O4 (đến 20km)" }
  },
  {
    name: "Camera hành động DJI Osmo Action 4 (Adventure Combo)",
    price: 11990000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/c/action-4_.png",
    description: "Với Combo Adventure 3 pin và gậy chuyên phục vụ vlog dài. Cảm biến 1/1.3-inch cứu sáng khủng khiếp trong môi trường tối hoàn toàn.",
    brand: brands.dji, category: cats.camera,
    specs: { "Công nghệ": "HorizonSteady, RockSteady 3.0", "Lặn sâu": "18 mét", "Quay video": "4K 120fps tỷ lệ quét cao" }
  },
  {
    name: "Gimbal chống rung DJI Osmo Mobile 6",
    price: 3290000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/m/om6-1.jpg",
    description: "Cần câu chống rung cho điện thoại xịn xò nhất, có thanh nối dài gậy tự sướng và trục cuộn zoom như máy quay nghiệp dư.",
    brand: brands.dji, category: cats.acc,
    specs: { "Thời lượng pin": "6h", "Truyền cảm AI": "ActiveTrack 6.0 theo dõi con trỏ", "Kẹp nam châm": "Kẹp thông minh tự bắt dính" }
  },
  {
    name: "Camera Hành Động GoPro Hero 12 Black",
    price: 9490000,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro_12.jpg",
    description: "Gopro 12 đã loại bỏ lỗi quá nhiệt, kéo dài thời lượng quay gấp đôi thế hệ trước. Hỗ trợ bắt âm thanh chuẩn bluetooth các loại tai nghe siêu xịn.",
    brand: brands.gopro, category: cats.camera,
    specs: { "Chống rung": "HyperSmooth 6.0", "Quay Video": "5.3K60, 4K120", "Kết nối": "Hỗ trợ mic tai nghe TWS", "Chống nước": "10 mét" }
  }
];

// Hàm nhân bản biến thể cho một số máy để đa dạng dữ liệu
const seedProducts = [];
for (let p of products) {
  // Random rating/sale variants if needed
  p.voucher_id = Math.random() > 0.7 ? 1 : null;
  seedProducts.push(p);
}

// Generate the script
async function runSeed() {
  const connection = await mysql.createConnection({ host: "127.0.0.1", user: "root", password: "", database: "hkl_store" });
  await connection.query("SET FOREIGN_KEY_CHECKS = 0;");
  await connection.query("TRUNCATE TABLE product;");
  
  console.log("Đang gieo hạt " + seedProducts.length + " sản phẩm siêu khủng!");

  for (const p of seedProducts) {
    const specsStr = Object.keys(p.specs).length > 0 ? JSON.stringify(p.specs) : null;
    await connection.query(
      "INSERT INTO product (name, price, description, image, brand_id, category_id, voucher_id, specs) VALUES (?,?,?,?,?,?,?,?)",
      [p.name, p.price, p.description, p.image, p.brand, p.category, p.voucher_id, specsStr]
    );
  }

  await connection.query("SET FOREIGN_KEY_CHECKS = 1;");
  console.log("Thành công! Kho dữ liệu mới đã được hoàn thiện. Số lượng bản ghi:", seedProducts.length);
  connection.end();
}

runSeed().catch(err => {
  console.error(err);
  process.exit();
});
