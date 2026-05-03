-- ============================================================
-- LAPTOP (category_id = 2)
-- ============================================================

INSERT INTO `product` (name, slug, description, price, sale_price, stock, image, brand_id, category_id) VALUES

-- APPLE LAPTOP
('MacBook Air M3 13 inch', 'macbook-air-m3-13inch',
'MacBook Air M3 là laptop siêu mỏng nhẹ mạnh mẽ nhất từ trước đến nay. Chip Apple M3 với CPU 8 nhân và GPU 10 nhân nhanh hơn 60% so với M1. RAM 8GB thống nhất, SSD 256GB. Màn hình Liquid Retina 13.6 inch 2560x1664 500 nits. Thân máy chỉ 1.24kg, dày 11.3mm. Pin 18 giờ liên tục. Kết nối Wi-Fi 6E, Bluetooth 5.3. Thiết kế nhôm tái chế 100%. Hỗ trợ 2 màn hình ngoài đồng thời.',
28990000, 27490000, 30,
'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop', 1, 2),

('MacBook Pro M3 Pro 14 inch', 'macbook-pro-m3-pro-14inch',
'MacBook Pro M3 Pro dành cho chuyên gia sáng tạo đòi hỏi hiệu năng tối đa. Chip M3 Pro 12 nhân CPU, 18 nhân GPU, RAM 18GB thống nhất băng thông 150GB/s. Màn hình Liquid Retina XDR 14.2 inch ProMotion 1-120Hz, 1000 nits thường / 1600 nits HDR / 1000 nits ánh sáng mặt trời. SSD 512GB. Pin 22 giờ. Camera FaceTime 12MP. HDMI 2.1, SD card reader, 3 Thunderbolt 4.',
52990000, 50990000, 20,
'https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&h=500&fit=crop', 1, 2),

-- ASUS LAPTOP
('ASUS Zenbook 14 OLED', 'asus-zenbook-14-oled',
'ASUS Zenbook 14 OLED mỏng nhẹ với màn hình OLED 14 inch 2.8K 120Hz tuyệt đẹp, 100% DCI-P3, được TÜV Rheinland chứng nhận an toàn mắt. Intel Core Ultra 7 155H, RAM 16GB LPDDR5X, SSD 512GB PCIe 4.0. Nặng chỉ 1.28kg, dày 14.9mm. Pin 75Wh 6.9 giờ thực tế. Sạc nhanh 100W USB-C. Nhận diện khuôn mặt IR. Bàn phím backlit, cảm ứng ASUS NumberPad.',
24990000, 23490000, 35,
'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop', 9, 2),

('ASUS ROG Zephyrus G16', 'asus-rog-zephyrus-g16',
'ASUS ROG Zephyrus G16 – laptop gaming mỏng nhẹ đỉnh cao 2024. Intel Core Ultra 9 185H kết hợp NVIDIA RTX 4090 Laptop GPU 150W. RAM 32GB DDR5, SSD 2TB. Màn hình QHD+ 240Hz OLED 16 inch ROG Nebula HDR, 100% DCI-P3. Nặng chỉ 1.85kg ấn tượng với cấu hình khủng. Hệ thống tản nhiệt Tri-Fan Technology. AniMe Matrix LED ở nắp máy.',
44990000, 42990000, 15,
'https://images.unsplash.com/photo-1593640408182-31c228a0ea94?w=500&h=500&fit=crop', 9, 2),

-- DELL LAPTOP
('Dell XPS 15 2024', 'dell-xps-15-2024',
'Dell XPS 15 là laptop premium cho người dùng chuyên nghiệp. Intel Core Ultra 7 155H, RAM 16GB LPDDR5, SSD 512GB PCIe 4.0, NVIDIA RTX 4060 Laptop 8GB. Màn hình OLED 3.5K 120Hz 15.6 inch, 100% DCI-P3, Delta-E < 2. Thiết kế CNC nhôm và sợi carbon nhẹ 1.86kg. Pin 86Wh, sạc 130W. Kết nối Thunderbolt 4 x2, USB-A, SD reader. Nhận diện vân tay + IR webcam.',
42990000, 40990000, 15,
'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=500&fit=crop', 10, 2),

