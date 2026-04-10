const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  addUser,
  updateUser,
  deleteUser,
  getAllSystemBots,
  updateSystemBot,
  deleteSystemBot,
  addPackage,
  updatePackage,
  deletePackage,
  getAllPromoCodes,
  addPromoCode,
  updatePromoCode,
  deletePromoCode,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

router.get("/stats", protect, admin, getDashboardStats);

// Tuyến đường User
router.get("/users", protect, admin, getAllUsers);
router.post("/users", protect, admin, addUser);
router.put("/users/:id", protect, admin, updateUser);
router.delete("/users/:id", protect, admin, deleteUser);

// Tuyến đường Bot
router.get("/bots", protect, admin, getAllSystemBots);
router.put("/bots/:id", protect, admin, updateSystemBot);
router.delete("/bots/:id", protect, admin, deleteSystemBot);

// Tuyến đường Package
router.post("/packages", protect, admin, addPackage);
router.put("/packages/:id", protect, admin, updatePackage);
router.delete("/packages/:id", protect, admin, deletePackage);

router.get("/promocodes", protect, admin, getAllPromoCodes);
router.post("/promocodes", protect, admin, addPromoCode);
router.put("/promocodes/:id", protect, admin, updatePromoCode);
router.delete("/promocodes/:id", protect, admin, deletePromoCode);
module.exports = router;
