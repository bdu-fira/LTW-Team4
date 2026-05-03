-- ============================================================
-- MIGRATION: Import sản phẩm theo schema gốc của bạn
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Rebuild BRANDS theo đúng ID gốc của bạn (17 brands)
TRUNCATE TABLE `brand`;
INSERT INTO `brand` (id, name, slug) VALUES
(1,'Apple','apple'),
(2,'Samsung','samsung'),
(3,'Xiaomi','xiaomi'),
(4,'OPPO','oppo'),
(5,'Vivo','vivo'),
(6,'Realme','realme'),
(7,'Nothing','nothing'),
(8,'HONOR','honor'),
(9,'Acer','acer'),
(10,'ASUS','asus'),
(11,'Dell','dell'),
(12,'HP','hp'),
(13,'Lenovo','lenovo'),
(14,'MSI','msi'),
(15,'GoPro','gopro'),
(16,'Insta360','insta360'),
(17,'DJI','dji');

-- 2. Rebuild CATEGORIES theo đúng ID gốc của bạn (8 danh mục)
TRUNCATE TABLE `categories`;
INSERT INTO `categories` (id, name, slug) VALUES
(1,'Điện thoại','dien-thoai'),
(2,'Laptop','laptop'),
(3,'Camera','camera'),
(4,'Phụ kiện','phu-kien'),
(5,'Tai nghe','tai-nghe'),
(6,'Máy tính bảng','may-tinh-bang'),
(7,'Đồng hồ thông minh','dong-ho-thong-minh'),
(8,'PC & Màn hình','pc-man-hinh');

-- 3. Xóa sản phẩm cũ
TRUNCATE TABLE `product`;

SET FOREIGN_KEY_CHECKS = 1;

