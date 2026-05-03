const express = require("express");
const router = express.Router();

const weekend = require("../controllers/weekendFlashSale.controller");

// Public config for Home page
router.get("/weekend", weekend.getWeekend);

module.exports = router;

