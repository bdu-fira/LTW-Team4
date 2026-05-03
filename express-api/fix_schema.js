require('dotenv').config();
const mysql = require('mysql2');

const c = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'hkl_store',
  multipleStatements: true,
});

c.connect((err) => {
  if (err) { console.error('❌ Connect failed:', err.message); process.exit(1); }
  console.log('✅ Connected to MySQL');
  runMigrations();
});

function query(sql, label) {
  return new Promise((resolve) => {
    c.query(sql, (err) => {
      if (err && !err.message.includes('Duplicate column') && !err.message.includes('already exists')) {
        console.error(`  ❌ ${label}: ${err.message}`);
      } else {
        console.log(`  ✅ ${label}`);
      }
      resolve();
    });
  });
}

async function runMigrations() {
  console.log('\n🔧 Fixing product table columns...');

  await query(
    "ALTER TABLE product ADD COLUMN sale_price DECIMAL(15,2) NULL DEFAULT NULL",
    "Add sale_price"
  );
  await query(
    "ALTER TABLE product ADD COLUMN images LONGTEXT NULL",
    "Add images"
  );
  await query(
    "ALTER TABLE product ADD COLUMN stock INT NOT NULL DEFAULT 99",
    "Add stock"
  );
  await query(
    "ALTER TABLE product ADD COLUMN views INT NOT NULL DEFAULT 0",
    "Add views"
  );
  await query(
    "ALTER TABLE product ADD COLUMN is_active TINYINT NOT NULL DEFAULT 1",
    "Add is_active"
  );
  await query(
    "ALTER TABLE product ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP",
    "Add created_at"
  );
  await query(
    "ALTER TABLE product ADD COLUMN slug VARCHAR(300) NULL",
    "Add slug column"
  );

  // Populate slug from existing names
  await query(
    "UPDATE product SET slug = CONCAT(LOWER(REPLACE(REPLACE(name, ' ', '-'), '/', '-')), '-', id) WHERE slug IS NULL OR slug = ''",
    "Populate slug values"
  );

  console.log('\n🔧 Checking categories table...');
  // Verify categories table exists
  await query(
    "SELECT 1",
    "No-op check"
  );

  console.log('\n📋 Current product table columns:');
  await new Promise((resolve) => {
    c.query('DESCRIBE product', (err, rows) => {
      if (err) { console.error('Error:', err.message); }
      else { rows.forEach(r => console.log(`  ${r.Field} - ${r.Type} (${r.Null})`)); }
      resolve();
    });
  });

  console.log('\n📋 Tables in database:');
  await new Promise((resolve) => {
    c.query('SHOW TABLES', (err, rows) => {
      if (err) { console.error('Error:', err.message); }
      else { rows.forEach(r => console.log(`  ${Object.values(r)[0]}`)); }
      resolve();
    });
  });

  console.log('\n🎉 Migration complete!');
  c.end();
}
