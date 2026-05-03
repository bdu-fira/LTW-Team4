const express = require("express");
const router = express.Router();

const {
  getAllCategory,
  createCategory,
  updateCategory,
  deleteCategory
} = require("../controllers/category.controller");

router.get("/", getAllCategory);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

module.exports = router;