('Dell Inspiron 16 Plus', 'dell-inspiron-16-plus',
'Dell Inspiron 16 Plus cân bằng hoàn hảo giữa hiệu năng và giá cả. Intel Core i7-13700H, RAM 16GB DDR5, SSD 512GB. NVIDIA RTX 4060 Laptop 8GB cho đồ họa và gaming nhẹ. Màn hình IPS 16 inch 2560x1600 120Hz rộng rãi. Pin 86Wh. Kết nối phong phú: Thunderbolt 4, USB-A, HDMI 2.1, SD card. Màu bạc tinh tế, bàn phím rộng có numeric pad.',
22990000, 21490000, 25,
'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop', 10, 2),

('Dell Gaming G15 5530', 'dell-gaming-g15-5530',
'Dell Gaming G15 5530 – laptop gaming tầm trung hiệu năng vượt tầm giá. Intel Core i7-13650HX, RAM 16GB DDR5, SSD 512GB, NVIDIA RTX 4060 Laptop 140W. Màn hình IPS 15.6 inch FHD 165Hz. Hệ thống tản nhiệt Element 31 dẫn nhiệt tốt. Bàn phím full-size RGB. Pin 86Wh sạc 240W. Thiết kế gaming vừa phải, không quá cồng kềnh. Giá tốt nhất phân khúc RTX 4060.',
25990000, 24490000, 20,
'https://images.unsplash.com/photo-1593640408182-31c228a0ea94?w=500&h=500&fit=crop', 10, 2),

-- HP LAPTOP
('HP Spectre x360 14 inch', 'hp-spectre-x360-14inch',
'HP Spectre x360 14 là laptop 2-in-1 premium sang trọng nhất của HP. Intel Core Ultra 7 155U, RAM 16GB LPDDR5, SSD 1TB. Màn hình OLED 2.8K 120Hz 13.5 inch cảm ứng, bút stylus HP đi kèm. Thiết kế gem-cut nhôm phay CNC, nặng 1.36kg. Pin lên đến 17 giờ. Sạc 65W USB-C. 3 chế độ: Laptop, Tent, Tablet. IR camera + vân tay tích hợp nút nguồn.',
32990000, 31490000, 18,
'https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&h=500&fit=crop', 11, 2),

('HP Pavilion 15', 'hp-pavilion-15',
'HP Pavilion 15 là laptop văn phòng toàn năng giá hợp lý. Intel Core i5-1335U thế hệ 13, RAM 16GB DDR4, SSD 512GB PCIe. Màn hình IPS 15.6 inch FHD 250 nit. Bàn phím full-size có numeric keypad. Pin 41Wh, sạc 45W USB-C. HP Fast Charge sạc 50% trong 30 phút. Trọng lượng 1.75kg. Kết nối đầy đủ: USB-C, 2x USB-A, HDMI, SD card reader.',
16990000, 15490000, 50,
'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop', 11, 2),

('HP OMEN 16', 'hp-omen-16',
'HP OMEN 16 gaming laptop mạnh mẽ với Intel Core i7-13700HX 16 nhân / 24 luồng. RAM 16GB DDR5, SSD 512GB, NVIDIA RTX 4070 Laptop 8GB với TGP 140W. Màn hình IPS 16.1 inch QHD 165Hz, 100% sRGB. Hệ thống tản nhiệt OMEN Tempest với 5 ống nhiệt. Bàn phím RGB 4-zone. OMEN Gaming Hub quản lý hiệu năng. Pin 83Wh. Màu đen sang trọng đặc trưng OMEN.',
29990000, 28490000, 22,
'https://images.unsplash.com/photo-1593640408182-31c228a0ea94?w=500&h=500&fit=crop', 11, 2),

