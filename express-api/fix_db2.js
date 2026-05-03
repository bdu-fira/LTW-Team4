gsk_gq43C188sANwFvewP2j2WGdyb3FY39677yeDWsEMAF2gRTQlmnxOconst mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "hkl_store",
});

db.query("ALTER TABLE orders ADD COLUMN note TEXT DEFAULT NULL AFTER shipping_address", (err) => {
  if (err && !err.message.includes("Duplicate column name")) {
    console.error("Lỗi:", err.message);
  } else {
    console.log("Đã thêm cột note thành công!");
  }
  db.end();
});
