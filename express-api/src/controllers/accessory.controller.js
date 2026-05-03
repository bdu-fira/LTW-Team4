const db = require('../config/db');

// Lấy danh sách tất cả phụ kiện
exports.getAllAccessories = (req, res) => {
  const sql = `
    SELECT a.*, p.name as product_name, b.name as brand_name, c.name as category_name
    FROM accessories a
    LEFT JOIN product p ON a.product_id = p.id
    LEFT JOIN brand b ON a.brand_id = b.id
    LEFT JOIN categories c ON a.category_id = c.id
    ORDER BY a.id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const processed = results.map(row => {
      let specs = row.specs;
      if (typeof row.specs === 'string') {
        try { specs = JSON.parse(row.specs); } catch (e) { specs = {}; }
      }
      return { ...row, specs: specs || {} };
    });
    
    res.json(processed);
  });
};

// Lấy phụ kiện theo product_id
exports.getAccessoriesByProduct = (req, res) => {
  const { productId } = req.params;
  const sql = "SELECT * FROM accessories WHERE product_id = ? AND is_active = 1 ORDER BY id DESC";
  db.query(sql, [productId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const processed = results.map(row => {
      let specs = row.specs;
      if (typeof row.specs === 'string') {
        try { specs = JSON.parse(row.specs); } catch (e) { specs = {}; }
      }
      return { ...row, specs: specs || {} };
    });
    res.json(processed);
  });
};

// Thêm mới phụ kiện
exports.createAccessory = (req, res) => {
  const { name, price, image, brand_id, category_id, product_id, specs, description, is_active } = req.body;
  
  if (!name || !price) {
    return res.status(400).json({ message: "Thiếu thông tin bắt buộc (name, price)" });
  }

  const sql = `
    INSERT INTO accessories 
    (name, price, image, brand_id, category_id, product_id, specs, description, is_active) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  let specsStr = null;
  try {
    specsStr = specs ? JSON.stringify(specs) : "{}";
  } catch (e) {
    specsStr = "{}";
  }
  
  db.query(sql, [
    name, 
    Number(price) || 0, 
    image || null, 
    brand_id ? Number(brand_id) : null, 
    category_id ? Number(category_id) : null, 
    product_id ? Number(product_id) : null, 
    specsStr, 
    description || null, 
    is_active === false ? 0 : 1
  ], (err, result) => {
    if (err) {
      console.error("❌ Lỗi INSERT Phụ kiện:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Thêm phụ kiện thành công", id: result.insertId });
  });
};

// Cập nhật phụ kiện
exports.updateAccessory = (req, res) => {
  const { id } = req.params;
  const { name, price, image, brand_id, category_id, product_id, specs, description, is_active } = req.body;

  const sql = `
    UPDATE accessories 
    SET name = ?, price = ?, image = ?, 
        brand_id = ?, category_id = ?, product_id = ?, 
        specs = ?, description = ?, is_active = ? 
    WHERE id = ?
  `;
  
  let specsStr = "{}";
  try {
    specsStr = specs ? JSON.stringify(specs) : "{}";
  } catch (e) {
    specsStr = "{}";
  }

  db.query(sql, [
    name, 
    Number(price) || 0, 
    image || null, 
    brand_id ? Number(brand_id) : null, 
    category_id ? Number(category_id) : null, 
    product_id ? Number(product_id) : null, 
    specsStr, 
    description || null, 
    is_active === false ? 0 : 1, 
    id
  ], (err, result) => {
    if (err) {
      console.error("❌ Lỗi UPDATE Phụ kiện:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Cập nhật phụ kiện thành công" });
  });
};

// Xóa phụ kiện
exports.deleteAccessory = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM accessories WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Xóa phụ kiện thành công" });
  });
};