-- LENOVO LAPTOP
('Lenovo ThinkPad X1 Carbon Gen 12', 'lenovo-thinkpad-x1-carbon-gen12',
'ThinkPad X1 Carbon Gen 12 – laptop doanh nhân ultra-premium nhẹ nhất thế giới phân khúc 14 inch. Intel Core Ultra 7 165U, RAM 32GB LPDDR5, SSD 1TB. Màn hình IPS 14 inch 2.8K OLED 120Hz, 400 nit, 100% DCI-P3. Nặng chỉ 1.12kg, đạt chuẩn quân sự MIL-STD-810H. Bàn phím ThinkPad tốt nhất thị trường. 4G LTE tùy chọn. Bảo mật vân tay + IR. Thunderbolt 4 x2, USB4 x2.',
38990000, 36990000, 20,
'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop', 12, 2),

('Lenovo IdeaPad Gaming 3 15', 'lenovo-ideapad-gaming-3-15',
'Lenovo IdeaPad Gaming 3 là cửa vào thế giới gaming laptop không phá vỡ ngân sách. Intel Core i5-13420H, RAM 16GB DDR5, SSD 512GB, NVIDIA RTX 4060 Laptop 6GB. Màn hình IPS 15.6 inch FHD 144Hz. Bàn phím backlit xanh. Hệ thống tản nhiệt Coldfront 5.0. Pin 45Wh. Chơi tốt hầu hết game hiện tại. Thiết kế gaming trẻ trung màu xanh Arctic.',
19990000, 18490000, 30,
'https://images.unsplash.com/photo-1560762484-813fc97650a0?w=500&h=500&fit=crop', 12, 2),

('Lenovo Legion 5 Pro 16 inch', 'lenovo-legion-5-pro-16',
'Lenovo Legion 5 Pro là laptop gaming hiệu năng cao không thỏa hiệp. AMD Ryzen 7 7745HX 8 nhân, RAM 32GB DDR5, SSD 512GB x2 RAID 0, NVIDIA RTX 4070 Laptop 150W. Màn hình IPS 16 inch QHD+ 165Hz, 500 nit, 100% sRGB. Hệ thống tản nhiệt Coldfront 5.0 với 4 ống nhiệt. Legion AI Engine+ tự điều chỉnh hiệu năng. Tốc độ RAM DDR5 5200MHz.',
32990000, 30990000, 18,
'https://images.unsplash.com/photo-1593640408182-31c228a0ea94?w=500&h=500&fit=crop', 12, 2),

-- ============================================================
-- MÁY TÍNH BẢNG (category_id = 3)
-- ============================================================

('iPad Pro M4 11 inch', 'ipad-pro-m4-11inch',
'iPad Pro M4 mỏng nhất từ trước đến nay chỉ 5.3mm – mỏng hơn cả iPhone. Chip Apple M4 với CPU 10 nhân mạnh hơn M2 45%. Màn hình Tandem OLED 11 inch 2420x1668 Ultra Retina XDR, 1000 nits thường / 1600 nits HDR – lần đầu tiên trên iPad. Hỗ trợ Apple Pencil Pro xoay phản hồi xúc giác. Camera trước 12MP ngang. Face ID. USB-C 40Gbps Thunderbolt 4.',
22990000, 21990000, 35,
'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop', 1, 3),

('iPad Air M2 11 inch', 'ipad-air-m2-11inch',
'iPad Air M2 cân bằng tuyệt vời giữa hiệu năng và giá cả. Chip Apple M2 mạnh mẽ cho mọi tác vụ học tập, sáng tạo. Màn hình IPS Liquid Retina 11 inch 2360x1640 500 nits, True Tone, P3 wide color. Hỗ trợ Apple Pencil Pro và Smart Keyboard Folio. Camera 12MP sau + 12MP trước. USB-C 10Gbps. Wi-Fi 6E. 4 màu mới: xanh dương, tím, xanh lá, ngôi sao.',
16990000, 15990000, 40,
'https://images.unsplash.com/photo-1589739900243-4b52cd9b104e?w=500&h=500&fit=crop', 1, 3),

