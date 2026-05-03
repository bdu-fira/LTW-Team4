const express = require("express");
const router = express.Router();

const {
  addToCart,
  getCart,
  updateCart,
  deleteCart,
  clearCart
} = require("../controllers/cart.controller");

router.post("/", addToCart);
router.get("/:user_id", getCart);
router.put("/:id", updateCart);
router.delete("/:id", deleteCart);
router.delete("/clear/:user_id", clearCart);

const { checkout } = require("../controllers/cart.controller");
router.post("/checkout", checkout);
module.exports = router;