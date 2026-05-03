const db = require("../config/db");

const getHomeData = (req, res) => {
  // Lấy sản phẩm nổi bật từ DB (12 sp, sắp xếp theo mới nhất)
  const sqlProducts = `
    SELECT 
      p.id, p.name, p.price,
      p.image, p.description,
      p.brand_id, p.category_id,
      b.name as brand_name,
      c.name as category_name,
      v.type,
      v.value,
      CASE
        WHEN v.type = 'percent' AND v.value > 0
        THEN ROUND(p.price * (1 - v.value / 100), 0)
        WHEN v.type = 'fixed' AND v.value > 0
        THEN GREATEST(0, p.price - v.value)
        ELSE NULL
      END AS sale_price
    FROM product p
    LEFT JOIN brand b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN vouchers v ON p.voucher_id = v.id
    ORDER BY p.id DESC
    LIMIT 12
  `;

  const sqlBanners = [
    { id: 1, title: "Điện thoại chính hãng", image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=1200&h=400&fit=crop" },
    { id: 2, title: "Laptop Gaming Sale", image: "https://images.unsplash.com/photo-1593640408182-31c228a0ea94?w=1200&h=400&fit=crop" },
    { id: 3, title: "Apple MacBook Pro M3", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&h=400&fit=crop" },
  ];

  db.query(sqlProducts, (err, products) => {
    if (err) return res.status(500).json({ message: "Lỗi server", error: err });

    res.json({
      success: true,
      banners: sqlBanners,
      products: products,
    });
  });
};

module.exports = {
  getHomeData,
};
