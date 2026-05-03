const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");
const admin = require("../controllers/admin.controller");
const { createProduct } = require("../controllers/product.controller");
const weekendFlashSale = require("../controllers/weekendFlashSale.controller");

// ══ DASHBOARD ══════════════════════════════════════════
router.get("/stats", verifyToken, isAdmin, admin.getDashboardStats);

// ══ PRODUCTS ═══════════════════════════════════════════
router.get("/products",           verifyToken, isAdmin, admin.getProducts);
router.get("/products/:id",       verifyToken, isAdmin, admin.getProductById);
router.post("/products",          verifyToken, isAdmin, createProduct);
router.put("/products/:id",       verifyToken, isAdmin, admin.updateProduct);
router.put("/products/:id/toggle",verifyToken, isAdmin, admin.toggleProduct);
router.delete("/products/:id",    verifyToken, isAdmin, admin.deleteProduct);

// ══ ORDERS ═════════════════════════════════════════════
router.get("/orders",             admin.getOrders);          // public cho dễ test
router.get("/orders/:id/detail",  require("../controllers/orderController").getOrderDetail);
router.put("/orders/:id",         verifyToken, isAdmin, admin.updateOrderStatus);

// ══ USERS ══════════════════════════════════════════════
router.get("/users",              verifyToken, isAdmin, admin.getUsers);
router.put("/users/:id/toggle",   verifyToken, isAdmin, admin.toggleUserStatus);
router.put("/users/:id/role",     verifyToken, isAdmin, admin.setUserRole);
router.delete("/users/:id",       verifyToken, isAdmin, admin.deleteUser);

// ══ REVIEWS ════════════════════════════════════════════
router.get("/reviews",            verifyToken, isAdmin, admin.getReviews);
router.put("/reviews/:id/toggle", verifyToken, isAdmin, admin.toggleReview);
router.delete("/reviews/:id",     verifyToken, isAdmin, admin.deleteReview);

// ══ BRANDS & CATEGORIES ────────────────────────────────
router.get("/brands",     admin.getBrands);
router.post("/brands",    verifyToken, isAdmin, admin.createBrand);
router.put("/brands/:id", verifyToken, isAdmin, admin.updateBrand);
router.delete("/brands/:id", verifyToken, isAdmin, admin.deleteBrand);

router.get("/categories", admin.getCategories);
router.post("/categories", verifyToken, isAdmin, admin.createCategory);
router.put("/categories/:id", verifyToken, isAdmin, admin.updateCategory);
router.delete("/categories/:id", verifyToken, isAdmin, admin.deleteCategory);

// ══ FILTER CONFIG ──────────────────────────────────────
router.get("/filter-config", admin.getFilterConfig);
router.put("/filter-config", verifyToken, isAdmin, admin.updateFilterConfig);

// ══ VOUCHERS ═══════════════════════════════════════════
router.get("/vouchers",   verifyToken, isAdmin, admin.getVouchers);
router.post("/vouchers",  verifyToken, isAdmin, admin.createVoucher);
router.put("/vouchers/:id",verifyToken, isAdmin, admin.updateVoucher);
router.delete("/vouchers/:id",verifyToken, isAdmin, admin.deleteVoucher);

// ══ FLASH SALE ══════════════════════════════════════════
router.get("/flash-sale",  verifyToken, isAdmin, admin.getFlashSale);
router.post("/flash-sale", verifyToken, isAdmin, admin.setFlashSale);

// ══ WEEKEND FLASH SALE (CONFIG) ═════════════════════════
router.get("/flash-sale/weekend", verifyToken, isAdmin, weekendFlashSale.getWeekendAdmin);
router.put("/flash-sale/weekend", verifyToken, isAdmin, weekendFlashSale.saveWeekendAdmin);

module.exports = router;