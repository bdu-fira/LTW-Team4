// Script: Alter avatar column to MEDIUMTEXT to support base64 images
const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'hkl_store',
});

db.connect((err) => {
  if (err) {
    console.error('Cannot connect to DB:', err.message);
    process.exit(1);
  }
  console.log('Connected to MySQL.');

  db.query("SHOW COLUMNS FROM users LIKE 'avatar'", (err, rows) => {
    if (err) { console.error(err.message); db.end(); return; }
    if (rows.length > 0) {
      console.log('Current avatar column type:', rows[0].Type);
    }

    db.query('ALTER TABLE users MODIFY COLUMN avatar MEDIUMTEXT', (err2) => {
      if (err2) {
        console.error('ALTER failed:', err2.message);
      } else {
        console.log('SUCCESS: avatar column changed to MEDIUMTEXT');
      }
      db.end();
    });
  });
});
