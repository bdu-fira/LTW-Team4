-- ============================================================
-- HKL STORE - Full Database Schema + Seed Data
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- Drop tables if exist (clean slate)
DROP TABLE IF EXISTS `order_status_history`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `product`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `brand`;
DROP TABLE IF EXISTS `vouchers`;
DROP TABLE IF EXISTS `admin_notifications`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin','user','support') DEFAULT 'user',
  `avatar` VARCHAR(500) DEFAULT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `google_id` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- BRAND
-- ============================================================
CREATE TABLE `brand` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `logo` VARCHAR(500) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PRODUCT
-- ============================================================
CREATE TABLE `product` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(500) NOT NULL,
  `slug` VARCHAR(500) NOT NULL UNIQUE,
  `description` TEXT DEFAULT NULL,
  `price` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `sale_price` DECIMAL(15,2) DEFAULT NULL,
  `stock` INT DEFAULT 0,
  `image` VARCHAR(500) DEFAULT NULL,
  `images` JSON DEFAULT NULL,
  `brand_id` INT DEFAULT NULL,
  `category_id` INT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `views` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`brand_id`) REFERENCES `brand`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `total_price` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `status` ENUM('pending','confirmed','shipping','delivered','cancelled') DEFAULT 'pending',
  `shipping_address` TEXT DEFAULT NULL,
  `note` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `price` DECIMAL(15,2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- ORDER STATUS HISTORY
-- ============================================================
CREATE TABLE `order_status_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `note` TEXT DEFAULT NULL,
  `changed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `method` ENUM('cod','banking','momo','vnpay') DEFAULT 'cod',
  `status` ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
  `amount` DECIMAL(15,2) NOT NULL,
  `paid_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE `reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `rating` TINYINT NOT NULL DEFAULT 5,
  `comment` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- VOUCHERS
-- ============================================================
CREATE TABLE `vouchers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `discount_percent` TINYINT DEFAULT 0,
  `discount_amount` DECIMAL(15,2) DEFAULT 0,
  `min_order_value` DECIMAL(15,2) DEFAULT 0,
  `max_uses` INT DEFAULT 100,
  `used_count` INT DEFAULT 0,
  `expires_at` DATETIME DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- ADMIN NOTIFICATIONS
-- ============================================================
CREATE TABLE `admin_notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `type` ENUM('order','user','system','review') DEFAULT 'system',
  `is_read` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SEED DATA
-- ============================================================

-- BRANDS
INSERT INTO `brand` (id, name, slug) VALUES
(1,'Apple','apple'),
(2,'Samsung','samsung'),
(3,'Xiaomi','xiaomi'),
(4,'OPPO','oppo'),
(5,'Vivo','vivo'),
(6,'Realme','realme'),
(7,'Nothing','nothing'),
(8,'HONOR','honor'),
(9,'ASUS','asus'),
(10,'Dell','dell'),
(11,'HP','hp'),
(12,'Lenovo','lenovo');

-- CATEGORIES
INSERT INTO `categories` (id, name, slug) VALUES
(1,'Điện thoại','dien-thoai'),
(2,'Laptop','laptop'),
(3,'Máy tính bảng','may-tinh-bang'),
(4,'Phụ kiện','phu-kien'),
(5,'Đồng hồ thông minh','dong-ho-thong-minh'),
(6,'Tai nghe','tai-nghe');

-- USERS (password = "123456" hashed with bcrypt)
INSERT INTO `users` (id, name, email, password, role) VALUES
(1, 'Admin HKL', 'admin@hklstore.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
(2, 'Nguyễn Văn A', 'user@hklstore.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');

-- PRODUCTS
INSERT INTO `product` (id, name, slug, description, price, sale_price, stock, brand_id, category_id) VALUES
(1,'iPhone 15 Pro Max 256GB','iphone-15-pro-max-256gb','Chip A17 Pro, màn hình 6.7 inch Super Retina XDR, camera 48MP',34990000,32990000,50,1,1),
(2,'iPhone 15 128GB','iphone-15-128gb','Chip A16 Bionic, màn hình 6.1 inch, camera 48MP',22990000,21490000,80,1,1),
(3,'Samsung Galaxy S24 Ultra','samsung-galaxy-s24-ultra','Chip Snapdragon 8 Gen 3, RAM 12GB, bút S Pen tích hợp',31990000,29990000,40,2,1),
(4,'Samsung Galaxy A55 5G','samsung-galaxy-a55-5g','Chip Exynos 1480, RAM 8GB, màn hình 6.6 inch',10990000,9990000,100,2,1),
(5,'Xiaomi 14 Ultra','xiaomi-14-ultra','Chip Snapdragon 8 Gen 3, camera Leica 50MP, sạc 90W',28990000,26990000,30,3,1),
(6,'OPPO Reno12 Pro','oppo-reno12-pro','Chip Dimensity 7300 Energy, RAM 12GB, camera AI Portrait',14990000,13490000,60,4,1),
(7,'MacBook Air M3 13 inch','macbook-air-m3-13','Chip Apple M3, RAM 8GB, SSD 256GB, màn hình 13.6 inch Liquid Retina',28990000,27490000,30,1,2),
(8,'MacBook Pro M3 Pro 14 inch','macbook-pro-m3-pro-14','Chip Apple M3 Pro, RAM 18GB, SSD 512GB, màn hình 14.2 inch',52990000,50990000,20,1,2),
(9,'Dell XPS 15 2024','dell-xps-15-2024','Intel Core Ultra 7, RAM 16GB, SSD 512GB, OLED 15.6 inch',42990000,40990000,15,10,2),
(10,'HP Pavilion 15','hp-pavilion-15','Intel Core i5 Gen 13, RAM 16GB, SSD 512GB, màn hình FHD',16990000,15490000,50,11,2),
(11,'Lenovo ThinkPad X1 Carbon','lenovo-thinkpad-x1-carbon','Intel Core Ultra 5, RAM 16GB, SSD 512GB, màn hình 14 inch',38990000,36990000,20,12,2),
(12,'Samsung Galaxy Tab S9+','samsung-galaxy-tab-s9-plus','Chip Snapdragon 8 Gen 2, RAM 12GB, màn hình AMOLED 12.4 inch',22990000,20990000,25,2,3),
(13,'iPad Pro M4 11 inch','ipad-pro-m4-11','Chip Apple M4, màn hình Tandem OLED 11 inch, Wi-Fi 6E',22990000,21990000,35,1,3);

-- VOUCHERS
INSERT INTO `vouchers` (code, discount_percent, min_order_value, max_uses, expires_at) VALUES
('WELCOME10', 10, 1000000, 100, '2026-12-31 23:59:59'),
('SALE20', 20, 5000000, 50, '2026-06-30 23:59:59'),
('HKL50K', 0, 500000, 200, '2026-12-31 23:59:59');

UPDATE `vouchers` SET `discount_amount` = 50000 WHERE `code` = 'HKL50K';
