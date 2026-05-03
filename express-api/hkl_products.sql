SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `reviews`;
TRUNCATE TABLE `product`;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- ĐIỆN THOẠI (category_id = 1)
-- ============================================================

INSERT INTO `product` (name, slug, description, price, sale_price, stock, image, brand_id, category_id) VALUES

-- APPLE
('iPhone 15 Pro Max 256GB', 'iphone-15-pro-max-256gb',
'iPhone 15 Pro Max là đỉnh cao công nghệ của Apple năm 2023. Chip A17 Pro 3nm mạnh hơn 10% CPU và 20% GPU so với thế hệ trước. Màn hình Super Retina XDR 6.7 inch ProMotion 120Hz, độ sáng 2000 nits ngoài trời. Camera chính 48MP f/1.78, telephoto 12MP 5x optical zoom, góc rộng 12MP. Khung titan cấp hàng không vũ trụ, nhẹ hơn 19g so với Pro Max đời trước. Cổng USB-C USB 3 tốc độ cao. Pin 4422mAh, sạc nhanh 27W, sạc MagSafe 15W. Kháng nước IP68 (6m/30 phút). Action Button tùy chỉnh.',
34990000, 32990000, 50,
'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&h=500&fit=crop', 1, 1),

('iPhone 15 128GB', 'iphone-15-128gb',
'iPhone 15 trang bị chip A16 Bionic mạnh mẽ, màn hình Super Retina XDR 6.1 inch 60Hz sắc nét. Camera chính 48MP với tính năng zoom 2x quang học nhờ cắt cảm biến. Thiết kế Dynamic Island thay thế notch, hỗ trợ USB-C thay Lightning. Màu sắc tươi sáng mới: hồng, vàng, xanh lá, xanh dương, đen. Pin cả ngày với sạc nhanh 20W và MagSafe 15W. Kháng nước IP68.',
22990000, 21490000, 80,
'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop', 1, 1),

('iPhone 14 128GB', 'iphone-14-128gb',
'iPhone 14 với chip A15 Bionic vẫn mạnh mẽ cho mọi tác vụ hàng ngày. Màn hình Super Retina XDR 6.1 inch, camera chính 12MP với tính năng Action Mode chống rung xuất sắc. Chế độ Crash Detection phát hiện tai nạn, Emergency SOS qua vệ tinh. Thiết kế kính phẳng sang trọng. Pin bền hơn 20% so với iPhone 13.',
18490000, 16990000, 100,
'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500&h=500&fit=crop', 1, 1),

-- SAMSUNG
('Samsung Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra',
'Galaxy S24 Ultra là siêu phẩm Android hàng đầu 2024. Chip Snapdragon 8 Gen 3 for Galaxy mạnh nhất thị trường. Màn hình Dynamic AMOLED 2X 6.8 inch QHD+ 120Hz, độ sáng 2600 nits. Tích hợp S Pen với AI Writing Assist. Camera 200MP chính, zoom quang học 5x và 10x, quay video 8K. RAM 12GB, pin 5000mAh sạc nhanh 45W. Galaxy AI với Circle to Search, Chat Assist.',
31990000, 29990000, 40,
'https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?w=500&h=500&fit=crop', 2, 1),

('Samsung Galaxy S23 FE', 'samsung-galaxy-s23-fe',
'Galaxy S23 FE là lựa chọn tầm trung cao cấp với chip Snapdragon 8 Gen 1. Màn hình Dynamic AMOLED 2X 6.4 inch FHD+ 120Hz sống động. Camera chính 50MP, góc rộng 12MP, telephoto 8MP zoom 3x. Thiết kế vuông vức giống S23, màu sắc tươi mới. Pin 4500mAh, sạc nhanh 25W. Hỗ trợ 5G, cập nhật hệ điều hành 4 năm.',
12990000, 11490000, 90,
'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&h=500&fit=crop', 2, 1),

('Samsung Galaxy A55 5G', 'samsung-galaxy-a55-5g',
'Galaxy A55 5G nâng cấp với chip Exynos 1480 8 lõi mạnh mẽ. Màn hình Super AMOLED 6.6 inch FHD+ 120Hz bảo vệ Corning Gorilla Glass Victus+. Camera chính 50MP OIS, góc rộng 12MP, macro 5MP. RAM 8GB, bộ nhớ 128GB có khe cắm thẻ nhớ. Kháng nước IP67. Pin 5000mAh sạc nhanh 25W. Bảo mật Knox Vault, 4 năm cập nhật Android.',
10990000, 9990000, 100,
'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop', 2, 1),

('Samsung Galaxy Z Flip5', 'samsung-galaxy-z-flip5',
'Galaxy Z Flip5 cách mạng thiết kế gập với màn hình nắp ngoài Flex Window 3.4 inch lớn nhất – xem thông báo, widget, trả lời tin nhắn không cần mở máy. Màn hình trong 6.7 inch Dynamic AMOLED 2X 120Hz FHD+. Chip Snapdragon 8 Gen 2, RAM 8GB. Camera 12MP + 12MP góc rộng. Pin 3700mAh, sạc nhanh 25W. Bản lề Flex mới cứng hơn 7.4 lần.',
23990000, 21990000, 35,
'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&h=500&fit=crop', 2, 1),