('Samsung Galaxy Tab S9+', 'samsung-galaxy-tab-s9-plus',
'Galaxy Tab S9+ màn hình AMOLED lớn nhất dòng S9 với 12.4 inch Dynamic AMOLED 2X 120Hz, độ phân giải 2800x1752. Chip Snapdragon 8 Gen 2, RAM 12GB, bộ nhớ 256GB. Kèm S Pen tích hợp từ tính. Kháng nước IP68. Camera sau 13MP + 8MP, trước 12MP. DeX Mode làm việc như PC. Âm thanh AKG 4 loa Dolby Atmos. Pin 10090mAh sạc 45W.',
21990000, 20490000, 25,
'https://images.unsplash.com/photo-1623126908029-58cb08a2b272?w=500&h=500&fit=crop', 2, 3),

('Samsung Galaxy Tab A9+', 'samsung-galaxy-tab-a9-plus',
'Galaxy Tab A9+ giải trí gia đình giá tốt với màn hình IPS LCD 11 inch FHD+ 90Hz lớn rõ. Chip Snapdragon 695 5G, RAM 8GB, bộ nhớ 128GB có khe thẻ nhớ. 4 loa Dolby Atmos ấn tượng. Camera sau 8MP, trước 5MP. Pin 7040mAh dùng cả ngày xem phim, học online. Hỗ trợ bàn phím và bút S Pen bán riêng. Chứng nhận Widevine L1 xem Netflix Full HD.',
8990000, 7990000, 60,
'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop', 2, 3),

-- ============================================================
-- ĐỒNG HỒ THÔNG MINH (category_id = 5)
-- ============================================================

('Apple Watch Series 9 41mm', 'apple-watch-series-9-41mm',
'Apple Watch Series 9 với chip S9 SiP mới mạnh hơn 60%. Tính năng Double Tap – chạm ngón tay cái và trỏ 2 lần để điều khiển không cần chạm màn hình. Màn hình Retina luôn bật sáng 2000 nits. Đo SpO2, ECG, nhiệt độ da, phát hiện ngã, phát hiện tai nạn. Dây Carbon Neutral. Sạc nhanh, đủ pin cho 18 giờ. Vỏ nhôm/thép không gỉ. watchOS 10 AI thông minh.',
10990000, 9990000, 45,
'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=500&h=500&fit=crop', 1, 5),

('Apple Watch Ultra 2', 'apple-watch-ultra-2',
'Apple Watch Ultra 2 cho người yêu thể thao khắc nghiệt. Chip S9 SiP, vỏ titan 49mm cực bền, kính sapphire chống xước. Màn hình 2000 nits – sáng nhất mọi Apple Watch, thấy rõ dưới nắng gắt. Pin 60 giờ bình thường / 36 giờ Low Power Mode. Kháng nước 100m, MIL-STD-810H. Action Button + Siren 86dB. GPS dual-frequency L1+L5 cực chính xác. Đo SpO2, ECG, nhiệt độ.',
23990000, 22990000, 15,
'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&h=500&fit=crop', 1, 5),

('Samsung Galaxy Watch 6 44mm', 'samsung-galaxy-watch-6-44mm',
'Galaxy Watch 6 thiết kế viền tròn sapphire tinh tế, màn hình AMOLED 1.5 inch 480x480 sắc nét. Chip Exynos W930 nhanh hơn 18%. Đo thành phần cơ thể BIA nâng cao, SpO2, ECG, huyết áp. Theo dõi giấc ngủ AI thông minh phân tích từng giai đoạn. Pin 425mAh 40 giờ. Kháng nước 5ATM + IP68. Hơn 90 chế độ tập luyện. Tương thích Android 10+.',
7990000, 7290000, 40,
'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&h=500&fit=crop', 2, 5),

