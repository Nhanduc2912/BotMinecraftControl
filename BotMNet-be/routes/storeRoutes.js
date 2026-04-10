const express = require("express");
const router = express.Router();
const {
  getPackages,
  buyPackage,
  applyPromo,
} = require("../controllers/storeController");
const { protect } = require("../middleware/authMiddleware");

// Xem danh sách gói (Ai cũng xem được, không cần bảo vệ)
router.get("/packages", getPackages);

// Mua gói và Nhập mã (Bắt buộc phải đăng nhập - protect)
router.post("/buy", protect, buyPackage);
router.post("/promo", protect, applyPromo);

module.exports = router;
