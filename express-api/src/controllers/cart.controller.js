const db = require("../config/db");

// thêm sản phẩm vào giỏ
exports.addToCart = (req, res) => {
  const { user_id, product_id, quantity } = req.body;

  if (!user_id || !product_id) {
    return res.status(400).json({ message: "Thiếu user_id hoặc product_id" });
  }

  // kiểm tra tồn kho
  db.query(
    "SELECT stock FROM product WHERE id=?",
    [product_id],
    (err, product) => {
      if (err) {
        console.error("Lỗi DB (product):", err);
        return res.status(500).json({ message: "Lỗi database khi check sản phẩm", error: err.message });
      }

      if (!product || product.length === 0)
        return res.status(404).json({ message: "Không tìm thấy sản phẩm trong bảng 'product'" });

      if (product[0].stock < quantity)
        return res.status(400).json({ message: "Không đủ hàng" });

      // đã đủ hàng → xử lý cart
      db.query(
        "SELECT * FROM cart WHERE user_id=? AND product_id=?",
        [user_id, product_id],
        (err, result) => {
          if (err) {
            console.error("Lỗi DB (cart):", err);
            return res.status(500).json({ message: "Lỗi database khi check giỏ hàng", error: err.message });
          }

          if (result && result.length > 0) {
            db.query(
              "UPDATE cart SET quantity = quantity + ? WHERE id=?",
              [quantity, result[0].id],
              (err2) => {
                if (err2) return res.status(500).json(err2);
                res.json({ message: "Đã cập nhật số lượng trong giỏ hàng" });
              }
            );
          } else {
            db.query(
              "INSERT INTO cart(user_id, product_id, quantity) VALUES (?,?,?)",
              [user_id, product_id, quantity],
              (err2) => {
                if (err2) {
                  console.error("Lỗi INSERT cart:", err2);
                  return res.status(500).json({ message: "Không thể thêm vào giỏ hàng", error: err2.message });
                }
                res.json({ message: "Đã thêm vào giỏ hàng thành công" });
              }
            );
          }
        }
      );
    }
  );
};

// xem giỏ hàng
exports.getCart = (req, res) => {
  const { user_id } = req.params;

  db.query(
    `SELECT cart.*, product.name, product.price
     FROM cart
     JOIN product ON cart.product_id = product.id
     WHERE user_id=?`,
    [user_id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
};

// update số lượng
exports.updateCart = (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  db.query(
    "UPDATE cart SET quantity=? WHERE id=?",
    [quantity, id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Update giỏ hàng thành công" });
    }
  );
};

// xóa khỏi giỏ
exports.deleteCart = (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM cart WHERE id=?",
    [id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Xóa khỏi giỏ hàng" });
    }
  );
};

exports.clearCart = (req, res) => {
  const { user_id } = req.params;

  db.query(
    "DELETE FROM cart WHERE user_id=?",
    [user_id],
    (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Đã clear giỏ hàng" })
    }
  );
};

exports.checkout = (req, res) => {
  const { user_id, name, phone, address } = req.body;

  // lấy cart
  db.query(
    "SELECT cart.*, product.price FROM cart JOIN product ON cart.product_id=product.id WHERE user_id=?",
    [user_id],
    (err, cart) => {
      if (cart.length === 0)
        return res.status(400).json({ message: "Giỏ hàng trống" });

      let total = 0;
      cart.forEach(i => total += i.price * i.quantity);

      // tạo order
      db.query(
        "INSERT INTO orders(user_id,name,phone,address,total) VALUES(?,?,?,?,?)",
        [user_id, name, phone, address, total],
        (err, order) => {
          const orderId = order.insertId;

          // gửi thông báo cho admin
db.query(
  "INSERT INTO admin_notifications(order_id, message) VALUES (?, ?)",
  [orderId, `Có đơn hàng mới từ user ${user_id}`]
);

          cart.forEach(item => {
            // order_items
            db.query(
              "INSERT INTO order_items(order_id,product_id,quantity,price) VALUES(?,?,?,?)",
              [orderId, item.product_id, item.quantity, item.price]
            );

            // trừ kho
            db.query(
              "UPDATE product SET stock = stock - ? WHERE id=?",
              [item.quantity, item.product_id]
            );
          });

          // clear cart
          db.query("DELETE FROM cart WHERE user_id=?", [user_id]);

          res.json({ message: "Checkout thành công", orderId });
        }
      );
    }
  );
};