('Xiaomi Smart Band 8 Pro', 'xiaomi-smart-band-8-pro',
'Xiaomi Smart Band 8 Pro nâng tầm với màn hình AMOLED 1.74 inch lớn nhất dòng Band, luôn bật, 60Hz. GPS tích hợp theo dõi tập luyện ngoài trời chính xác không cần điện thoại. Đo SpO2, nhịp tim 24/7, theo dõi căng thẳng, chu kỳ sinh lý nữ. 150+ chế độ thể thao. Pin 14 ngày dùng thường. Kháng nước 5ATM. Kết nối Bluetooth 5.0. Hơn 200 mặt đồng hồ.',
1990000, 1790000, 100,
'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&h=500&fit=crop', 3, 5),

('HONOR MagicWatch 4', 'honor-magicwatch-4',
'HONOR MagicWatch 4 thiết kế sang trọng như đồng hồ cơ với mặt tròn 46mm tinh tế. Đo sức khỏe toàn diện: SpO2, ECG, nhiệt độ, huyết áp, căng thẳng. HONOR Health AI Coach gợi ý tập luyện cá nhân hóa. GPS kép L1+L5 siêu chính xác. Pin 14 ngày dùng thường. Màn hình AMOLED 1.43 inch 466x466. Kháng nước 5ATM. Hơn 100 chế độ tập luyện.',
4990000, 4490000, 50,
'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&h=500&fit=crop', 8, 5),

-- ============================================================
-- TAI NGHE (category_id = 6)
-- ============================================================

('Apple AirPods Pro thế hệ 2', 'apple-airpods-pro-gen2',
'AirPods Pro thế hệ 2 với chip H2 mang lại ANC (chống ồn) mạnh gấp 2 lần thế hệ 1. Chế độ Adaptive Transparency lọc tiếng ồn nguy hiểm theo thời gian thực. Audio Spatial cá nhân hóa theo hình dạng tai từng người. Hộp sạc MagSafe tích hợp loa phát âm thanh tìm kiếm. Kháng nước IPX4 tai nghe + hộp. Pin 6 giờ + 24 giờ với hộp. Sạc USB-C. Cảm biến cử chỉ trên thân.',
6490000, 5990000, 60,
'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=500&h=500&fit=crop', 1, 6),

('Samsung Galaxy Buds 2 Pro', 'samsung-galaxy-buds-2-pro',
'Galaxy Buds 2 Pro cải tiến ANC intelligent với 3 microphone ngoài và 1 microphone trong khử ồn thông minh. Âm thanh 24bit Hi-Fi không nén chất lượng studio. Driver 10.5mm coaxial kép cho âm thanh vòm Dolby Atmos. Chế độ Ambient Sound nghe thế giới xung quanh tự nhiên. Thiết kế vừa vặn nhỏ gọn IPX7. Pin 5 giờ + 18 giờ với hộp sạc. Kết nối đa thiết bị.',
4490000, 3990000, 55,
'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&h=500&fit=crop', 2, 6),

('Xiaomi Buds 4 Pro', 'xiaomi-buds-4-pro',
'Xiaomi Buds 4 Pro ANC chống ồn cao cấp lên đến 48dB – mạnh nhất trong phân khúc. Driver dynamic 11.4mm + 1 BA driver cho âm thanh chi tiết dải rộng. Chip Xiaomi tùy chỉnh xử lý âm thanh AI thời gian thực. Kháng nước IP55. Pin 9 giờ + 27 giờ với hộp. Kết nối Bluetooth 5.3 aptX Adaptive. Phân tích dáng đi theo bước chân. EQ tùy chỉnh 10 band.',
2990000, 2490000, 80,
'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&h=500&fit=crop', 3, 6),

