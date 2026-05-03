const db = require("./src/config/db");

const sql = `
  ALTER TABLE accessories 
  ADD COLUMN IF NOT EXISTS brand_id INT NULL, 
  ADD COLUMN IF NOT EXISTS category_id INT NULL, 
  ADD COLUMN IF NOT EXISTS specs JSON NULL, 
  ADD COLUMN IF NOT EXISTS description TEXT NULL, 
  ADD COLUMN IF NOT EXISTS is_active TINYINT(1) DEFAULT 1;
`;

const fkSqls = [
  "ALTER TABLE accessories ADD CONSTRAINT fk_acc_brand FOREIGN KEY (brand_id) REFERENCES brand(id) ON DELETE SET NULL",
  "ALTER TABLE accessories ADD CONSTRAINT fk_acc_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL"
];

db.query(sql, (err) => {
  if (err) console.error("Error adding columns:", err.message);
  else console.log("Columns added successfully");

  fkSqls.forEach(fk => {
    db.query(fk, (err) => {
      if (err) console.error("Error adding FK:", err.message);
      else console.log("FK added successfully");
    });
  });
  
  setTimeout(() => process.exit(), 2000);
});
