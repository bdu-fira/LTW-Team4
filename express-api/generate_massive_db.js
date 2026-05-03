const mysql = require("mysql2/promise");

const brands = {
  apple: 1, samsung: 2, xiaomi: 3, oppo: 4, vivo: 5, realme: 6, nothing: 7, honor: 8,
  acer: 9, asus: 10, dell: 11, lenovo: 12, hp: 13, msi: 14, gopro: 15, insta360: 16, dji: 17
};
const cats = { phone: 1, laptop: 2, camera: 3, acc: 4, audio: 5, tablet: 6, watch: 7, monitor: 8 };

const rawData = [
  // APPLE PHONES
  ["iPhone 15 Pro Max (256GB|512GB|1TB)", 29490000, brands.apple, cats.phone, "i/p/iphone-15-pro-max_3.png", "Titanium, A17 Pro, Camera zoom 5x."],
  ["iPhone 15 Pro (128GB|256GB|512GB)", 24490000, brands.apple, cats.phone, "i/p/iphone-15-pro_2_1.png", "A17 Pro, 6.1 inch, siêu nét gọn gàng."],
  ["iPhone 15 Plus (128GB|256GB|512GB)", 22490000, brands.apple, cats.phone, "i/p/iphone-15-plus_1__1.png", "Màn lớn 6.7 inch, pin trâu nhất, A16."],
  ["iPhone 15 (128GB|256GB|512GB)", 19490000, brands.apple, cats.phone, "i/p/iphone-15_1_1.png", "Dynamic Island, Cổng Type-C mới 6.1."],
  ["iPhone 14 Pro Max", 25490000, brands.apple, cats.phone, "i/p/iphone-14-pro-max.png", "A16 Bionic mạnh mẽ, mặt thép."],
  ["iPhone 13 (128GB|256GB)", 13490000, brands.apple, cats.phone, "i/p/iphone-13_2_.png", "Chiếc máy quốc dân giá tốt A15."],
  ["iPhone 11 (64GB|128GB)", 8490000, brands.apple, cats.phone, "i/p/iphone-11-white.jpg", "Máy cổ điển huyền thoại."],
  
  // APPLE LAPTOPS/TABLETS/WATCH
  ["MacBook Pro 14 M3 Pro", 49990000, brands.apple, cats.laptop, "m/a/macbook-pro-14-inch-m3-pro_1.png", "M3 Pro 11-core, 18GB RAM."],
  ["MacBook Pro 16 M3 Max", 89990000, brands.apple, cats.laptop, "m/a/macbook-pro-16-inch-m3-max_1.png", "M3 Max 14-core, 36GB RAM."],
  ["MacBook Air 15 M3", 32990000, brands.apple, cats.laptop, "m/a/macbook-air-15-inch-m3_1.png", "15 inch siêu mỏng nhẹ vô thanh."],
  ["MacBook Air 13 M2", 23990000, brands.apple, cats.laptop, "m/a/macbook-air-m2-13-inch_1.jpg", "M2 8-core thiết kế mới Notch."],
  ["iPad Pro 11 M4", 28990000, brands.apple, cats.tablet, "i/p/ipad-pro-m4-11-inch-wifi_1.png", "OLED Tandem đắt đỏ chuẩn màu M4."],
  ["Apple Watch Series 9 45mm", 10490000, brands.apple, cats.watch, "a/p/apple-watch-series-9-45mm_1.jpg", "Màn siêu sáng S9."],
  ["AirPods Pro 2 USB-C", 5490000, brands.apple, cats.audio, "a/i/airpods-pro-2-type-c_1.jpg", "Tai nghe chống ồn tốt nhất nhà Táo."],

  // SAMSUNG: PHONES
  ["Samsung Galaxy S24 Ultra 5G (256/512/1TB)", 33990000, brands.samsung, cats.phone, "s/s/ss-s24-ultra-xam-222.png", "Vua điện thoại Android bút SPen, AI."],
  ["Samsung Galaxy S24+ 5G", 26990000, brands.samsung, cats.phone, "s/a/samsung-galaxy-s24-plus-den-1_1.jpg", "Êm ái mượt mà AI Exynos."],
  ["Samsung Galaxy S24 5G", 22990000, brands.samsung, cats.phone, "s/a/samsung-galaxy-s24-den-1_1.jpg", "Rất nhỏ gọn lọt bàn tay."],
  ["Samsung Galaxy Z Fold5 (256|512)", 30990000, brands.samsung, cats.phone, "z/f/z-fold-5-xanh_2__1.jpg", "Siêu phẩm điện thoại gập 7.6 inch."],
  ["Samsung Galaxy Z Flip5", 20990000, brands.samsung, cats.phone, "s/m/sm-f731_zflip5_openfront_mint_230526.jpg", "Gập vỏ sò màn hình ngoài 3.4 lớn."],
  ["Samsung Galaxy S23 FE 5G", 11990000, brands.samsung, cats.phone, "g/a/galaxy-s23-fe-xanh_1_2.jpg", "Fan edition màu sắc trẻ trung cận cao cấp."],
  ["Samsung Galaxy A55 5G", 9490000, brands.samsung, cats.phone, "s/a/samsung-galaxy-a55-5g_1_1.jpg", "Võ bọc kim loại dòng A xịn xò chụp đẹp."],
  ["Samsung Galaxy Tab S9 FE+", 10990000, brands.samsung, cats.tablet, "g/a/galaxy-tab-s9-fe-plus_1.jpg", "Tablet giải trí với Spen và IP68."],

  // XIAOMI: PHONES & TABLETS
  ["Xiaomi 14 Ultra (16GB|512GB)", 29990000, brands.xiaomi, cats.phone, "x/i/xiaomi-14-ultra-den-1_1.png", "Leica trùm chụp thiên văn."],
  ["Xiaomi 14 5G", 19990000, brands.xiaomi, cats.phone, "x/i/xiaomi-14-den-1_2.jpg", "Nhỏ nhưng cực kì có võ S8G3."],
  ["Xiaomi 13T Pro", 14990000, brands.xiaomi, cats.phone, "x/i/xiaomi-13t-pro_2_.png", "Mức giá quá tốt cho Dimensity 9200+."],
  ["Xiaomi Redmi Note 13 Pro+ 5G", 10990000, brands.xiaomi, cats.phone, "x/i/xiaomi-redmi-note-13-pro-plus-1_1_2.jpg", "Camera 200MP sạc khủng mạng lưới 120W."],
  ["Xiaomi Redmi Note 13", 4490000, brands.xiaomi, cats.phone, "r/e/redmi-note-13.png", "Máy giá rẻ quốc dân."],
  ["Poco X6 Pro 5G", 8490000, brands.xiaomi, cats.phone, "p/o/poco-x6-pro-2.jpg", "Siêu cấp sức mạnh cho game thủ."],

  // OPPO & VIVO (BBK)
  ["OPPO Find N3 Fold 5G", 41990000, brands.oppo, cats.phone, "o/p/oppo-find-n3_1_1.png", "Chống nếp gấp tàng hình Hasselblad."],
  ["OPPO Find N3 Flip", 18990000, brands.oppo, cats.phone, "o/p/oppo-find-n3-flip_1_1.jpg", "Màn phụ dọc cực kỳ trực quan."],
  ["OPPO Reno11 F 5G", 8590000, brands.oppo, cats.phone, "o/p/oppo-reno11-f_1_1.jpg", "Cực tốt chụp chân dung mỏng nhẹ."],
  ["OPPO A79 5G", 6490000, brands.oppo, cats.phone, "o/p/oppo-a79_2.png", "Nhu cầu cơ bản mượt mà dài ngày pin 5000."],
  ["Vivo V30 5G", 13990000, brands.vivo, cats.phone, "v/i/vivo-v30_1.png", "Vòng sáng chân dung Aura."],
  ["Vivo Y100", 6990000, brands.vivo, cats.phone, "v/i/vivo-y100-xanh_2.jpg", "Sạc siêu nhanh tiết kiệm tầm trung."],

  // ASUS LAPTOPS
  ["Laptop ASUS ROG Zephyrus G14", 54990000, brands.asus, cats.laptop, "a/s/asus-rog-zephyrus-g14-oled-2024.jpg", "Mỏng nhẹ tản tốt OLED."],
  ["Laptop ASUS ROG Strix G16", 39990000, brands.asus, cats.laptop, "a/s/asus-rog-strix-g16-g614jv-n4261w-3_1.jpg", "Sải màu e-sport mượt mà mạnh mẽ cho đồ hoạ."],
  ["Laptop ASUS TUF Gaming F15", 19990000, brands.asus, cats.laptop, "l/a/laptop-asus-tuf-gaming-f15-fx507zc4-hn095w_1_2.png", "Quân đội siêu trâu RTX 3050."],
  ["Laptop ASUS TUF Gaming A15", 22990000, brands.asus, cats.laptop, "t/u/tuf-a15_4.jpg", "Ryzen làm mát sâu xử lý đa nhiệm."],
  ["Laptop ASUS Zenbook 14 OLED", 26990000, brands.asus, cats.laptop, "a/s/asus-zenbook-14-oled-ux3405-1_2_1.jpg", "Đẳng cấp nhôm doanh nhân cao cấp Intel Eva."],

  // DELL LAPTOPS
  ["Laptop Dell XPS 13 Plus 9320", 45990000, brands.dell, cats.laptop, "e/6/e6_5.jpg", "Touchbar phẳng lì ẩn tàng hình không tưởng."],
  ["Laptop Dell XPS 15 9530", 59990000, brands.dell, cats.laptop, "x/p/xps-15-9530.jpg", "Chiếc Workstation mỏng nhất RTX4050 3.5K."],
  ["Laptop Dell Inspiron 15 3520", 11990000, brands.dell, cats.laptop, "d/e/dell-inspiron-15-3520_1_2.png", "Đáp ứng hoàn toàn kì vọng gõ văn bản sinh viên."],

  // LENOVO LAPTOPS
  ["Laptop Lenovo Legion Pro 5", 39990000, brands.lenovo, cats.laptop, "1/_/1_254_3.png", "Vua hệ thống tản nhiệt RTX 4070 mạnh bạo tát vỡ khung xương."],
  ["Laptop Lenovo LOQ 15IRX9", 26990000, brands.lenovo, cats.laptop, "l/o/loq-15.jpg", "Bản dupe Legion đỉnh nhất khúc 25 củ vram."],
  ["Laptop Lenovo IdeaPad 5", 15490000, brands.lenovo, cats.laptop, "l/e/lenovo-ideapad-5-1_1.jpg", "Xoay đa dạng màu trong suốt."],

  // MSI LAPTOPS
  ["Laptop MSI Titan 18 HX", 135990000, brands.msi, cats.laptop, "m/s/msi-titan-18-hx-a14vig_1.png", "136 triệu. Quái vật."],
  ["Laptop MSI Raider GE78", 89990000, brands.msi, cats.laptop, "g/e/ge78_1.jpg", "Dải led độc bản RGB matrix cực ảo."],
  ["Laptop MSI Cyborg 15", 17990000, brands.msi, cats.laptop, "c/y/cyborg-15_1_.jpg", "Gaming vỏ bán trong suốt cyberpunk style."],

  // HP LAPTOPS
  ["Laptop HP Omen 16", 32990000, brands.hp, cats.laptop, "h/p/hp-omen-16.png", "Thanh lịch chững chạc nhưng quạt phản lực."],
  ["Laptop HP Envy x360", 25490000, brands.hp, cats.laptop, "h/p/hp_envy_x360.jpg", "Xoay gập kim loại mỏng sang trọng Touch."],

  // CAMERAS: DJI, GOPRO
  ["Flycam DJI Mini 4 Pro Combo", 25990000, brands.dji, cats.camera, "d/j/dji-mini-4-pro-3.jpg", "<249g lách luật cực nét cờ rôm chớp."],
  ["DJI Osmo Action 4", 8990000, brands.dji, cats.camera, "a/c/action-4_.png", "Mắt thần bóng đêm lặn biển 18m."],
  ["DJI Mini 3", 11990000, brands.dji, cats.camera, "d/j/dji-mini-3_1.jpg", "Giá cực mềm chơi vui du lịch 4K."],
  ["DJI Osmo Mobile 6", 3290000, brands.dji, cats.acc, "o/m/om6-1.jpg", "Tay cầm gimbal kéo dài cực mượt điện thoại."],
  ["GoPro Hero 12 Black", 9490000, brands.gopro, cats.camera, "g/o/gopro_12.jpg", "Tai nghe bluetooth hỗ trợ quay vlog."]
];