('Nothing Ear (2)', 'nothing-ear-2',
'Nothing Ear (2) thiết kế trong suốt biểu tượng làm từ 40% nhựa tái chế. ANC Active Noise Cancellation cá nhân hóa theo tai từng người lên đến 40dB. High Res Audio 24bit/192kHz, cân bằng âm thanh Personal Sound Profile AI. Driver dynamic 11.6mm chất lượng cao. Kháng nước IP54. Pin 6.3 giờ ANC bật + 36 giờ với hộp. Kết nối đa thiết bị Fast Pair.',
3490000, 2990000, 70,
'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop', 7, 6),

-- ============================================================
-- PHỤ KIỆN (category_id = 4)
-- ============================================================

('Ốp lưng iPhone 15 Pro Max Clear Case MagSafe', 'op-lung-iphone-15-pro-max-magcase',
'Ốp lưng trong suốt MagSafe cho iPhone 15 Pro Max giúp khoe thiết kế titan đẹp mắt trong khi bảo vệ tối đa. Vật liệu polycarbonate cứng chắc + TPU viền mềm chống sốc góc. Nam châm MagSafe tích hợp mạnh mẽ tương thích đầy đủ phụ kiện MagSafe. Viền bảo vệ camera nâng cao 1.5mm. Chống ố vàng theo thời gian. Kháng bụi bẩn. Mỏng nhẹ chỉ 1.2mm.',
490000, 390000, 200,
'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=500&h=500&fit=crop', NULL, 4),

('Ốp lưng Samsung Galaxy S24 Ultra Armor Case', 'op-lung-samsung-s24-ultra-armor',
'Ốp lưng Armor Case cho Galaxy S24 Ultra thiết kế 3 lớp bảo vệ quân sự chuẩn MIL-STD-810G. Lớp ngoài PC cứng + lớp TPU giữa + lớp foam bên trong hút sốc. Bảo vệ camera nâng 2mm. Tương thích sạc không dây. Bề mặt nhám chống trơn trượt. 4 màu: đen, đỏ, xanh navy, xanh rừng. Bao gồm giá đỡ kickstand gập tiện lợi.',
390000, 290000, 200,
'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=500&h=500&fit=crop', NULL, 4),

('Kính cường lực iPhone 15 Pro / Pro Max 9H (2 miếng)', 'kinh-cuong-luc-iphone15-pro-9h',
'Kính cường lực cao cấp độ cứng 9H, độ trong 99.9% giữ màu sắc trung thực. Công nghệ full glue 3D bao phủ toàn màn hình, chống hở mép. Lớp phủ oleophobic chống dầu, vân tay dễ lau sạch. Cắt CNC chính xác từng milimét theo model. Bộ kit bao gồm: 2 miếng kính, 2 khăn lau, giấy bụi, khung hỗ trợ cài đặt không bong bọt.',
290000, 190000, 500,
'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=500&h=500&fit=crop', NULL, 4),

('Sạc nhanh GaN 65W USB-C + USB-A', 'sac-nhanh-gan-65w-usbc-usba',
'Củ sạc GaN 65W 2 cổng (USB-C 65W + USB-A 22.5W) nhỏ gọn hơn 50% so với sạc thông thường cùng công suất. Hỗ trợ 20+ giao thức sạc nhanh: PD 3.0, PPS, QC 4.0+, VOOC, AFC, FCP. Sạc iPhone 15 80% trong 45 phút, laptop nhỏ khi cấp nguồn liên tục 65W. Nhiệt độ hoạt động mát hơn với GaN bán dẫn nitride gallium. Chứng nhận CE, FCC an toàn.',
590000, 490000, 300,
'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop', NULL, 4),

('Cáp USB-C to USB-C 100W 1.2m bện nylon', 'cap-usbc-usbc-100w-1m2',
'Cáp USB-C 100W bện nylon dày bền, hỗ trợ truyền dữ liệu USB 3.2 Gen 2 tốc độ 10Gbps và cấp nguồn 100W. Lõi đồng nguyên chất, đầu kết nối mạ vàng 24K chống oxy hóa. Bọc bện nylon 20.000 lần gập không gãy. Tương thích: MacBook, iPad Pro, laptop, điện thoại USB-C. Đầu kết nối 90 độ một phía tiện lợi khi sạc nằm. Dài 1.2m.',
290000, 220000, 400,
'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=500&h=500&fit=crop', NULL, 4),

