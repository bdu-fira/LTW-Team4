const db = require("../config/db");

/* ─────────────────────────────────────────────────────
   SQL dùng chung: JOIN brand + categories
   sale_price lấy trực tiếp từ cột product.sale_price
   specs / images là JSON columns trên bảng product
───────────────────────────────────────────────────── */
const BASE_SQL = `
  SELECT
    p.id,
    p.name,
    p.slug,
    p.price,
    p.sale_price,
    p.image,
    p.images,
    p.video_url,
    p.description,
    p.specs,
    p.stock,
    p.views,
    p.is_active,
    p.created_at,
    b.name  AS brand_name,
    c.name  AS category_name,
    CASE
      WHEN p.sale_price IS NOT NULL AND p.sale_price < p.price
      THEN ROUND((1 - p.sale_price / p.price) * 100, 0)
      ELSE 0
    END AS discount_percent,
    COALESCE((SELECT ROUND(AVG(r.rating),1) FROM reviews r WHERE r.product_id = p.id), 0) AS avg_rating,
    COALESCE((SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id), 0) AS review_count,
    COALESCE((
      SELECT SUM(oi.quantity) 
      FROM order_items oi 
      JOIN orders o ON oi.order_id = o.id 
      WHERE oi.product_id = p.id AND o.status != 'cancelled'
    ), 0) AS sales
  FROM product p
  LEFT JOIN brand      b ON p.brand_id    = b.id
  LEFT JOIN categories c ON p.category_id = c.id
`;

// GET all products
exports.getAllProducts = (req, res) => {
  const sql = BASE_SQL + " WHERE p.is_active = 1 ORDER BY p.id DESC";
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    // Parse JSON fields
    const products = result.map(p => ({
      ...p,
      specs:     tryParseJSON(p.specs,     {}),
      images:    tryParseJSON(p.images,    []),
      video_url: tryParseJSON(p.video_url, []),
    }));

    res.json(products);
  });
};

// GET single product (also increment views)
exports.getProductDetail = (req, res) => {
  const { id } = req.params;
  const sql = BASE_SQL + " WHERE p.id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result.length) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

    // Increment view count (fire & forget)
    db.query("UPDATE product SET views = views + 1 WHERE id = ?", [id], () => {});

    const p = result[0];
    res.json({
      ...p,
      specs:     tryParseJSON(p.specs,     {}),
      images:    tryParseJSON(p.images,    []),
      video_url: tryParseJSON(p.video_url, []),
    });
  });
};

// SEARCH products
exports.searchProduct = (req, res) => {
  const { keyword, category, brand, minPrice, maxPrice, sort } = req.query;
  let sql = BASE_SQL + " WHERE p.is_active = 1";
  const params = [];

  if (keyword)  { sql += " AND p.name LIKE ?";        params.push(`%${keyword}%`); }
  if (category) { sql += " AND p.category_id = ?";    params.push(category); }
  if (brand)    { sql += " AND p.brand_id = ?";        params.push(brand); }
  if (minPrice) { sql += " AND p.price >= ?";          params.push(Number(minPrice)); }
  if (maxPrice) { sql += " AND p.price <= ?";          params.push(Number(maxPrice)); }

  // Sort
  const sortMap = {
    newest:      "p.id DESC",
    oldest:      "p.id ASC",
    price_asc:   "p.price ASC",
    price_desc:  "p.price DESC",
    popular:     "p.views DESC",
  };
  sql += " ORDER BY " + (sortMap[sort] || "p.id DESC");

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    const products = result.map(p => ({
      ...p,
      specs:     tryParseJSON(p.specs,     {}),
      images:    tryParseJSON(p.images,    []),
      video_url: tryParseJSON(p.video_url, []),
    }));
    res.json(products);
  });
};

// CREATE product
exports.createProduct = (req, res) => {
  const { name, slug, price, sale_price, image, images, description, specs, stock, brand_id, category_id, video_url } = req.body;
  if (!name || !price) return res.status(400).json({ message: "Thiếu dữ liệu: name và price bắt buộc" });

  const specsJson    = specs     ? JSON.stringify(specs)     : null;
  const imagesJson   = images    ? JSON.stringify(images)    : null;
  const videoUrlJson = video_url ? JSON.stringify(video_url) : null;
  const autoSlug     = slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();

  db.query(
    `INSERT INTO product (name, slug, price, sale_price, image, images, video_url, description, specs, stock, brand_id, category_id)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [name, autoSlug, price, sale_price || null, image || null, imagesJson, videoUrlJson, description || null, specsJson, stock || 0, brand_id || null, category_id || null],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Thêm sản phẩm thành công", id: result.insertId });
    }
  );
};

// UPDATE product image
exports.updateThumbnail = (req, res) => {
  const { id } = req.params;
  const { image } = req.body;
  if (!image) return res.status(400).json({ message: "Thiếu link ảnh" });

  db.query("UPDATE product SET image=? WHERE id=?", [image, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Cập nhật ảnh thành công" });
  });
};

// ─── Helper ───────────────────────────────────────────
function tryParseJSON(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val; // already parsed by mysql2
  try { return JSON.parse(val); } catch { return fallback; }
}