const express = require("express");
const router = express.Router();
const {
  register,
  login,
  changePassword,
  getMe,
  resetPassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware"); // Thêm chốt chặn

router.post("/register", register);
router.post("/login", login);
router.post("/reset-password", resetPassword);

// Đường dẫn đổi mật khẩu (Bắt buộc phải có token)
router.post("/change-password", protect, changePassword);
router.get("/me", protect, getMe); // <--- THÊM DÒNG NÀY ĐỂ LẤY VÍ TIỀN
module.exports = router;