('Cáp Lightning to USB-C MFi 1m', 'cap-lightning-usbc-mfi-1m',
'Cáp Lightning to USB-C chứng chỉ MFi (Made for iPhone) chính hãng Apple chứng nhận. Tốc độ sạc nhanh tương đương cáp gốc, truyền dữ liệu tốt hơn. Hỗ trợ Power Delivery 20W sạc iPhone đầy pin trong 1.5 giờ. Chất liệu PVC dẻo dai, đầu kết nối kim loại bền chắc. Tương thích iPhone 5 đến 15 Standard và tất cả iPad cũ.',
390000, 290000, 350,
'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop', NULL, 4),

('Sạc không dây MagSafe 15W cho iPhone', 'sac-khong-day-magsafe-15w',
'Miếng sạc MagSafe từ tính gắn chính xác iPhone 12/13/14/15 nhờ 18 nam châm vòng tròn. Công suất 15W tốc độ sạc không dây nhanh nhất cho iPhone (so với 7.5W Qi). Cuộn dây tản nhiệt tốt không nóng máy khi sạc. Tương thích ngược Qi 7.5W với iPhone cũ và AirPods. Cáp USB-C tích hợp 1m. Thiết kế mỏng nhẹ dễ mang theo.',
1290000, 990000, 150,
'https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=500&h=500&fit=crop', NULL, 4),

('Pin dự phòng 20000mAh 65W PD siêu nhanh', 'pin-du-phong-20000mah-65w',
'Pin dự phòng dung lượng lớn 20000mAh với cổng USB-C 65W PD – đủ sạc laptop, điện thoại, tablet cùng lúc. 3 cổng ra: USB-C 65W + USB-A 22.5W + USB-A 18W. Sạc bản thân nhanh qua USB-C 65W đầy trong 2.5 giờ. Màn hình LED hiển thị phần trăm pin chính xác. Vỏ nhôm CNC cao cấp chống trơn. Pass-through charging sạc cùng lúc 3 thiết bị. Bay được.',
890000, 750000, 200,
'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&h=500&fit=crop', NULL, 4),

('Giá đỡ điện thoại xe máy chống rung chống nắng', 'gia-do-dien-thoai-xe-may',
'Giá đỡ điện thoại xe máy thiết kế kẹp tay lái đa năng, tương thích 100% xe máy. Lò xo tự khóa giữ điện thoại 4-7 inch chắc chắn không rơi. Bộ giảm chấn silicone 4 góc chống rung hiệu quả. Xoay 360 độ điều chỉnh góc xem. Khóa nhanh 1 tay. Chống nắng mưa IP65. Phù hợp gắn bản đồ, Grab, xe đạp, xe máy.',
290000, 190000, 300,
'https://images.unsplash.com/photo-1555617117-08d4e4b9dffc?w=500&h=500&fit=crop', NULL, 4),

('Hub USB-C 7 in 1 cho MacBook và laptop', 'hub-usbc-7in1-macbook',
'Hub USB-C 7 in 1 biến 1 cổng USB-C thành 7 cổng tiện dụng: HDMI 4K 60Hz, 2x USB-A 3.0 5Gbps, USB-C PD 100W, đọc thẻ SD/TF, Ethernet Gigabit. Thiết kế nhôm nguyên khối mỏng 10.5mm tản nhiệt tốt. Cáp bện nylon 15cm tích hợp. Hỗ trợ màn hình 4K 60Hz mượt mà. Pass-through charging 100W không gián đoạn. Tương thích MacBook, iPad Pro, Windows, ChromeOS.',
890000, 750000, 150,
'https://images.unsplash.com/photo-1583394293214-a6b17d72cca6?w=500&h=500&fit=crop', NULL, 4);
