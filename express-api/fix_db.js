const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "", // Xampp default
  database: "hkl_store",
});

db.query("ALTER TABLE orders ADD COLUMN shipping_address TEXT DEFAULT NULL AFTER status", (err) => {
  if (err && !err.message.includes("Duplicate column name")) {
    console.error("Lỗi:", err.message);
  } else {
    console.log("Đã thêm cột shipping_address thành công!");
  }
  db.end();
});
