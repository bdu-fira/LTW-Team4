const express = require("express");
const cors = require("cors");
const passport = require("passport");
require("./config/db");
require("./config/passport"); // Load passport strategies

const app = express();

// ═══ Middleware ═══
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: "*",
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(passport.initialize()); // Không dùng session vì dùng JWT

// Bypass ngrok browser warning
app.use((req, res, next) => {
  res.setHeader("ngrok-skip-browser-warning", "true");
  next();
});

// ═══ Routes ═══
app.use("/api/auth",     require("./routes/auth.route"));
app.use("/api/users",    require("./routes/user.route"));
app.use("/api/home",     require("./routes/home.route"));
app.use("/api/products", require("./routes/product.route"));
app.use("/api/category", require("./routes/category.route"));
app.use("/api/cart",     require("./routes/cart.route"));
app.use("/api/orders",   require("./routes/order.route"));
app.use("/api/admin",    require("./routes/admin.route"));
app.use("/api/vouchers", require("./routes/voucher.route"));
app.use("/api/reviews",  require("./routes/review.route"));
app.use("/api/events",   require("./routes/sse.route"));   // ✅ SSE real-time events
app.use("/api/flash-sale", require("./routes/weekendFlashSale.route"));

module.exports = app;