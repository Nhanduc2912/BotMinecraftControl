const express = require("express");
const router = express.Router();
const {
  createTransaction,
  getTransaction,
  simulateBankWebhook,
  sepayWebhook,
  getUserTransactions,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

router.post("/create", protect, createTransaction);

// Đặt /history LÊN TRƯỚC /:id
router.get("/history", protect, getUserTransactions);

router.get("/:id", protect, getTransaction);
router.post("/sepay", sepayWebhook);
router.get("/webhook/success/:token", simulateBankWebhook);

module.exports = router;
