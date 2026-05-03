const express = require("express");
const cors = require("cors");
const passport = require("passport");
require("dotenv").config();
require("./config/db");
require("./config/passport"); // Google & Facebook strategies

const app = express();

// ═══ Middleware ═══
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "ngrok-skip-browser-warning"],
}));

// Xử lý preflight OPTIONS (bắt buộc khi dùng ngrok)
app.options("/{*path}", cors());

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(passport.initialize());

// Bypass ngrok browser warning
app.use((req, res, next) => {
  res.setHeader("ngrok-skip-browser-warning", "true");
  next();
});

// ═══ Routes ═══
app.use("/api/auth",     require("./routes/auth.route"));
app.use("/api/users",    require("./routes/user.route"));
app.use("/api/home",     require("./routes/home.route"));
app.use("/api/products", require("./routes/product.route"));
app.use("/api/category", require("./routes/category.route"));
app.use("/api/cart",     require("./routes/cart.route"));
app.use("/api/orders",   require("./routes/order.route"));
app.use("/api/admin",    require("./routes/admin.route"));
app.use("/api/reviews",  require("./routes/review.route"));
app.use("/api/chat",     require("./routes/chat.route"));
app.use("/api/support",  require("./routes/support.route"));
app.use("/api/vouchers", require("./routes/voucher.route"));
app.use("/api/events",   require("./routes/sse.route"));   // ✅ SSE real-time events
app.use("/api/flash-sale", require("./routes/weekendFlashSale.route"));
app.use("/api/chatbot",   require("./routes/chatbot.route"));
app.use("/api/warranty",  require("./routes/warranty.route"));
app.use("/api/accessories", require("./routes/accessory.route"));

