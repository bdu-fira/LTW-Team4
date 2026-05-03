# BÁO CÁO KỸ THUẬT CHUYÊN SÂU — HỆ THỐNG HKL STORE
> **Ngày báo cáo:** 19/04/2026 | **Loại dự án:** E-Commerce Web App Full-Stack
> **Công nghệ:** Node.js (Express) · React (TypeScript + Vite) · MySQL

---

## MỤC LỤC
1. [Tổng Quan Kiến Trúc Hệ Thống](#1-tong-quan-kien-truc-he-thong)
2. [PHẦN I – DATABASE: Cơ Sở Dữ Liệu](#2-phan-i--database-co-so-du-lieu)
3. [PHẦN II – BACKEND: Máy Chủ & API](#3-phan-ii--backend-may-chu-va-api)
4. [PHẦN III – FRONTEND: Giao Diện Người Dùng](#4-phan-iii--frontend-giao-dien-nguoi-dung)
5. [Luồng Hoạt Động Tích Hợp](#5-luong-hoat-dong-tich-hop)

---

## 1. TỔNG QUAN KIẾN TRÚC HỆ THỐNG

### 1.1. Sơ đồ kiến trúc tổng thể

```
┌─────────────────────────────────────────────────────────────┐
│                       TRÌNH DUYỆT                           │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         FRONTEND (React 18 + TypeScript + Vite)      │  │
│  │  • SPA - Single Page Application                    │  │
│  │  • State Management: React Context API              │  │
│  │  • Routing: React Router DOM v6                     │  │
│  │  • Real-time: SSE (Server-Sent Events)              │  │
│  └───────────────────────┬──────────────────────────────┘  │
└──────────────────────────┼──────────────────────────────────┘
                           │ RESTful API / JSON
                           │ HTTP Requests (Bearer JWT Token)
                           ▼
┌──────────────────────────────────────────────────────────────┐
│                     BACKEND (Node.js + Express v5)           │
│                                                              │
│  Entry Point: server.js → app.js                            │
│  Middleware Layer: CORS, JWT Auth, Role Guard               │
│  14 Route Files → 13 Controller Files                       │
│  SSE Manager: Real-time push events to browsers            │
│                                                              │
│  Tích hợp: Passport (OAuth) · Nodemailer · Multer          │
└───────────────────────────┬──────────────────────────────────┘
                            │ mysql2 Pool (max 10 connections)
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                     DATABASE (MySQL)                         │
│                 Database name: hkl_store                     │
│                                                              │
│  ~15 Tables, 5 Domain Groups:                               │
│  Users · Products · Orders · Promotions · Support           │
└──────────────────────────────────────────────────────────────┘
```

### 1.2. Ba phân cấp người dùng (User Roles)

| Role        | Mô tả                  | Giao diện được phép truy cập      |
|-------------|------------------------|-----------------------------------|
| `user`      | Khách hàng mua sắm     | Trang Home, Sản phẩm, Giỏ hàng, Profile |
| `support`   | Nhân viên CSKH         | Trang SupportChat, SupportReviews |
| `admin`     | Quản trị viên          | AdminDashboard (toàn quyền)       |

---

## 2. PHẦN I – DATABASE: CƠ SỞ DỮ LIỆU

### 2.1. Phân hệ 1 – Quản lý Tài khoản

#### Bảng: `hkl_store_users` (Bảng trung tâm toàn hệ thống)

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK, AUTO_INCREMENT** | Khóa chính duy nhất định danh mỗi tài khoản |
| `username` | `VARCHAR(255)` | Tên đăng nhập |
| `password` | `VARCHAR(255)` | Mật khẩu đã qua **bcrypt hash (salted, cost=10)**. Không bao giờ lưu plain text |
| `role` | `ENUM('admin','user','support')` | Phân quyền hệ thống. Backend đọc giá trị này từ DB trực tiếp tại mỗi request để đảm bảo không bị lỗi thời do cache token |
| `name` | `VARCHAR(100)` | Tên hiển thị |
| `email` | `VARCHAR(255)` — **UNIQUE** | Dùng để định danh đăng nhập, không cho phép trùng |
| `google_id` | `VARCHAR(100)` | ID do Google OAuth trả về, dùng cho tính năng đăng nhập Google |
| `facebook_id` | `VARCHAR(100)` | ID do Facebook OAuth trả về |
| `reset_token` | `VARCHAR(255)` | Chuỗi ngẫu nhiên 32 bytes (hex) được sinh khi user quên MK. Gửi qua email dưới dạng đường link |
| `reset_token_expires` | `DATETIME` | Thời điểm token hết hiệu lực. **Hệ thống thiết lập 30 phút**. Nếu quá hạn, BE từ chối đặt lại MK |
| `phone` | `VARCHAR(20)` | Số điện thoại liên hệ |
| `avatar` | `MEDIUMTEXT` | Có thể là URL ảnh hoặc chuỗi Base64 (ảnh nhỏ) |
| `dob` | `DATE` | Ngày sinh |
| `rank` | `VARCHAR(50)` | Hạng thành viên: HKL-Member, HKL-Silver, HKL-Gold, ... |
| `points` | `INT(11)` | **Số điểm tích lũy**. Cộng điểm tự động theo công thức: `1 điểm / 10.000đ` sau mỗi đơn hàng thành công |
| `join_date` | `TIMESTAMP` | Ngày tạo tài khoản |
| `is_active` | `TINYINT(1)` | **Cờ Soft-Ban**: `1` = Hoạt động, `0` = Bị khóa. Thay vì xóa user (sẽ phá vỡ toàn bộ FK liên kết), Admin chỉ đổi cờ. BE kiểm tra cờ này tại mỗi request qua JWT middleware |
| `addresses` | `LONGTEXT` | Lưu **mảng JSON** chứa nhiều địa chỉ giao hàng của user (Nhà, Công ty, Quê, ...) |

**Lưu ý thiết kế:** Mỗi request có token JWT sẽ bị kiểm tra `is_active` trực tiếp từ DB — không phụ thuộc vào thông tin trong token cũ — nhằm xử lý tình huống admin vừa ban user mà token chưa kịp hết hạn.

---

### 2.2. Phân hệ 2 – Quản lý Sản phẩm & Danh mục

#### Bảng: `hkl_store_product` (Bảng trung tâm kho hàng)

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Khóa chính |
| `name` | `VARCHAR(255)` | Tên sản phẩm |
| `price` | `DECIMAL(15,2)` | Giá niêm yết gốc |
| `sale_price` | `DECIMAL(15,2)` | Giá đang khuyến mãi. FE tự động tính % giảm và hiển thị gạch chéo giá cũ |
| `image` | `VARCHAR(500)` | URL ảnh đại diện chính (thumbnail) |
| `images` | `LONGTEXT` | Mảng JSON chứa **tất cả ảnh** của sản phẩm cho gallery |
| `description` | `TEXT` | Mô tả chi tiết |
| `brand_id` | `INT` — **FK → `hkl_store_brand(id)`** | Liên kết thương hiệu. Quan hệ **N-1** (nhiều SP thuộc 1 thương hiệu) |
| `category_id` | `INT` — **FK → `hkl_store_categories(id)`** | Liên kết danh mục. Quan hệ **N-1** |
| `voucher_id` | `INT` — **FK → `hkl_store_vouchers(id)`** | Sản phẩm có thể gắn kèm voucher riêng. Khi checkout, hệ thống JOIN tính giá final_price |
| `specs` | `LONGTEXT` | Thông số kỹ thuật dạng **JSON Object** (RAM, CPU, Màn hình, Pin,...). Dùng cấu trúc mềm vì mỗi loại SP có thông số hoàn toàn khác nhau |
| `stock` | `INT` | Tồn kho hiện tại. Bị trừ khi đặt hàng, cộng lại khi hủy đơn |
| `views` | `INT` | Lượt xem sản phẩm |
| `is_flash_sale` | `TINYINT(4)` | Cờ đánh dấu sản phẩm Flash Sale tuần |
| `is_active` | `TINYINT(4)` | **Soft delete**: Ẩn sản phẩm mà không xóa khỏi DB, tránh mất dữ liệu đơn hàng cũ |
| `slug` | `VARCHAR(300)` | Đường dẫn SEO-friendly (vd: `iphone-16-pro-max`) để URL đẹp trên Google |
| `created_at` | `TIMESTAMP` | Thời gian tạo |

#### Bảng: `hkl_store_brand`

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `INT` — **PK** | Khóa chính thương hiệu |
| `name` | `VARCHAR(255)` | Tên thương hiệu (Apple, Samsung, ...) |
| `image` | `VARCHAR(255)` | Logo thương hiệu hiển thị ở bộ lọc |

#### Bảng: `hkl_store_categories`

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `INT` — **PK** | Khóa chính danh mục |
| `name` | `VARCHAR(255)` | Tên danh mục (Điện thoại, Laptop, Tablet, ...) |
| `image` | `VARCHAR(255)` | Ảnh icon danh mục |

**Sơ đồ liên kết:**
```
hkl_store_brand (1) ──────< hkl_store_product >──────── (1) hkl_store_categories
                              ↑ N-1 (nhiều SP, 1 nhãn hàng)    ↑ N-1 (nhiều SP, 1 danh mục)
```

---

### 2.3. Phân hệ 3 – Đơn hàng & Thanh toán (ORDER DOMAIN)

#### Bảng: `hkl_store_orders` (Phiếu mua hàng)

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Mã đơn hàng (VD: HKL-1025) |
| `user_id` | `INT` — **FK → `users(id)`** | Ai đặt đơn này |
| `total_price` | `DECIMAL(15,2)` | Tổng tiền **đã tính giảm giá** tại thời điểm đặt |
| `status` | `VARCHAR(20)` | Vòng đời đơn: `pending → confirmed → shipping → delivered / cancelled` |
| `shipping_address` | `TEXT` | Địa chỉ giao hàng — **Lưu dưới dạng chuỗi cứng (snapshot)**. Nếu user sau này đổi địa chỉ mặc định, đơn cũ vẫn hiển thị đúng địa điểm đã đặt |
| `note` | `TEXT` | Ghi chú thêm của khách |
| `delivery_photo` | `LONGTEXT` | Ảnh xác nhận giao hàng do shipper hoặc khách upload (Base64 / URL) |
| `delivered_at` | `TIMESTAMP` | Thời điểm xác nhận giao hàng thành công |
| `created_at` | `TIMESTAMP` | Thời điểm tạo đơn |

#### Bảng: `hkl_store_order_items` (Chi tiết hàng trong đơn – **Bảng trung gian N-N**)

**Giải thích bài toán thiết kế cốt lõi:**
> Một đơn hàng (`order`) có thể chứa NHIỀU sản phẩm. Một sản phẩm có thể xuất hiện trong NHIỀU đơn. Đây là quan hệ Nhiều-Nhiều (N-N), cần bảng trung gian để phá vỡ.

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Khóa chính |
| `order_id` | `INT` — **FK → `orders(id)`** | Thuộc đơn hàng nào |
| `product_id` | `INT` — **FK → `product(id)`** | Sản phẩm nào được mua |
| `quantity` | `INT` | Số lượng mua |
| `price` | `DECIMAL(15,2)` | **⭐ GIÁ TẠI THỜI ĐIỂM MUA** — Đây là điểm thiết kế quan trọng nhất. Giá này được "chụp ảnh" từ DB ngay lúc đặt. Dù Admin thay đổi giá sản phẩm sau đó, lịch sử kế toán vẫn chính xác 100% |

**Sơ đồ liên kết:**
```
hkl_store_orders (1) ───< hkl_store_order_items >─── (N) hkl_store_product
                    PK: order_id                  PK: product_id
```

#### Bảng: `hkl_store_payments` (Thông tin thanh toán)

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `INT` — **PK** | Khóa chính |
| `order_id` | `INT` — **FK → `orders(id)`** | Liên kết 1-1 với đơn hàng |
| `payment_method` | `VARCHAR(50)` | Phương thức: `cod` (tiền mặt), `bank_transfer` (chuyển khoản), ... |
| `status` | `VARCHAR(50)` | Trạng thái TT: `pending → proof_submitted → paid` |
| `amount` | `DECIMAL(15,2)` | Số tiền cần thanh toán |
| `payment_proof` | `TEXT` | Ảnh biên lai chuyển khoản (Base64 / URL) do user upload |
| `paid_at` | `DATETIME` | Thời điểm xác nhận đã thanh toán |
| `created_at` | `TIMESTAMP` | Thời điểm tạo bản ghi thanh toán |

---

### 2.4. Phân hệ 4 – Khuyến mãi, Tích điểm & Flash Sale (PROMOTIONS DOMAIN)

#### Bảng: `hkl_store_vouchers` (Kho mã giảm giá toàn hệ thống)

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Khóa chính |
| `code` | `VARCHAR(50)` — **UNIQUE** | Mã voucher duy nhất (vd: `GIAM10`, `HKL100K`) |
| `type` | `ENUM('percent','fixed','freeship')` | Kiểu giảm: **percent** = giảm %, **fixed** = giảm tiền mặt, **freeship** = miễn phí vận chuyển |
| `value` | `INT` | Giá trị giảm. Nếu type=percent thì là 10 (tức 10%). Nếu type=fixed thì là 100000 (100.000đ) |
| `min_order` | `INT` | Giá trị đơn hàng tối thiểu để áp dụng mã |
| `max_discount` | `INT` | **Trần giảm giá tối đa** (critical!). Ví dụ: giảm 50% nhưng tối đa chỉ 2tr đồng. Nếu không có trần, khách mua SP 100tr sẽ được giảm 50tr — cửa hàng thiệt hại |
| `max_uses` | `INT` | Tổng số lượt được dùng trên toàn hệ thống |
| `used_count` | `INT` | Số lượt đã sử dụng thực tế. Backend so sánh `used_count >= max_uses` trước khi cho áp dụng |
| `expires_at` | `DATE` | Ngày hết hạn |
| `is_active` | `TINYINT` | Bật/tắt mã không cần xóa |
| `created_at` | `TIMESTAMP` | Ngày tạo |

#### Bảng: `hkl_store_user_vouchers` (Ví Voucher cá nhân của mỗi User)

**Lý do tồn tại bảng này:** Bảng `vouchers` là kho chung. Bảng này là cơ chế "người dùng thu thập và sở hữu voucher riêng vào ví" (như Shopee Xu).

| Cột | Kiểu dữ liệu | Ý nghĩa &  Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Khóa chính |
| `user_id` | `INT` — **FK → `users(id)`** | Ai sở hữu voucher này |
| `voucher_id` | `INT` — **FK → `vouchers(id)`** | Voucher nào |
| `redeemed_at` | `TIMESTAMP` | Lúc thu thập/đổi điểm lấy mã |
| `is_used` | `TINYINT(4)` | `0` = Chưa dùng, `1` = Đã dùng. Ngay sau khi checkout áp mã, cờ này được set 1 để chặn dùng lại |

**Ràng buộc đặc biệt:** `UNIQUE KEY (user_id, voucher_id)` — Chặn tuyệt đối không cho 1 user thu thập 2 lần cùng 1 mã.

**Sơ đồ liên kết:**
```
hkl_store_users (1) ───< hkl_store_user_vouchers >─── (N) hkl_store_vouchers
```

#### Bảng: `hkl_store_reward_catalog` (Danh mục đổi Điểm → Voucher)

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `INT` — **PK** | Khóa chính |
| `code` | `VARCHAR(50)` — UNIQUE | Mã phần thưởng |
| `title` | `VARCHAR(100)` | Tên hiển thị (vd: "Giảm 100.000đ") |
| `description` | `VARCHAR(255)` | Mô tả điều kiện |
| `point_cost` | `INT` | Số điểm cần chi để đổi (vd: 500 điểm) |
| `voucher_id` | `INT` — **FK → `vouchers(id)` ON DELETE SET NULL** | Khi user đổi, hệ thống tự thêm mã `voucher_id` vào bảng `user_vouchers` của họ |
| `color` | `VARCHAR(30)` | Màu sắc card hiển thị UI |
| `icon` | `VARCHAR(10)` | Emoji icon |
| `expires_at` | `DATE` | Hạn sử dụng phần thưởng |
| `is_active` | `TINYINT` | Bật/tắt phần thưởng |

#### Bảng: `hkl_store_weekend_flash_sale` (Cấu hình sự kiện Flash Sale cuối tuần)

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `TINYINT` — **PK** (fixed = 1) | Chỉ có **1 dòng duy nhất** trong bảng (singleton config). Dùng `ON DUPLICATE KEY` để cập nhật |
| `enabled` | `TINYINT(1)` | Bật/tắt sự kiện Flash Sale |
| `ends_at` | `DATETIME` | Thời điểm kết thúc Flash Sale (đếm ngược trên FE) |
| `product_ids` | `JSON` | Mảng JSON chứa danh sách `id` sản phẩm được đưa vào Flash Sale |
| `updated_at` | `TIMESTAMP` | Cập nhật tự động mỗi khi Admin chỉnh sửa |

---

### 2.5. Phân hệ 5 – Đánh giá & Chat CSKH (SUPPORT DOMAIN)

#### Bảng: `hkl_store_reviews` (Đánh giá sản phẩm)

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `INT` — **PK** | Khóa chính |
| `product_id` | `INT` — **FK → `product(id)` ON DELETE CASCADE** | Review này cho SP nào. Nếu SP bị xóa → Review xóa theo |
| `user_id` | `INT` — **FK → `users(id)` ON DELETE CASCADE** | Ai viết review |
| `rating` | `TINYINT` | Số sao (1-5) |
| `comment` | `TEXT` | Nội dung đánh giá |
| `helpful_count` | `INT` | Số người bấm "Hữu ích". Dùng để xếp hạng review tốt lên đầu |
| `is_hidden` | `TINYINT(4)` | Cờ kiểm duyệt: `1` = Admin ẩn do vi phạm. Giúp giữ lại bằng chứng thay vì xóa luôn |
| `created_at` | `TIMESTAMP` | Ngày đánh giá |

#### Bảng: `hkl_store_review_replies` (Phản hồi lại đánh giá)

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|-------------|---------|
| `id` | `INT` — **PK** | Khóa chính |
| `review_id` | `INT` — **FK → `reviews(id)` ON DELETE CASCADE** | Reply cho review nào |
| `user_id` | `INT` — **FK → `users(id)` ON DELETE CASCADE** | Ai reply (Admin/Support/User khác) |
| `text` | `TEXT` | Nội dung phản hồi |
| `created_at` | `TIMESTAMP` | Ngày phản hồi |

#### Bảng: `hkl_store_chat_conversations` (Luồng Ticket Hỗ trợ)

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Mã Ticket hỗ trợ |
| `user_id` | `INT` — **FK → `users(id)`** | Khách hàng mở ticket |
| `status` | `ENUM('pending','active','closed')` | Vòng đời ticket: Chờ → Đang xử lý → Đã đóng |
| `assigned_support_id` | `INT` — **FK → `users(id)` ON DELETE SET NULL** | **Nhân viên CSKH đang phụ trách ticket này**. Khi một Support "nhận" ticket, ID của họ ghi vào đây. Ngăn chặn nhiều nhân viên cùng rep vào 1 ticket loạn xạ |
| `created_at` | `TIMESTAMP` | Thời điểm tạo ticket |
| `updated_at` | `TIMESTAMP` ON UPDATE CURRENT_TIMESTAMP | Tự cập nhật khi có tin nhắn mới → dùng để sort ticket theo "Tin nhắn mới nhất" |

> **Index được tạo trên:** `user_id`, `status`, `assigned_support_id` — tăng tốc độ truy vấn khi Filter ticket theo trạng thái hoặc nhân viên phụ trách.

#### Bảng: `hkl_store_chat_messages` (Từng tin nhắn trong cuộc hội thoại)

| Cột | Kiểu dữ liệu | Ý nghĩa & Lý do thiết kế |
|-----|-------------|--------------------------|
| `id` | `INT` — **PK** | Khóa chính |
| `conversation_id` | `INT` — **FK → `chat_conversations(id)` ON DELETE CASCADE** | Tin nhắn này thuộc luồng chat nào |
| `sender_id` | `INT` — **FK → `users(id)`** | ID người gửi |
| `sender_role` | `ENUM('user','support','admin')` | **Role của người gửi TẠI THỜI ĐIỂM GỬI**. Frontend đọc giá trị này để render bong bóng tin nhắn bên trái (user) hay bên phải (support/admin) |
| `text` | `TEXT` | Nội dung tin nhắn |
| `created_at` | `TIMESTAMP` | Thời điểm gửi |

---

### 2.6. Sơ đồ liên kết toàn bộ Database (tóm tắt FK)

```
users (PK: id)
    ├── orders.user_id             [đặt hàng]
    ├── reviews.user_id            [viết đánh giá]
    ├── review_replies.user_id     [phản hồi]
    ├── user_vouchers.user_id      [sở hữu voucher]
    ├── chat_conversations.user_id [mở ticket]
    ├── chat_conversations.assigned_support_id [phụ trách]
    └── chat_messages.sender_id   [gửi tin nhắn]

product (PK: id)
    ├── brand_id     → brand(id)
    ├── category_id  → categories(id)
    ├── voucher_id   → vouchers(id)
    ├── order_items.product_id
    └── reviews.product_id

orders (PK: id)
    ├── user_id → users(id)
    ├── order_items.order_id
    └── payments.order_id

vouchers (PK: id)
    ├── user_vouchers.voucher_id
    └── reward_catalog.voucher_id

reviews (PK: id)
    └── review_replies.review_id

chat_conversations (PK: id)
    └── chat_messages.conversation_id
```

---

## 3. PHẦN II – BACKEND: MÁY CHỦ VÀ API

### 3.1. Kiến trúc thư mục Backend

```
express-api/
└── src/
    ├── server.js          ← Entry Point: Khởi động, auto-migrate DB, listen port 3000
    ├── app.js             ← Cấu hình Express (CORS, middleware, mount routes)
    ├── sse.js             ← SSE Manager – real-time push đến browser
    ├── config/
    │   ├── db.js          ← Tạo Connection Pool MySQL (max 10 connections)
    │   └── passport.js    ← Cấu hình OAuth2 (Google + Facebook strategy)
    ├── middlewares/
    │   └── auth.middleware.js  ← JWT Verify + Role Guard (isAdmin, requireRole)
    ├── routes/            ← 14 file route (định nghĩa URL endpoints)
    │   ├── auth.route.js
    │   ├── product.route.js
    │   ├── order.route.js
    │   ├── voucher.route.js
    │   ├── chat.route.js
    │   ├── admin.route.js
    │   ├── sse.route.js   ← SSE endpoint
    │   └── ... (14 files)
    └── controllers/       ← 13 file controller (toàn bộ logic nghiệp vụ)
        ├── auth.controller.js
        ├── orderController.js
        ├── voucherController.js
        ├── chat.controller.js
        ├── admin.controller.js
        └── ... (13 files)
```

### 3.2. Danh sách tất cả API Endpoints

| Nhóm | Method | Endpoint | Chức năng | Auth yêu cầu |
|------|--------|----------|-----------|--------------|
| **Auth** | POST | `/api/auth/register` | Đăng ký tài khoản mới | Không |
| | POST | `/api/auth/login` | Đăng nhập, trả JWT | Không |
| | GET | `/api/auth/profile` | Lấy thông tin cá nhân | JWT |
| | POST | `/api/auth/forgot-password` | Gửi email reset MK | Không |
| | POST | `/api/auth/reset-password` | Đặt lại MK bằng token | Không |
| | GET | `/api/auth/google` | Khởi đầu Google OAuth | Không |
| | GET | `/api/auth/google/callback` | Callback Google OAuth | Không |
| | GET | `/api/auth/facebook` | Khởi đầu Facebook OAuth | Không |
| | GET | `/api/auth/facebook/callback` | Callback Facebook OAuth | Không |
| **Products** | GET | `/api/products` | Lấy tất cả sản phẩm (có thể filter) | Không |
| | GET | `/api/products/:id` | Chi tiết sản phẩm | Không |
| | GET | `/api/products/:id/stock` | Kiểm tra tồn kho thực tế | Không |
| **Orders** | POST | `/api/orders` | Tạo đơn hàng (checkout) | JWT |
| | GET | `/api/orders/user/:user_id` | Lịch sử đơn của user | JWT |
| | GET | `/api/orders/all` | Lấy tất cả đơn (Admin) | JWT + Admin |
| | GET | `/api/orders/:id` | Chi tiết đơn hàng | JWT |
| | PUT | `/api/orders/:id/status` | Admin cập nhật trạng thái | JWT + Admin |
| | PUT | `/api/orders/:id/cancel` | User hủy đơn | JWT |
| | PUT | `/api/orders/:id/payment-proof` | Upload ảnh chuyển khoản | JWT |
| | PUT | `/api/orders/:id/confirm-delivery` | Xác nhận nhận hàng | JWT |
| **Vouchers** | GET | `/api/vouchers` | Danh sách mã giảm giá | Không |
| | POST | `/api/vouchers/validate` | Kiểm tra & tính tiền giảm | Không |
| | GET | `/api/vouchers/rewards` | Danh mục đổi điểm | JWT |
| | POST | `/api/vouchers/redeem` | Đổi điểm lấy voucher | JWT |
| **Chat** | GET | `/api/chat/conversations/me` | Lấy cuộc chat của user | JWT |
| | POST | `/api/chat/conversations/me/request` | Mở ticket hỗ trợ mới | JWT |
| | GET | `/api/chat/conversations` | Danh sách ticket (Support) | JWT + Support/Admin |
| | GET | `/api/chat/conversations/:id/messages` | Lấy lịch sử tin nhắn | JWT |
| | POST | `/api/chat/conversations/:id/messages` | Gửi tin nhắn | JWT |
| | PUT | `/api/chat/conversations/:id/accept` | Support nhận ticket | JWT + Support/Admin |
| | PUT | `/api/chat/conversations/:id/close` | Đóng ticket | JWT |
| **Admin** | GET | `/api/admin/stats` | Tổng quan Dashboard | JWT + Admin |
| | GET/POST/PUT/DELETE | `/api/admin/products` | CRUD sản phẩm | JWT + Admin |
| | PUT | `/api/admin/users/:id/role` | Phân quyền user | JWT + Admin |
| | PUT | `/api/admin/users/:id/toggle` | Khóa/mở tài khoản | JWT + Admin |
| **Events** | GET | `/api/events` | SSE stream (real-time push) | JWT |
| **Flash Sale** | GET | `/api/flash-sale/weekend` | Lấy cấu hình Flash Sale | Không |

### 3.3. Cơ chế Bảo mật – JWT & Middleware

**Quy trình kiểm tra token tại mỗi request:**
```
Request có Header "Authorization: Bearer <token>"
         ↓
1. [auth.middleware.js] jwt.verify(token, SECRET_KEY) → Decode payload
2. Lấy userId từ payload → SELECT role, is_active FROM users WHERE id = ?
3. Nếu is_active = 0 → Trả 403 (ACCOUNT_LOCKED) ngay lập tức
4. Nếu token hết hạn / sai chữ ký → Trả 401
5. Gắn req.user = { id, role, name, email } → Gọi next()
         ↓
[isAdmin / requireRole] kiểm tra req.user.role
         ↓
Controller xử lý logic nghiệp vụ
```

**Tại sao lấy role từ DB thay vì từ token?**
> Nếu Admin vừa nâng user lên role "support", mà user vẫn còn token cũ (role=user) chưa hết hạn, hệ thống sẽ nhận sai quyền. Việc SELECT từ DB tại mỗi request đảm bảo quyền luôn phản ánh thực tế DB.

### 3.4. Phân tích chi tiết luồng Checkout (Phức tạp nhất)

```
POST /api/orders
Body: { user_id, shipping_address, items: [{id, qty}], payment_method }

B1: Kiểm tra đầu vào (user_id, address, items không trống)

B2: SELECT giá & tồn kho từ DB (KHÔNG tin giá do FE gửi lên)
    - JOIN với bảng vouchers (nếu SP có voucher gắn)
    - Tính final_price: giảm % hoặc giảm tiền mặt
    
B3: Kiểm tra tồn kho từng sản phẩm
    - stock < qty → Trả lỗi chi tiết ({ name, requested, available })
    
B4: INSERT INTO orders (user_id, total, shipping_address)
    → Lấy orderId = insertId

B5: INSERT INTO order_items (orderId, productId, qty, price) ← GHI GIÁ CHẾT
    ↓
B6: UPDATE product SET stock = GREATEST(0, stock - qty) ← Trừ tồn kho
    ↓
B7: (Cộng điểm): UPDATE users SET points = points + floor(total/10000)
    → Công thức: 1 điểm cho mỗi 10.000đ chi tiêu
    ↓
B8: INSERT INTO payments (orderId, payment_method, total)
    ↓
B9: DELETE FROM cart WHERE user_id ← Dọn giỏ hàng
    ↓
B10: Trả về { order_id, total, points_earned }
```

### 3.5. SSE – Hệ thống Thông báo Real-time

Thay vì dùng WebSocket (phức tạp, stateful), dự án chọn **Server-Sent Events (SSE)** — giao thức push một chiều từ Server → Client qua HTTP.

**`sse.js` hoạt động như thế nào:**
```
Mỗi user kết nối → registerClient(res, userId, role)
→ Lưu vào Map: { clientId → { res, userId, role } }

Khi sự kiện xảy ra (VD: Admin khóa user):
→ sendToUser(userId, 'user_locked', { message })
→ Lọc Map, tìm client có userId khớp
→ Gửi: "event: user_locked\ndata: {...}\n\n"

Heartbeat 20 giây/lần: ": heartbeat\n\n"
→ Giữ kết nối không bị timeout
→ FE phát hiện khi Server down (connection close)
```

**Danh sách sự kiện SSE được hỗ trợ:**

| Sự kiện | Trigger | Hành động trên FE |
|---------|---------|-------------------|
| `user_locked` | Admin khóa tài khoản | Logout ngay + hiện modal "Tài khoản bị khóa" |
| `user_unlocked` | Admin mở khóa | Toast thông báo |
| `product_updated` | Admin sửa sản phẩm | Patch state sản phẩm ngay, không cần F5 |
| `product_hidden` | Admin ẩn sản phẩm | Xóa khỏi danh sách hiển thị |
| `review_hidden` | Support ẩn review | Toast cảnh báo cho tác giả review |
| `heartbeat` | Mỗi 20 giây | Monitor kết nối server |

### 3.6. Hệ thống Gửi Email (Nodemailer)

Được dùng cho tính năng **Quên mật khẩu**. Luồng chi tiết:
1. User nhập email → `POST /api/auth/forgot-password`
2. BE tạo token ngẫu nhiên: `crypto.randomBytes(32).toString('hex')`
3. Lưu token + thời gian hết hạn (30 phút) vào DB
4. Gửi email HTML đẹp (có header gradient, nút CTA màu cam) qua Gmail SMTP
5. User bấm link trong email → `GET /reset-password?token=xxx` (FE)
6. FE gọi `POST /api/auth/reset-password` với token + mật khẩu mới
7. BE kiểm tra `reset_token_expires > NOW()`, hash mật khẩu mới, xóa token khỏi DB

**Bảo mật:** Dù email có tồn tại hay không, hệ thống luôn trả về cùng 1 thông báo (không tiết lộ "Email không tồn tại" tránh bị User Enumeration Attack).

---

## 4. PHẦN III – FRONTEND: GIAO DIỆN NGƯỜI DÙNG

### 4.1. Cấu trúc thư mục Frontend

```
hkl-store/src/
├── main.tsx            ← React root mount vào #root
├── App.tsx             ← Trung tâm: Context, Routing, SSE listener
├── types.ts            ← TypeScript interface: Product, User, Order, Cart, Review
├── index.css           ← CSS Variables (dark/light theme)
├── App.css             ← Global styles, animations, toast
├── components/
│   ├── api.tsx         ← Toàn bộ API calls (authApi, orderApi, chatApi, ...)
│   ├── Navbar.tsx      ← Thanh điều hướng chính + Search bar thông minh
│   ├── LoginModal.tsx  ← Login / Đăng ký modal (tab switching)
│   ├── ChatWidget.tsx  ← Widget chat nổi cho user
│   ├── FilterToolBar.tsx  ← Bộ lọc sản phẩm nâng cao
│   ├── CategoryMenu.tsx   ← Menu danh mục (hover dropdown)
│   ├── BrandFilter.tsx    ← Bộ lọc theo thương hiệu
│   ├── ProductEditModal.tsx  ← Modal Admin chỉnh sửa SP
│   ├── AdminRoute.tsx     ← HOC bảo vệ route Admin
│   └── SupportRoute.tsx   ← HOC bảo vệ route Support
├── pages/
│   ├── Home.tsx           ← Trang chủ: Banner, Flash Sale, Sản phẩm nổi bật
│   ├── CategoryPage.tsx   ← Trang danh mục + Filter + Sort
│   ├── ProductDetail.tsx  ← Chi tiết sản phẩm + Reviews
│   ├── Cart.tsx           ← Giỏ hàng
│   ├── Checkout.tsx       ← Trang xác nhận đơn + chọn địa chỉ
│   ├── Payment.tsx        ← Thanh toán: COD / Chuyển khoản + Upload ảnh
│   ├── UserProfile.tsx    ← Hồ sơ: Avatar, ĐC, ĐH, Đổi điểm
│   ├── AdminDashboard.tsx ← Dashboard quản trị (105KB - lớn nhất)
│   ├── OrderTracking.tsx  ← Theo dõi đơn hàng
│   ├── SupportChat.tsx    ← Giao diện Chat dành cho Support
│   ├── SupportReviews.tsx ← Quản lý đánh giá dành cho Support
│   ├── OAuthSuccess.tsx   ← Trang callback sau OAuth thành công
│   └── ResetPassword.tsx  ← Form đặt lại mật khẩu
└── hooks/
    └── useRealtimeEvents.ts  ← Custom hook lắng nghe SSE
```

### 4.2. Hệ thống State Management – React Context API

Toàn bộ trạng thái ứng dụng được quản lý qua một Context duy nhất `AppContext`:

```typescript
// App.tsx - AppContext cung cấp toàn bộ state cho mọi component
const ctx: ContextValue = {
  theme, toggleTheme,        // Dark/Light mode
  user, setUser,             // Thông tin đăng nhập
  cart, addToCart, removeFromCart, updateCartQty, clearCart,
  cartTotal, cartCount,      // Tính toán memo hóa
  favorites, toggleFavorite, isFavorite,
  orders, addOrder, updateOrderStatus, fetchOrders,
  products, setProducts, productsLoading, productsError,
  notify,                    // Hàm hiện Toast notification
  searchHistory, addSearchHistory,
  loginOpen, setLoginOpen,
  logout,
};
```

**Cơ chế persistence:** Tất cả state quan trọng được đồng bộ tự động với `localStorage` (giỏ hàng, đăng nhập, sản phẩm yêu thích, theme) qua các wrapper function `save(key, value)`.

### 4.3. Hệ thống Routing – 3 Layout theo Role

`App.tsx` phân biệt 3 layout hoàn toàn khác nhau dựa trên `user.role`:

```
if (isAdmin)
  → Admin Layout: AdminDashboard (không có Navbar, ChatWidget, Footer)
  
elif (isSupport)
  → Support Layout: SupportChat + SupportReviews (SupportRoute bảo vệ)
  
else
  → User Layout: Navbar + ChatWidget + 10 pages + Footer
```

**Route Guard:**
- `AdminRoute.tsx`: Kiểm tra `role === 'admin'`, nếu không redirect về `/`
- `SupportRoute.tsx`: Kiểm tra `role === 'support'`, nếu không redirect về `/`
- Admin bị redirect ra khỏi các trang user (`AdminRedirect`)

### 4.4. API Service – Cơ chế tự động failover NGROK → Localhost

File `components/api.tsx` là một lớp service tinh chỉnh cao cấp:

```typescript
// Khi app khởi động:
1. Ping NGROK_URL với timeout 3 giây
   → OK: dùng NGROK (cho phép truy cập từ bên ngoài)
   → Fail: tự động fallback sang localhost:3000

// Trong mọi request:
2. Tự động gắn Bearer JWT token từ localStorage
3. Nếu NGROK trả về 502/503/504 (gateway lỗi):
   → Retry ngay với localhost (không báo lỗi cho user)

// Kết quả trả về chuẩn hóa:
{ data: T | null, error: string | null, status: number }
```

**Lợi ích:** Sinh viên vừa demo qua ngrok (mạng ngoài) vừa có thể làm việc khi ngrok tắt — hoàn toàn tự động, không cần đổi code.

### 4.5. Phân tích từng trang/tính năng nổi bật

#### 4.5.1. Trang Home (`Home.tsx` – 74KB)
- **Banner quảng cáo:** Carousel tự động chuyển slide với animation mượt mà
- **Flash Sale Widget:** Đọc config từ `weekendFlashSale`, hiển thị đồng hồ đếm ngược
- **Sản phẩm nổi bật:** Lọc và sắp xếp từ danh sách `products` trong Context
- **Danh mục nhanh:** Grid icon danh mục điều hướng sang CategoryPage

#### 4.5.2. Trang Sản phẩm (`CategoryPage.tsx`)
- Kết hợp với `FilterToolBar.tsx` (35KB): Lọc theo giá, brand, danh mục, đánh giá
- Smart Search: Tìm kiếm tức thời (filter trên client state, không fetch lại)
- Sort sản phẩm theo: Giá tăng/giảm, Đánh giá, Bán chạy

#### 4.5.3. Trang Chi tiết Sản phẩm (`ProductDetail.tsx` – 80KB)
- Gallery nhiều ảnh từ trường `images` JSON của SP
- Specs Table: Hiển thị thông số kỹ thuật từ JSON `specs`
- **Tab Reviews:** Gọi `reviewApi.getByProduct()`, hiển thị rating + phân trang, cho phép viết review mới
- Real-time: Lắng nghe event `hkl:product_updated` để patch giá/ảnh ngay lập tức khi admin sửa
- Nút thêm giỏ hàng kiểm tra `stock > 0` trước khi cho phép

#### 4.5.4. Trang Thanh toán (`Payment.tsx` – 42KB)
- **Chuyển khoản:** Hiển thị QR Code ngân hàng + thông tin chuyển khoản
- **Upload ảnh biên lai:** User chụp ảnh → chuyển sang Base64 → gọi `uploadPaymentProof` → BE tự động confirm đơn
- **COD:** Chỉ cần xác nhận, đơn chuyển sang "confirmed" ngay

#### 4.5.5. Trang Hồ sơ (`UserProfile.tsx` – 88KB – File lớn nhất FE)
- **Tab Thông tin cá nhân:** Cập nhật tên, email, SĐT, ngày sinh realtime
- **Upload Avatar:** Chuyển ảnh sang Base64 → `userApi.updateProfile()`
- **Sổ địa chỉ:** Add/Edit/Delete nhiều địa chỉ → lưu JSON vào `users.addresses`
- **Lịch sử đơn hàng:** Xem trạng thái, chi tiết, hủy đơn, xác nhận nhận hàng
- **Đổi điểm thưởng:** Tab hiển thị `points` hiện có + Danh mục quà từ `reward_catalog`

#### 4.5.6. Admin Dashboard (`AdminDashboard.tsx` – 105KB – File lớn nhất hệ thống)
- **Thống kê tổng quan:** Doanh thu, đơn hàng, user, sản phẩm từ `/api/admin/stats`
- **Quản lý sản phẩm:** CRUD đầy đủ với `ProductEditModal` (upload đa ảnh, specs động)
- **Quản lý đơn hàng:** Cập nhật trạng thái vòng đời, xem chi tiết, xem ảnh minh chứng
- **Quản lý tài khoản:** Khóa/Mở tài khoản → trigger SSE push `user_locked` ngay lập tức
- **Quản lý Flash Sale:** Cấu hình sự kiện, chọn sản phẩm, đặt thời gian kết thúc

#### 4.5.7. Hệ thống Chat Widget (`ChatWidget.tsx` – 26KB)
- *Phía User:* Widget nổi góc màn hình. Click "Chat với nhân viên" → `requestMyConversation()` tạo ticket mới
- *Typing Indicator:* Polling 2 giây `/conversations/:id/typing` để hiển thị dấu "..." khi đối phương đang nhập
- *Phía Support (`SupportChat.tsx`):* Dashboard xem tất cả ticket, nhận ticket, chat với từng khách hàng

### 4.6. Custom Hook – SSE Real-time (`useRealtimeEvents.ts`)

```typescript
// Kết nối SSE khi user đăng nhập
useEffect(() => {
  const es = new EventSource(`${baseUrl}/events?userId=${userId}&role=${role}`);
  
  es.addEventListener('user_locked',      handler);
  es.addEventListener('product_updated',   handler);
  es.addEventListener('review_hidden',     handler);
  // ...
  
  return () => es.close(); // Cleanup khi logout/unmount
}, [userId, baseUrl]);
```

Mọi thay đổi từ Admin được đẩy xuống tất cả user đang online ngay lập tức — không cần reload trang.

---

## 5. LUỒNG HOẠT ĐỘNG TÍCH HỢP (END-TO-END)

### 5.1. Luồng đăng nhập OAuth Google
```
1. User click "Đăng nhập Google" (FE) → Redirect sang /api/auth/google
2. Passport xử lý → Google OAuth Consent Screen
3. Google Callback → /api/auth/google/callback
4. Passport lấy profile → Tìm hoặc tạo user trong DB (theo google_id)
5. BE tạo JWT token → Redirect: /oauth-success?token=xxx&role=yyy
6. FE (OAuthSuccess.tsx) lấy token từ URL → lưu localStorage → setUser → Redirect
```

### 5.2. Luồng Mua hàng hoàn chỉnh
```
[Home/Category] → Xem SP → [ProductDetail] Chọn màu/số lượng
         ↓ addToCart (Context)
[Cart] Xem giỏ, chỉnh số lượng         
         ↓ Checkout
[Checkout] Chọn địa chỉ (từ users.addresses) + chọn voucher (validate API)
         ↓ POST /api/orders
[BE: createOrder] Kiểm tra stock → Tạo order + order_items → Trừ stock → Cộng points → Tạo payment
         ↓
[Payment] Chọn COD hoặc Chuyển khoản → Upload ảnh biên lai → BE auto-confirm
         ↓
[UserProfile/OrderTracking] Theo dõi trạng thái đơn
         ↓ Admin xử lý
[AdminDashboard] Xác nhận → Gửi hàng → SSE push → FE update trạng thái ngay
```

### 5.3. Luồng Admin Khóa Tài khoản (Minh chứng Real-time)
```
AdminDashboard → Click "Khóa tài khoản" → PUT /api/admin/users/:id/toggle
BE: UPDATE users SET is_active = 0
BE: SSE sendToUser(userId, 'user_locked', { message })
              ↓ SSE stream
FE (user đang mở browser): nhận event 'user_locked'
→ doLogout() (clear localStorage)
→ Hiển thị modal "Tài khoản bị tạm khóa"
→ User bị đăng xuất NGAY LẬP TỨC dù đang mua hàng dở
```

---

## KẾT LUẬN

Hệ thống **HKL Store** thể hiện độ phức tạp của một E-commerce Platform thực tế:

1. **Bảo mật nhiều tầng:** bcrypt → JWT → DB role check → SSE kick ngay khi bị ban
2. **Tính toàn vẹn tài chính:** Giá lưu tại `order_items`, tồn kho cộng/trừ chính xác khi hủy/đặt
3. **Kiến trúc DB chuẩn hóa cao:** FK constraints chặt chẽ, Index tối ưu, ENUM + UNIQUE constraints bảo vệ dữ liệu
4. **Real-time không cần WebSocket:** SSE đơn giản, hiệu quả, phù hợp quy mô dự án
5. **UX chuyên nghiệp:** Role-based routing, failover API, typing indicator, soft-delete
