/**
 * Migration: thêm cột video_url (JSON array) vào bảng product
 * Chạy: node add_video_url_col.js
 */
const db = require('./src/config/db');

db.query("SHOW COLUMNS FROM product LIKE 'video_url'", (err, rows) => {
  if (err) { console.error('Lỗi kiểm tra cột:', err.message); process.exit(1); }
  if (rows.length > 0) {
    console.log('✅ Cột video_url đã tồn tại, không cần thêm.');
    process.exit(0);
  }

  db.query("ALTER TABLE product ADD COLUMN video_url TEXT DEFAULT NULL AFTER images", (err2) => {
    if (err2) { console.error('Lỗi thêm cột:', err2.message); process.exit(1); }
    console.log('✅ Đã thêm cột video_url vào bảng product.');
    process.exit(0);
  });
});