-- 4. Import 41 sản phẩm gốc của bạn
INSERT INTO `product` (id, name, price, image, description, brand_id, category_id) VALUES
(1, 'iPhone 17 Pro Max 1TB Cam Vũ Trụ', 46990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-max.png', 'Siêu phẩm cao cấp nhất, màu Cam Vũ Trụ độc quyền, chip A20.', 1, 1),
(2, 'iPhone 17 Pro 256GB Cam Vũ Trụ', 33990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro.png', 'Thiết kế Titan siêu nhẹ, màu Cam Vũ Trụ cực hot.', 1, 1),
(3, 'iPhone 16 Pro Max 256GB Titan Sa Mạc', 34490000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-16-pro-max.png', 'Hàng chính hãng VN/A, Camera 48MP đỉnh cao.', 1, 1),
(4, 'iPad Pro M5 13 inch Tandem OLED', 31990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/ipad-pro-m4-13-inch.png', 'Màn hình OLED kép, siêu mỏng, hiệu năng vô đối.', 1, 6),
(5, 'AirPods Pro Gen 3', 6990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/i/airpods-pro-3.png', 'Chống ồn AI, cổng sạc Type-C mới.', 1, 5),
(6, 'Apple Watch Ultra 3', 23490000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/p/apple-watch-ultra-2.png', 'Đồng hồ thông minh thám hiểm, pin siêu trâu.', 1, 7),
(7, 'Samsung Galaxy S26 Ultra 1TB AI', 33990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-ultra_2.png', 'Đỉnh cao Galaxy AI, Zoom 200x, kèm bút S-Pen.', 2, 1),
(8, 'Samsung Galaxy Z Fold8 512GB', 42990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-z-fold6.png', 'Màn hình gập không nếp gấp, cực kỳ mỏng nhẹ.', 2, 1),
(9, 'Samsung Galaxy Tab S11 Ultra', 25990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-tab-s10-ultra.png', 'Màn hình 14.6 inch siêu lớn cho công việc và giải trí.', 2, 6),
(10, 'Samsung Galaxy Buds 3 Pro', 4990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-buds-3-pro.png', 'Âm thanh Hi-Fi 24bit cao cấp.', 2, 5),
(11, 'Samsung Galaxy Watch 7 Pro', 8990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-watch-ultra.png', 'Đo huyết áp, nhịp tim và phân tích cơ thể.', 2, 7),
(12, 'Xiaomi 16 Ultra Leica', 27490000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-15-ultra.png', 'Camera Leica 1 inch, Sạc nhanh 150W.', 3, 1),
(13, 'Xiaomi Pad 7 Pro 12.4 inch', 12900000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png', 'Tablet chiến game 144Hz giá tốt.', 3, 6),
(14, 'Oppo Find X8 Pro 5G', 24900000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-x8-pro.png', 'Chuyên gia chân dung với cụm camera Hasselblad.', 4, 1),
(15, 'Oppo Enco X3', 3500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-enco-free3.png', 'Tai nghe True Wireless âm thanh vòm.', 4, 5),
(16, 'Vivo X200 Pro 5G', 22990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/v/i/vivo-x200-ultra.png', 'Camera ống kính Zeiss siêu nét.', 5, 1),
(17, 'Vivo Pad 3 Pro', 14500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png', 'Màn hình 13 inch 144Hz, pin 11500mAh.', 5, 6),
(18, 'Realme GT 6 Pro', 15990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/r/e/realme-gt-6.png', 'Điện thoại gaming tầm trung hiệu năng cao.', 6, 1),
(19, 'Realme Buds Air 6 Pro', 1890000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/r/e/realme-buds-air-5-pro.png', 'Tai nghe chống ồn giá hạt dẻ.', 6, 5),
(20, 'Nothing Phone (3)', 16500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/n/o/nothing-phone-3a-pro.png', 'Thiết kế trong suốt tích hợp dải LED Glyph.', 7, 1),
(21, 'Nothing Ear (3)', 3490000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/n/o/nothing-ear-2.png', 'Tai nghe thiết kế trong suốt dị biệt.', 7, 5),
(22, 'Honor Magic 7 Pro', 23990000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/h/o/honor-magic7-pro.png', 'Màn hình OLED cong tràn viền đẹp mắt.', 8, 1),
(23, 'Honor MagicPad 2', 13900000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png', 'Tablet hỗ trợ công việc đa nhiệm.', 8, 6),
(24, 'Laptop Acer Predator Helios 18', 55000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/c/acer-predator-helios-18.png', 'Quái vật Gaming RTX 5080.', 9, 2),
(25, 'Màn hình Acer Nitro 27 inch 2K 180Hz', 6500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/man-hinh-acer-nitro-27.png', 'Màn hình chiến game siêu mượt.', 9, 8),
(26, 'Laptop Asus ROG Zephyrus G16', 48900000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-zephyrus-g16-2025.png', 'Laptop Gaming nhôm nguyên khối, siêu mỏng.', 10, 2),
(27, 'PC Asus ROG Strix G15', 32000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-strix-g16-2025.png', 'Máy bộ PC Gaming lắp sẵn tiện lợi.', 10, 8),
(28, 'Laptop Dell XPS 16 2026', 52000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/e/dell-xps-15-9530.png', 'Thiết kế sang trọng đẳng cấp doanh nhân.', 11, 2),
(29, 'Màn hình Dell UltraSharp 32 inch 4K', 18500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/man-hinh-dell-27-s2722dc.png', 'Màn hình chuyên đồ họa chuẩn màu.', 11, 8),
(30, 'Laptop Lenovo Legion 9i', 65000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/e/lenovo-ideapad-5-pro-16.png', 'Laptop tản nhiệt nước tích hợp cực xịn.', 13, 2),
(31, 'Tablet Lenovo Legion Y700 2026', 11500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-pad-7.png', 'Máy tính bảng kích thước 8 inch chuyên chơi game.', 13, 6),
(32, 'Laptop HP Spectre x360 14', 38900000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/h/p/hp-envy-x360-16.png', 'Laptop doanh nhân xoay gập 360 độ.', 12, 2),
(33, 'PC HP Omen 45L', 45000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-strix-g16-2025.png', 'PC thùng kính sang trọng, làm mát tốt.', 12, 8),
(34, 'Laptop MSI Titan 18 HX', 95000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/s/msi-titan-18-hx.png', 'Laptop thay thế PC mạnh nhất thế giới.', 14, 2),
(35, 'Màn hình MSI MPG 32 inch QD-OLED', 25000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/man-hinh-acer-nitro-27.png', 'Màn hình OLED đem lại màu đen sâu thẳm.', 14, 8),
(36, 'GoPro Hero 14 Black', 11500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro-hero-13-black.png', 'Camera hành trình chống rung 6.0.', 15, 3),
(37, 'Phụ kiện Gậy GoPro 3-Way 2.0', 1600000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro-handler-floating-grip.png', 'Gậy mở rộng đa năng chính hãng GoPro.', 15, 4),
(38, 'Camera Insta360 X5', 12900000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/n/insta360-x4.png', 'Quay video 360 độ độ phân giải 8K.', 16, 3),
(39, 'Gậy tàng hình Insta360 114cm', 650000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro-handler-floating-grip.png', 'Tự động biến mất trong khung hình 360.', 16, 4),
(40, 'Flycam DJI Mini 5 Pro', 21000000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/j/dji-mini-4-pro.png', 'Flycam siêu nhẹ dưới 250g, cảm biến đa hướng.', 17, 3),
(41, 'DJI Osmo Pocket 4', 14500000.00, 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/j/dji-osmo-pocket-3.png', 'Camera cầm tay siêu nhỏ gọn chống rung ngàm gimbal.', 17, 3);
