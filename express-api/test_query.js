const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "hkl_store",
});

const sql = `
  SELECT o.*,
    COUNT(oi.id) as items_count,
    MAX(pr.name) as first_item_name,
    MAX(pr.image) as first_item_image,
    p.method as payment_method, p.status as payment_status
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id
  LEFT JOIN product pr ON oi.product_id = pr.id
  LEFT JOIN payments p ON p.order_id = o.id
  WHERE o.user_id = 6
  GROUP BY o.id, p.method, p.status
`;

db.query(sql, (err, rows) => {
  if (err) console.error("LỖI:", err.message);
  else console.log("OK:", rows);
  db.end();
});
