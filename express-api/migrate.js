const db = require("./src/config/db");
db.query("ALTER TABLE users ADD COLUMN addresses JSON", (err) => {
  if (err && err.code !== 'ER_DUP_FIELDNAME') console.error(err);
  else console.log("Added addresses column");
  process.exit();
});
