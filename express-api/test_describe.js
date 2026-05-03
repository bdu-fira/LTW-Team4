const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "hkl_store",
});

db.query("DESCRIBE payments;", (err, rows) => {
  if (err) console.error("LỖI payments:", err.message);
  else console.log("PAYMENTS:", JSON.stringify(rows.map(r => r.Field)));
  db.end();
});