// ═══ Khởi tạo DB tables rồi mới listen ═══
const db = require("./config/db");
const initTables = [
  // reviews
  `CREATE TABLE IF NOT EXISTS reviews (
    id            INT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    product_id    INT       NOT NULL,
    user_id       INT       NOT NULL,
    rating        TINYINT   NOT NULL DEFAULT 5,
    comment       TEXT,
    helpful_count INT       NOT NULL DEFAULT 0,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)    REFERENCES users(id)   ON DELETE CASCADE
  )`,
  // vouchers
  `CREATE TABLE IF NOT EXISTS vouchers (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    code          VARCHAR(50) UNIQUE NOT NULL,
    type          ENUM('percent','fixed','freeship') DEFAULT 'percent',
    value         INT DEFAULT 0,
    min_order     INT DEFAULT 0,
    max_discount  INT DEFAULT 0,
    max_uses      INT DEFAULT 100,
    used_count    INT DEFAULT 0,
    expires_at    DATE NULL,
    is_active     TINYINT DEFAULT 1,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  // reward_catalog
  `CREATE TABLE IF NOT EXISTS reward_catalog (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    code          VARCHAR(50) UNIQUE NOT NULL,
    title         VARCHAR(100) NOT NULL,
    description   VARCHAR(255),
    expires_at    DATE NULL,
    point_cost    INT DEFAULT 0,
    color         VARCHAR(30) DEFAULT '#d70018',
    icon          VARCHAR(10) DEFAULT '🎁',
    is_active     TINYINT DEFAULT 1,
    voucher_id    INT NULL,
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE SET NULL
  )`,
  // user_vouchers
  `CREATE TABLE IF NOT EXISTS user_vouchers (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    voucher_id    INT NOT NULL,
    redeemed_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_used       TINYINT DEFAULT 0,
    UNIQUE KEY uq_user_voucher (user_id, voucher_id),
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE
  )`,

  // review_replies (support/admin replies)
  `CREATE TABLE IF NOT EXISTS review_replies (
    id         INT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    review_id  INT       NOT NULL,
    user_id    INT       NOT NULL,
    text       TEXT      NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)  REFERENCES users(id)   ON DELETE CASCADE
  )`,

  // chat_conversations
  `CREATE TABLE IF NOT EXISTS chat_conversations (
    id                  INT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id             INT       NOT NULL,
    status              ENUM('pending','active','closed') NOT NULL DEFAULT 'pending',
    assigned_support_id INT       NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_chat_user (user_id),
    INDEX idx_chat_status (status),
    INDEX idx_chat_assigned (assigned_support_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_support_id) REFERENCES users(id) ON DELETE SET NULL
  )`,

  // chat_messages
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id              INT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT       NOT NULL,
    sender_id       INT       NOT NULL,
    sender_role     ENUM('user','support','admin') NOT NULL DEFAULT 'user',
    text            TEXT      NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_chat_msg_conv (conversation_id),
    FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
  )`,

  // warranty
  `CREATE TABLE IF NOT EXISTS warranties (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    user_id           INT NOT NULL,
    product_id        INT NOT NULL,
    order_id          INT NULL,
    serial_number     VARCHAR(100) NULL,
    purchase_date     DATE NOT NULL,
    warranty_end_date DATE NOT NULL,
    warranty_months   INT NOT NULL DEFAULT 12,
    status            ENUM('active','claimed','expired') NOT NULL DEFAULT 'active',
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id)   ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id)   REFERENCES orders(id)  ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS warranty_requests (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    warranty_id         INT NOT NULL,
    user_id             INT NOT NULL,
    issue_description   TEXT NOT NULL,
    photos              JSON NULL,
    status              ENUM('pending','processing','resolved','rejected') NOT NULL DEFAULT 'pending',
    admin_note          TEXT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (warranty_id) REFERENCES warranties(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE
  )`,
  // weekend_flash_sale (config: enabled/ends_at/product_ids)
  `CREATE TABLE IF NOT EXISTS weekend_flash_sale (
    id TINYINT NOT NULL PRIMARY KEY DEFAULT 1,
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    ends_at DATETIME NULL,
    product_ids JSON NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  // accessories
  `CREATE TABLE IF NOT EXISTS accessories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price INT NOT NULL DEFAULT 0,
    image LONGTEXT NULL,
    brand_id INT NULL,
    category_id INT NULL,
    product_id INT NULL,
    specs JSON NULL,
    description TEXT NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE SET NULL,
    FOREIGN KEY (brand_id) REFERENCES brand(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
  )`
];

let done = 0;
initTables.forEach(sql => {
  db.query(sql, err => {
    if (err && !err.message.includes('already exists'))
      console.error("❌ Init table:", err.message);
    if (++done === initTables.length) {
      console.log("✅ Tất cả bảng đã sẵn sàng");

      // Seed config row (id=1) nếu chưa có
      db.query(
        "INSERT INTO weekend_flash_sale (id, enabled, ends_at, product_ids) VALUES (1, 1, NULL, JSON_ARRAY()) ON DUPLICATE KEY UPDATE id=id",
        (seedErr) => {
          if (seedErr) console.warn("⚠ Seed weekend_flash_sale:", seedErr.message);
        }
      );

      app.listen(3000, () =>
        console.log("✅ Server chạy tại port 3000. Nếu dùng ngrok: ngrok http 3000")
      );
    }
  });
});

// ═══ Ensure users.role supports 'support' ═══
// Một số schema cũ dùng ENUM('admin','user') nên không set được role support.
// Chạy idempotent khi server start (không tạo bảng users ở đây).
db.query(
  "ALTER TABLE users MODIFY COLUMN role ENUM('admin','user','support') DEFAULT 'user'",
  (err) => {
    if (err) {
      // Nếu bảng users chưa tồn tại hoặc user không có quyền alter → bỏ qua, nhưng log rõ
      console.warn("⚠ Không thể cập nhật users.role để hỗ trợ 'support':", err.message);
    }
  }
);

// ═══ Ensure accessories table has new columns ═══
// ═══ Ensure accessories table has new columns ═══
const migrateAccessories = async () => {
  const runQuery = (sql) => new Promise((resolve) => {
    db.query(sql, (err) => {
      if (err && !err.message.includes('Duplicate column') && !err.message.includes('Duplicate key') && !err.message.includes('already exists')) {
        console.warn("⚠ Migration check:", err.message);
      }
      resolve();
    });
  });

  // Thêm từng cột một cách tuần tự
  await runQuery("ALTER TABLE accessories ADD brand_id INT NULL");
  await runQuery("ALTER TABLE accessories ADD category_id INT NULL");
  await runQuery("ALTER TABLE accessories ADD specs JSON NULL");
  await runQuery("ALTER TABLE accessories ADD description TEXT NULL");
  await runQuery("ALTER TABLE accessories ADD is_active TINYINT(1) DEFAULT 1");
  
  // Sau đó mới thêm FK
  await runQuery("ALTER TABLE accessories ADD CONSTRAINT fk_acc_brand FOREIGN KEY (brand_id) REFERENCES brand(id) ON DELETE SET NULL");
  await runQuery("ALTER TABLE accessories ADD CONSTRAINT fk_acc_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL");
  
  console.log("✅ Migration Phụ kiện hoàn tất");
};
migrateAccessories();

// ═══ Ensure chat_conversations.status supports pending/active/closed ═══
db.query(
  "ALTER TABLE chat_conversations MODIFY COLUMN status ENUM('pending','active','closed') NOT NULL DEFAULT 'pending'",
  (err) => {
    if (err) console.warn("⚠ Không thể cập nhật chat_conversations.status:", err.message);
    else console.log("✅ chat_conversations.status đã hỗ trợ: pending/active/closed");
  }
);