-- XIAOMI
('Xiaomi 14 Ultra', 'xiaomi-14-ultra',
'Xiaomi 14 Ultra hợp tác Leica ra mắt hệ thống camera đỉnh cao. Chip Snapdragon 8 Gen 3, RAM 16GB LPDDR5X, màn hình LTPO AMOLED 6.73 inch 120Hz 2K+. Camera Leica Summilux: cảm biến 1 inch 50MP chính, 50MP góc rộng, 50MP telephoto 3.2x và 5x. Sạc nhanh HyperCharge 90W có dây + 80W không dây. Pin 5300mAh. Thiết kế da vegan sang trọng.',
28990000, 26990000, 30,
'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=500&h=500&fit=crop', 3, 1),

('Xiaomi 14T Pro', 'xiaomi-14t-pro',
'Xiaomi 14T Pro mang camera Leica Summilux tầm trung cao cấp. Chip Dimensity 9300+, RAM 12GB, màn hình AMOLED 6.67 inch 144Hz 1.5K. Camera chính 50MP OIS f/1.6, góc rộng 12MP, telephoto 50MP 2.5x. Mặt lưng da vegan đặc trưng. Sạc nhanh HyperCharge 120W đầy pin trong 19 phút. Pin 5000mAh. Android 14.',
19990000, 18490000, 50,
'https://images.unsplash.com/photo-1556155092-8707de31f9c4?w=500&h=500&fit=crop', 3, 1),

('Redmi Note 13 Pro+ 5G', 'redmi-note-13-pro-plus-5g',
'Redmi Note 13 Pro+ 5G gây chấn động phân khúc tầm trung với camera 200MP đầu tiên. Chip Dimensity 7200 Ultra, RAM 8GB, màn hình AMOLED 6.67 inch 1.5K 120Hz. Camera Xiaomi f/1.65 OIS 200MP, góc rộng 8MP, macro 2MP. Thiết kế mặt lưng kính cong khác biệt. Kháng nước IP68. Pin 5000mAh sạc siêu nhanh 120W. Giá rẻ nhất phân khúc này.',
9990000, 8990000, 120,
'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&h=500&fit=crop', 3, 1),

-- OPPO
('OPPO Find X7 Ultra', 'oppo-find-x7-ultra',
'OPPO Find X7 Ultra định nghĩa lại nhiếp ảnh di động với hệ thống camera Hasselblad. Chip Snapdragon 8 Gen 3, RAM 16GB LPDDR5X. Hai camera telephoto perisope 3x và 6x zoom quang học, cảm biến chính 1 inch 50MP. Màn hình LTPO AMOLED 6.82 inch 120Hz 10-bit. Sạc nhanh SUPERVOOC 100W + sạc không dây 50W. Kháng nước IP68.',
29990000, 28490000, 20,
'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=500&h=500&fit=crop', 4, 1),

('OPPO Reno12 Pro', 'oppo-reno12-pro',
'OPPO Reno12 Pro tập trung vào AI Portrait với chip Dimensity 7300 Energy. Màn hình AMOLED 6.7 inch FHD+ 120Hz, RAM 12GB, bộ nhớ 256GB. Camera trước 50MP AI Portrait với tính năng xóa phông thời gian thực. Camera chính 50MP OIS, góc rộng 8MP, macro 2MP. Thiết kế mỏng 7.4mm sang trọng. Sạc SUPERVOOC 80W. Pin 5000mAh. AI Eraser 2.0.',
14990000, 13490000, 60,
'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop', 4, 1),

('OPPO A79 5G', 'oppo-a79-5g',
'OPPO A79 5G phù hợp cho người dùng muốn trải nghiệm 5G giá tốt. Chip Dimensity 6020 hỗ trợ kết nối 5G ổn định. Màn hình LCD 6.72 inch FHD+ 90Hz. RAM 8GB (4GB RAM mở rộng ảo), bộ nhớ 256GB. Camera 50MP AI + 2MP depth. Pin 5000mAh, sạc nhanh 33W. Thiết kế mỏng nhẹ 7.99mm chỉ 193g.',
6990000, 6490000, 150,
'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop', 4, 1),

-- VIVO
('Vivo X100 Pro', 'vivo-x100-pro',
'Vivo X100 Pro hợp tác ZEISS mang đến hệ thống camera vượt trội. Chip Dimensity 9300 mạnh nhất tầm trung-cao cấp, RAM 16GB. Camera chính 50MP ZEISS APO Telephoto 4.3x, cảm biến 1 inch. Màn hình LTPO AMOLED 6.78 inch 120Hz 2K+. Sạc FlashCharge 120W cực nhanh và 60W không dây. Pin 5400mAh. Thoải mái chụp đêm, zoom xa với chất lượng ZEISS.',
22990000, 21490000, 35,
'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=500&h=500&fit=crop', 5, 1),

