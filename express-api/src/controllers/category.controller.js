const db = require("../config/db");

// GET all categories
exports.getAllCategory = (req, res) => {
  db.query("SELECT * FROM categories ORDER BY id ASC", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

// ADD category
exports.createCategory = (req, res) => {
  const { name } = req.body;

  db.query(
    "INSERT INTO categories(name) VALUES (?)",
    [name],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Add category OK" });
    }
  );
};

// UPDATE category
exports.updateCategory = (req, res) => {
  const { name } = req.body;
  const id = req.params.id;

  db.query(
    "UPDATE categories SET name=? WHERE id=?",
    [name, id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Update OK" });
    }
  );
};

// DELETE category
exports.deleteCategory = (req, res) => {
  const id = req.params.id;

  db.query(
    "DELETE FROM categories WHERE id=?",
    [id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Delete OK" });
    }
  );
};