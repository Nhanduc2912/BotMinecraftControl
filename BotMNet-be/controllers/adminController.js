const User = require("../models/User");
const Bot = require("../models/Bot");
const Package = require("../models/Package");
const PromoCode = require("../models/PromoCode");
const bcrypt = require("bcryptjs");

// ================== THỐNG KÊ ==================
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBots = await Bot.countDocuments();
    const onlineBots = await Bot.countDocuments({ status: "Online" });
    res.status(200).json({ totalUsers, totalBots, onlineBots });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ================== QUẢN LÝ USER ==================
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

const addUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: role || "user",
    });
    await newUser.save();
    res.status(201).json({ message: "Thêm tài khoản thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi thêm user", error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { username, email, role, password } = req.body;
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ message: "Không tìm thấy tài khoản!" });

    user.username = username || user.username;
    user.email = email || user.email;
    user.role = role || user.role;

    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }
    await user.save();
    res.status(200).json({ message: "Cập nhật tài khoản thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi cập nhật", error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: "Không thể tự sát!" });
    await Bot.deleteMany({ owner: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã xóa người dùng và bot của họ." });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ================== QUẢN LÝ BOT ==================
const getAllSystemBots = async (req, res) => {
  try {
    const bots = await Bot.find({})
      .populate("owner", "username email")
      .sort({ createdAt: -1 });
    res.status(200).json(bots);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

const updateSystemBot = async (req, res) => {
  try {
    const { ip, username, version } = req.body;
    const bot = await Bot.findById(req.params.id);
    if (!bot) return res.status(404).json({ message: "Không tìm thấy Bot!" });

    bot.ip = ip || bot.ip;
    bot.username = username || bot.username;
    bot.version = version || bot.version;
    await bot.save();
    res.status(200).json({ message: "Cập nhật Bot thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi cập nhật", error: error.message });
  }
};

const deleteSystemBot = async (req, res) => {
  try {
    await Bot.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã búng tay xóa Bot này." });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ================== QUẢN LÝ GÓI CƯỚC (PACKAGES) ==================
const addPackage = async (req, res) => {
  try {
    const newPkg = new Package(req.body);
    await newPkg.save();
    res.status(201).json({ message: "Tạo gói thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi tạo gói", error: error.message });
  }
};

const updatePackage = async (req, res) => {
  try {
    await Package.findByIdAndUpdate(req.params.id, req.body);
    res.status(200).json({ message: "Cập nhật gói thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi cập nhật", error: error.message });
  }
};

const deletePackage = async (req, res) => {
  try {
    await Package.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã xóa gói cước." });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xóa gói", error: error.message });
  }
};

// ================== QUẢN LÝ MÃ KHUYẾN MÃI (PROMO CODES) ==================
const getAllPromoCodes = async (req, res) => {
  try {
    const codes = await PromoCode.find().sort({ createdAt: -1 });
    res.status(200).json(codes);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

const addPromoCode = async (req, res) => {
  try {
    const newCode = new PromoCode(req.body);
    await newCode.save();
    res.status(201).json({ message: "Tạo mã thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi tạo mã", error: error.message });
  }
};

const updatePromoCode = async (req, res) => {
  try {
    await PromoCode.findByIdAndUpdate(req.params.id, req.body);
    res.status(200).json({ message: "Cập nhật mã thành công!" });
  } catch (error) {
    res.status(400).json({ message: "Lỗi cập nhật", error: error.message });
  }
};

const deletePromoCode = async (req, res) => {
  try {
    await PromoCode.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã xóa mã khuyến mãi." });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xóa mã", error: error.message });
  }
};

// ================== XUẤT TOÀN BỘ HÀM RA NGOÀI ==================
module.exports = {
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
  deletePromoCode, // Đã thêm đủ 4 hàm PromoCode
};
