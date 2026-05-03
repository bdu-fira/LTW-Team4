const express = require("express");
const router = express.Router();
const accessoryController = require("../controllers/accessory.controller");

router.get("/", accessoryController.getAllAccessories);
router.get("/product/:productId", accessoryController.getAccessoriesByProduct);
router.post("/", accessoryController.createAccessory);
router.put("/:id", accessoryController.updateAccessory);
router.delete("/:id", accessoryController.deleteAccessory);

module.exports = router;
