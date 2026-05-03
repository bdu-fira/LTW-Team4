const mysql = require("mysql2");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "hkl_store",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test kết nối khi khởi động
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.message);
    return;
  }
  console.log("✅ MySQL connected (pool)");
  connection.release();
});

module.exports = pool;