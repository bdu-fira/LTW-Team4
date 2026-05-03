const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");

const {
  createProduct,
  getAllProducts,
  updateThumbnail,
  searchProduct,
  getProductDetail
} = require("../controllers/product.controller");

router.get("/search", searchProduct);
router.get("/",        getAllProducts);
router.get("/:id/stock", require("../controllers/orderController").getProductStock);
router.get("/:id",     getProductDetail);
router.post("/",       verifyToken, isAdmin, createProduct);
router.put("/:id/thumbnail", verifyToken, isAdmin, updateThumbnail);

module.exports = router;