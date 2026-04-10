const express = require("express");
const router = express.Router();
const {
  getAllBots,
  getBotById,
  createBot,
  deleteBot,
  startBotApi,
  stopBotApi,
  updateBot,
} = require("../controllers/botController");
const {
  protect,
  requireSubscription,
} = require("../middleware/authMiddleware"); // Import lính canh

// Xem danh sách và chi tiết thì chỉ cần đăng nhập
router.get("/", protect, getAllBots);
router.get("/:id", protect, getBotById);

// Các thao tác liên quan đến server thật thì bắt buộc PHẢI CÒN HẠN SỬ DỤNG
router.post("/", protect, requireSubscription, createBot);
router.delete("/:id", protect, requireSubscription, deleteBot);
router.post("/:id/start", protect, requireSubscription, startBotApi);
router.post("/:id/stop", protect, requireSubscription, stopBotApi);
router.put("/:id", protect, requireSubscription, updateBot);

module.exports = router;
