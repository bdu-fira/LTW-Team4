# BÁO CÁO TIỂU LUẬN: KIẾN TRÚC HỆ THỐNG VÀ XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ HKL STORE

---

## MỤC LỤC
1. [Giới thiệu tổng quan](#1-giới-thiệu-tổng-quan)
2. [Cơ sở lý thuyết và Công nghệ sử dụng](#2-cơ-sở-lý-thuyết-và-công-nghệ-sử-dụng)
3. [Thiết kế Cơ sở dữ liệu (Database Design)](#3-thiết-kế-cơ-sở-dữ-liệu-database-design)
4. [Thiết kế API Backend (RESTful)](#4-thiết-kế-api-backend-restful)
5. [Kiến trúc Frontend và Trải nghiệm người dùng (UX/UI)](#5-kiến-trúc-frontend-và-trải-nghiệm-người-dùng-uxui)
6. [Phân tích chi tiết các luồng nghiệp vụ cốt lõi](#6-phân-tích-chi-tiết-các-luồng-nghiệp-vụ-cốt-lõi)
7. [Kết luận và Hướng phát triển](#7-kết-luận-và-hướng-phát-triển)

---

## 1. Giới thiệu tổng quan

**HKL Store** là một hệ thống thương mại điện tử chuyên cung cấp các thiết bị và phụ kiện công nghệ. Khác với các website bán hàng truyền thống, HKL Store tập trung mạnh vào việc **tự động hóa quy trình quản lý (Automation)**, đặc biệt là khâu vận hành đơn hàng, thanh toán điện tử (QR Code) và dịch vụ hậu mãi (Bảo hành điện tử).

### Mục tiêu dự án
*   Xây dựng một hệ thống hoàn chỉnh từ Front-end đến Back-end.
*   Cung cấp trải nghiệm mua sắm mượt mà, realtime tracking (theo dõi đơn hàng thời gian thực).
*   Số hóa hoàn toàn quy trình kích hoạt và yêu cầu bảo hành.
*   Tối ưu hóa quản lý tồn kho và quy trình đối soát thanh toán.

---

## 2. Cơ sở lý thuyết và Công nghệ sử dụng

Hệ thống được thiết kế theo mô hình **Client - Server (Frontend phân tách Backend)**, giao tiếp thông qua chuẩn RESTful API.

### 2.1. Frontend (Client-side)
*   **Ngôn ngữ/Framework:** ReactJS 18, TypeScript. Sử dụng Vite để build hệ thống nhằm tăng tốc độ khởi tạo.
*   **Quản lý State & Routing:** Sử dụng `react-router-dom` cho SPA (Single Page Application). Quản lý state cục bộ bằng React Hooks (`useState`, `useEffect`, `useContext`).
*   **UI/UX:** Thiết kế độc bản với Vanilla CSS (`index.css`), áp dụng các triết lý thiết kế hiện đại (Glassmorphism, mượt mà với CSS Transitions). Sử dụng thư viện icon `lucide-react`.

### 2.2. Backend (Server-side API)
*   **Ngôn ngữ/Framework:** Node.js kết hợp với Express.js.
*   **Kiến trúc:** Triển khai theo mô hình MVC (Model - View - Controller), nhưng bỏ qua phần View do Server chỉ đóng vai trò cung cấp API (API-First).
*   **Bảo mật:** Sử dụng JSON Web Token (JWT) cho tính năng xác thực người dùng (Authentication) và phân quyền (Authorization) giữa Khách hàng (User) và Quản trị viên (Admin).

### 2.3. Cơ sở dữ liệu (Database)
*   **Hệ quản trị CSDL:** MySQL (Relational Database Management System - RDBMS).
*   Lý do chọn MySQL: Đảm bảo tính toàn vẹn dữ liệu (ACID) cho các giao dịch liên quan đến tiền bạc và tồn kho.

---

## 3. Thiết kế Cơ sở dữ liệu (Database Design)

Hệ thống CSDL bao gồm nhiều thực thể (Entity) có mối quan hệ chặt chẽ (Relationships). Dưới đây là các bảng (Tables) quan trọng nhất:

### 3.1. Nhóm Quản lý Người dùng (Users)
*   **`users`**: `id` (PK), `name`, `email`, `password` (Hashed), `role` (enum: 'user', 'admin'), `points` (Điểm tích lũy).

### 3.2. Nhóm Quản lý Sản phẩm (Catalog)
*   **`product`**: `id` (PK), `name`, `price`, `sale_price`, `stock` (Số lượng tồn kho thực tế), `image`, `description`, `brand_id` (FK), `category_id` (FK).
*   **`brand`** & **`category`**: Danh mục và hãng sản xuất.

### 3.3. Nhóm Quản lý Đơn hàng & Thanh toán (Order & Payment)
*   **`orders`**: `id` (PK), `user_id` (FK), `total_price`, `status` (pending, confirmed, processing, shipping, delivered, cancelled), `shipping_address`, `created_at`.
*   **`order_items`**: `id` (PK), `order_id` (FK), `product_id` (FK), `quantity`, `price`. *(Lưu lại giá tiền ngay tại thời điểm mua, tránh trường hợp admin đổi giá sau này làm sai lệch doanh thu)*.
*   **`payments`**: `id` (PK), `order_id` (FK), `payment_method` (cod, transfer, qr), `payment_proof` (Lưu đường dẫn ảnh minh chứng), `status` (pending, paid), `paid_at`.

### 3.4. Nhóm Hậu mãi & Bảo hành (Warranty)
*   **`warranties`**: `id` (PK), `order_id` (FK), `product_id` (FK), `serial_number`, `purchase_date`, `warranty_end_date`, `status` (active, claimed, expired).
*   **`warranty_requests`**: `id` (PK), `warranty_id` (FK), `issue_description`, `photos` (JSON array lưu các ảnh lỗi), `status` (pending, approved, rejected), `admin_note`.

---

## 4. Thiết kế API Backend (RESTful)

Backend phân chia các Endpoints logic và rõ ràng, bảo vệ bằng Middleware `verifyToken`.

*   **Auth APIs:**
    *   `POST /api/auth/login`: Xác thực và cấp phát JWT.
*   **Order APIs:**
    *   `POST /api/orders`: Xử lý checkout. Kiểm tra số lượng tồn kho (`stock`), tính tổng tiền, trừ tồn kho và tạo bảng `orders`, `order_items`, `payments`.
    *   `PUT /api/orders/:id/payment-proof`: Upload ảnh chuyển khoản (Chứa logic tự động cập nhật đơn hàng).
    *   `GET /api/orders/tracking/:id`: Lấy trạng thái đơn hàng thời gian thực.
*   **Warranty APIs:**
    *   `POST /api/warranty/register`: Kích hoạt bảo hành dựa trên mã đơn.
    *   `POST /api/warranty/:id/request`: Gửi yêu cầu sửa chữa cùng minh chứng lỗi.
    *   `GET /api/warranty/admin/requests`: Lấy danh sách yêu cầu cần duyệt cho Admin.

---

## 5. Kiến trúc Frontend và Trải nghiệm người dùng (UX/UI)

Frontend của HKL Store được tối ưu để hoạt động nhanh, ít render lại (re-render) nhờ sử dụng Hook `useMemo` và `useCallback`.

### Cấu trúc Component cốt lõi:
1. **`App.tsx`**: Entry point, bọc toàn bộ App trong `BrowserRouter`. Quản lý state toàn cục (Cart, User Auth) qua React Context API (`AppContext`).
2. **`OrderTracking.tsx`**: Trang theo dõi đơn hàng với thanh tiến trình trực quan. Biến đổi trạng thái đơn (Ví dụ: `processing` -> "Đang đóng gói hàng") thành các mốc % (0%, 20%, 75%, 100%).
3. **`WarrantyPage.tsx`**: Tích hợp quy trình gồm 2 bước (Kích hoạt bảo hành và Gửi yêu cầu sửa chữa). Hỗ trợ upload nhiều ảnh cùng lúc, preview ảnh ngay trên trình duyệt nhờ FileReader Base64.
4. **`AdminDashboard.tsx`**: Bảng điều khiển dành cho Ban Quản trị. Phân tách thành nhiều Tab (Tổng quan, Đơn hàng, Phụ kiện, Bảo hành...). Các bảng dữ liệu (Data Table) được style đồng nhất với các hiệu ứng nổi (box-shadow) và góc bo tròn hiện đại.

---

## 6. Phân tích chi tiết các luồng nghiệp vụ cốt lõi

### 6.1. Luồng Checkout (Thanh toán giỏ hàng) và Kiểm soát Tồn Kho
Đây là quy trình nhạy cảm nhất nhằm tránh lỗi "Overselling" (Bán vượt số lượng kho).
*   **Bước 1:** Khi user bấm Đặt Hàng, Backend truy vấn bảng `product` để check cột `stock` hiện tại.
*   **Bước 2:** Nếu có bất kỳ sản phẩm nào có `stock < requested_qty`, Transaction bị huỷ, trả về mảng `stock_errors` cho Frontend thông báo.
*   **Bước 3:** Nếu hợp lệ, hệ thống tạo Đơn hàng, đồng thời dùng lệnh `UPDATE product SET stock = stock - qty` để trừ kho ngay lập tức.
*   *(Trường hợp ngoại lệ)*: Nếu Đơn hàng bị Hủy (Cancelled), hệ thống sẽ kích hoạt lệnh `UPDATE product SET stock = stock + qty` để hoàn trả kho.

### 6.2. Luồng Tự Động Xác Nhận Thanh Toán Chuyển Khoản (Auto-Confirm Payment)

Đặc biệt tối ưu quy trình đối soát kế toán:
```mermaid
graph TD
    A[Khách hàng quét mã QR thanh toán] --> B(Tải ảnh giao dịch lên trang Theo Dõi)
    B --> C{Backend nhận ảnh (API PUT payment-proof)}
    C --> D[Cập nhật bảng payments: status='paid', paid_at=NOW]
    D --> E{Kiểm tra trạng thái đơn: pending?}
    E -- Có --> F[Tự động UPDATE orders SET status='processing']
    F --> G[Ghi lịch sử Order: Đã tự động duyệt]
    E -- Không --> H[Chỉ lưu ảnh, giữ nguyên trạng thái]
    G --> I((Frontend Tracking nhảy sang Đang chuẩn bị hàng))
```
**Lợi ích của thuật toán này:** Giảm thiểu 100% thời gian chờ đợi Admin duyệt đơn, giúp kho hàng có thể đóng gói hàng hóa ngay lập tức.

### 6.3. Luồng Quản Trị Bảo Hành Điện Tử (E-Warranty System)
*   **Khách Hàng:** Không cần giấy tờ vật lý. Chỉ cần chọn mã đơn hàng đã mua trên hệ thống, chọn Sản phẩm (hệ thống tự động lọc các sản phẩm có trong đơn). Điền Serial (nếu có).
*   **Claim (Yêu cầu Sửa chữa):** Khi máy móc hỏng, khách hàng chọn bảo hành đã kích hoạt -> Mô tả lỗi + Tải trực tiếp ảnh máy vỡ/hỏng lên.
*   **Admin:** Nhận được Noti (chấm đỏ ở Tab Yêu Cầu). Mở Modal xem chi tiết, có thể duyệt ngay lập tức (Status = `approved`) hoặc từ chối kèm Ghi chú (Ví dụ: "Lỗi do người dùng làm rơi, không bảo hành").

---

## 7. Kết luận và Hướng phát triển

### 7.1. Kết luận
Dự án HKL Store đã giải quyết thành công bài toán vận hành của một Website Thương mại điện tử thực tế. Không chỉ dừng lại ở chức năng Thêm vào Giỏ / Đặt Hàng đơn thuần, dự án đã triển khai được những tính năng cao cấp như:
*   Tự động hóa luồng đối soát thanh toán điện tử.
*   Số hóa quy trình bảo hành sản phẩm 100%.
*   Đảm bảo tính toàn vẹn tồn kho trong Database.

### 7.2. Hướng phát triển tương lai
*   **Tích hợp Payment Gateway (VNPAY/MoMo):** Để tiền tự động vào tài khoản thông qua IPN/Webhook thay vì dựa vào ảnh chụp minh chứng.
*   **Gửi Email/SMS:** Bổ sung tính năng tự động gửi hóa đơn và thông báo hành trình đơn qua Email/Zalo ZNS cho khách hàng.
*   **Phân tích Data (Analytics):** Thêm các Chart đồ thị thống kê doanh thu và tỷ lệ bảo hành để ban quản trị tối ưu hóa nguồn hàng.
