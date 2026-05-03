## Weekend Flash Sale (Backend/API cần có)

Frontend đã được cập nhật để:

- Trang Home lấy Flash Sale cuối tuần từ API: `GET /api/flash-sale/weekend`
- Trang Admin quản lý cấu hình: 
  - `GET /api/admin/flash-sale/weekend`
  - `PUT /api/admin/flash-sale/weekend`

### 1) Response/Request format

```json
{
  "enabled": true,
  "ends_at": "2026-04-19T16:59:59.999Z",
  "product_ids": [12, 55, 31, 9, 88]
}
```

Notes:
- `ends_at` có thể `null` / bỏ trống → frontend tự tính “Chủ nhật 23:59:59”
- `product_ids` là danh sách id sản phẩm theo thứ tự hiển thị

### 2) Gợi ý schema MySQL

Bạn có thể lưu dạng 1 row cấu hình:

```sql
CREATE TABLE IF NOT EXISTS weekend_flash_sale (
  id TINYINT PRIMARY KEY DEFAULT 1,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  ends_at DATETIME NULL,
  product_ids JSON NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (id = 1)
);
```

Seed:

```sql
INSERT INTO weekend_flash_sale (id, enabled, ends_at, product_ids)
VALUES (1, 1, NULL, JSON_ARRAY())
ON DUPLICATE KEY UPDATE id = id;
```

### 3) Quyền truy cập

- Public `GET /api/flash-sale/weekend`: không cần auth
- Admin `GET/PUT /api/admin/flash-sale/weekend`: cần JWT + role `admin`