('Vivo V30 Pro', 'vivo-v30-pro',
'Vivo V30 Pro nổi bật với camera selfie kép ZEISS chuyên nghiệp 50MP tự động lấy nét. Chip Snapdragon 7 Gen 3 cân bằng hiệu năng và tiết kiệm pin. Màn hình AMOLED 6.78 inch FHD+ 120Hz. Camera chính 50MP OIS ZEISS, góc rộng 50MP, portrait 50MP. MÀu sắc gradient đẹp mắt. Pin 5000mAh sạc Flash 80W. R8GB RAM + 256GB.',
14990000, 13990000, 55,
'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500&h=500&fit=crop', 5, 1),

-- REALME
('Realme GT 6', 'realme-gt-6',
'Realme GT 6 flagship killer với chip Snapdragon 8s Gen 3 mạnh hơn 30% so với thế hệ trước. Màn hình LTPO AMOLED 6.78 inch FHD+ 120Hz, độ sáng đỉnh 4500 nits – sáng nhất phân khúc. Camera 50MP Sony LYT-808 OIS, góc rộng 8MP. Thiết kế mặt lưng AI Eco Leather mịn màng. Sạc SUPERVOOC 120W. Pin 5500mAh. RAM 12GB.',
14990000, 13490000, 45,
'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&h=500&fit=crop', 6, 1),

('Realme 12 Pro+ 5G', 'realme-12-pro-plus-5g',
'Realme 12 Pro+ 5G mang camera zoom periscope tầm trung đầu tiên với zoom quang 3x và 6x. Chip Snapdragon 7s Gen 2, RAM 12GB, màn hình AMOLED 6.7 inch FHD+ 120Hz. Camera chính 50MP Sony OIS, telephoto periscope 64MP. Thiết kế da vegan premium 3 màu. Sạc SUPERVOOC 67W. Pin 5000mAh. Kháng nước IP65.',
11990000, 10990000, 65,
'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&h=500&fit=crop', 6, 1),

-- NOTHING
('Nothing Phone (2)', 'nothing-phone-2',
'Nothing Phone (2) tiếp tục triết lý thiết kế độc đáo với Glyph Interface nâng cấp – 33 vùng LED tạo thông báo trực quan ấn tượng. Chip Snapdragon 8+ Gen 1, RAM 12GB, màn hình OLED 6.7 inch LTPO 1-120Hz. Camera 50MP OIS + 50MP góc rộng OIS. Mặt lưng kính trong suốt thấy rõ nội tâm máy. Sạc nhanh 45W. Pin 4700mAh. Nothing OS gần vanilla Android.',
16990000, 15990000, 40,
'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=500&h=500&fit=crop', 7, 1),

('Nothing Phone (2a)', 'nothing-phone-2a',
'Nothing Phone (2a) phổ thông hóa DNA Nothing với mức giá dễ tiếp cận hơn. Chip Dimensity 7200 Pro tùy chỉnh riêng, RAM 8GB. Glyph Interface đơn giản hơn nhưng vẫn ấn tượng. Màn hình AMOLED 6.7 inch FHD+ 120Hz. Camera 50MP OIS + 50MP góc rộng. Pin 5000mAh sạc 45W. Thiết kế mỏng 8.3mm chỉ 190g.',
9990000, 8990000, 60,
'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop', 7, 1),

-- HONOR
('HONOR Magic6 Pro', 'honor-magic6-pro',
'HONOR Magic6 Pro đột phá với công nghệ quét mống mắt 3D dưới màn hình đầu tiên thế giới. Chip Snapdragon 8 Gen 3, RAM 12GB LPDDR5X. Màn hình LTPO AMOLED 6.8 inch QHD+ 120Hz, cong 3D sang trọng. Camera 50MP + 180MP periscope + 12MP. AI OS thông minh học thói quen người dùng. Sạc nhanh 80W + không dây 66W. Pin 5600mAh.',
19990000, 18490000, 30,
'https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?w=500&h=500&fit=crop', 8, 1),

('HONOR 90', 'honor-90',
'HONOR 90 ấn tượng với camera 200MP đầu tiên phân khúc tầm trung. Chip Snapdragon 7 Gen 1 Accelerated Edition, RAM 12GB. Màn hình AMOLED 6.7 inch FHD+ 120Hz cong viền mỏng. Camera 200MP main f/1.9, siêu rộng 12MP, macro 2MP. Thiết kế kính phản quang gradient. Pin 5000mAh sạc nhanh 66W. Nhiều màu sắc thời trang.',
9990000, 8990000, 70,
'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&h=500&fit=crop', 8, 1),

-- ASUS
('ASUS ROG Phone 8 Pro', 'asus-rog-phone-8-pro',
'ASUS ROG Phone 8 Pro – vua gaming phone với chip Snapdragon 8 Gen 3, RAM 24GB LPDDR5X, bộ nhớ 1TB UFS 4.0. Màn hình AMOLED 6.78 inch FHD+ 165Hz, cảm ứng 720Hz cực nhạy. Hệ thống làm mát GameCool 8 với buồng hơi lớn nhất. AeroActive Cooler 8 kèm hộp. Camera 50MP Sony, 13MP góc rộng. Pin 5500mAh sạc nhanh 65W. Trigger vai AirTrigger.',
28990000, 27490000, 20,
'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop', 9, 1);
