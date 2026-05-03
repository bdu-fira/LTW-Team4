const mysql = require("mysql2");
const fs = require("fs");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "hkl_store",
});

db.query("SELECT * FROM brand;", (err, brands) => {
  if (err) return console.error(err);
  db.query("SELECT * FROM categories;", (err, cats) => {
     if (err) return console.error(err);
     fs.writeFileSync("output_schema_dump.json", JSON.stringify({ brands, cats }, null, 2));
     console.log("Done");
     db.end();
  });
});
