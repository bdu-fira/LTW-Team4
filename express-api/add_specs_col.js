const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "hkl_store",
});

db.query("ALTER TABLE product ADD COLUMN specs JSON DEFAULT NULL", (err) => {
  if (err && !err.message.includes("Duplicate column name")) {
    console.error("Lỗi:", err.message);
  } else {
    console.log("Đã thêm cột specs thành công!");
  }
  db.end();
});