const seedProducts = rawData.map(r => {
  let [name, price, brand_id, category_id, rawImg, desc] = r;
  
  let specsObj = {};
  if (category_id === cats.phone) {
    specsObj = {
      "Kích thước màn hình": name.includes('Fold') ? "7.6 inch (Trong) / 6.2 inch (Ngoài)" : (name.includes('Plus') || name.includes('Max') || name.includes('Ultra')) ? "6.7-6.8 inch" : "6.1-6.5 inch",
      "Công nghệ màn hình": name.includes('Apple') ? "Super Retina XDR OLED" : "AMOLED / Dynamic AMOLED 2X",
      "Độ phân giải": "Từ 1080 x 2400 pixels đến Quad HD+",
      "Camera sau": name.includes('Ultra') || name.includes('Pro+') ? "Chính 200MP & Cảm biến 1-inch" : "Hệ thống 3 camera đến 48MP/50MP OIS",
      "Camera trước": "12MP - 32MP tự động lấy nét",
      "Chip xử lý": name.includes('iPhone 15 Pro') ? "Apple A17 Pro" : name.includes('iPhone 14') ? "Apple A16 Bionic" : "Mới nhất Snapdragon 8 Gen / Dimensity",
      "Bộ nhớ & Lưu trữ": name.split('(')[1] ? name.split('(')[1].split(')')[0] : "Tùy chọn tiêu chuẩn",
      "Pin & Sạc": price > 20000000 ? "Trêm 4000mAh - Sạc nhanh 25W-120W" : "5000 mAh - Sạc nhanh",
      "Chất liệu khung": price > 25000000 ? "Viền Titanium / Nhôm Aluminium" : "Viền Nhôm / Nhựa cao cấp",
      "Kháng nước": "IP68 chuẩn quốc tế"
    };
  } else if (category_id === cats.laptop) {
    specsObj = {
      "Kích thước màn hình": name.includes('18') ? "18 inch" : name.includes('16') || name.includes('15') ? "15.6 - 16 inch" : "13.4 - 14.2 inch",
      "Tấm nền": name.includes('OLED') || name.includes('MacBook') ? "Liquid Retina XDR / OLED 100% DCI-P3" : "IPS LCD Tần số quét cao",
      "Vi xử lý (CPU)": name.includes('MacBook') ? "Apple M-Series tiến trình 3nm" : price > 30000000 ? "Intel Core i7/i9 hoặc AMD Ryzen 7/9 dòng H/HX" : "Intel Core i5 hoặc Ryzen 5",
      "Card đồ họa (GPU)": name.includes('MacBook') ? "Apple GPU tích hợp" : price > 40000000 ? "NVIDIA GeForce RTX 4070/4090" : "NVIDIA RTX 3050 - 4060",
      "Dung lượng RAM": name.includes('MacBook') ? "Từ 8GB - 36GB Unified Memory" : price > 30000000 ? "16GB - 64GB DDR5 5600MHz" : "8GB - 16GB DDR4",
      "Ổ cứng": "SSD PCIe NVMe siêu tốc từ 512GB đến 4TB",
      "Hệ điều hành": name.includes('MacBook') ? "macOS Sonoma" : "Windows 11 Home bản quyền",
      "Trọng lượng": name.includes('Air') || name.includes('G14') ? "Dưới 1.5 kg" : "1.8 kg - 2.8 kg",
      "Công suất tản nhiệt": name.includes('MacBook') ? "Không quạt hoặc 1 quạt" : "Hệ thống Vapor Chamber / 2-3 Quạt tản siêu tốc"
    };
  } else if (category_id === cats.camera) {
    specsObj = {
      "Chất lượng Quay Mật độ": "Lên tới độ phân giải 5.3K@60fps hoặc 4K@120fps HDR",
      "Cảm biến hình ảnh": "CMOS cỡ lớn 1/1.3-inch siêu nhạy sáng",
      "Chống rung": "HyperSmooth / RockSteady 3.0 Gimbal điện tử",
      "Khả năng kháng nước": "Không cần Box - Trực tiếp lặn sâu 10m - 18m",
      "Thời lượng Pin": "Viên pin dòng Extreme cho 120 - 160 phút quay liên tục",
      "Kết nối phụ kiện": "Microphone Bluetooth, Mod ống kính góc siêu rộng"
    };
  } else {
    specsObj = {
      "Mục đích sử dụng": desc,
      "Tương thích": "Toàn hệ sinh thái iOS / Android",
      "Công nghệ": "Mang tính năng bảo mật tối cao nhất năm",
      "Bảo hành chính hãng": "Kích hoạt bảo hành điện tử 1-2 năm tùy hãng",
      "Tình trạng & Lỗi": "Cam kết Sản phẩm Mới Nguyên Seal 100% - 1 đổi 1 30 ngày CellphoneS"
    };
  }

  return {
    name, price, description: desc,
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/" + rawImg,
    brand_id, category_id, voucher_id: Math.random() > 0.8 ? 1 : null,
    specs: specsObj
  }
});

async function runSeed() {
  const connection = await mysql.createConnection({ host: "127.0.0.1", user: "root", password: "", database: "hkl_store" });
  await connection.query("SET FOREIGN_KEY_CHECKS = 0;");
  await connection.query("TRUNCATE TABLE product;");
  console.log("Đang gieo hạt " + seedProducts.length + " thiết bị chuyên nghiệp!");

  for (const p of seedProducts) {
    const specsStr = Object.keys(p.specs).length > 0 ? JSON.stringify(p.specs) : null;
    await connection.query(
      "INSERT INTO product (name, price, description, image, brand_id, category_id, voucher_id, specs) VALUES (?,?,?,?,?,?,?,?)",
      [p.name, p.price, p.description, p.image, p.brand_id, p.category_id, p.voucher_id, specsStr]
    );
  }

  await connection.query("SET FOREIGN_KEY_CHECKS = 1;");
  console.log("Thành công! Đã chèn", seedProducts.length, "bản ghi.");
  connection.end();
}

runSeed().catch(err => {
  console.error(err);
  process.exit();
});
