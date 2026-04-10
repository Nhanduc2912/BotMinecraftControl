const Bot = require("../models/Bot");
// ĐÂY CHÍNH LÀ DÒNG BẠN ĐANG THIẾU NÈ:
const { startBot, stopBot } = require("../services/botManager");

// 1. Lấy danh sách Bot CỦA RIÊNG USER ĐÓ
const getAllBots = async (req, res) => {
  try {
    // Chỉ lấy những bot có owner trùng với id của người đang đăng nhập
    const bots = await Bot.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(bots);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy danh sách Bot", error: error.message });
  }
};

// 2. Thêm một Bot mới (Gắn mác chủ sở hữu)
const createBot = async (req, res) => {
  try {
    const { ip, username, version } = req.body;
    // Gắn thêm owner là id của người dùng đang gọi API
    const newBot = new Bot({ ip, username, version, owner: req.user.id });
    await newBot.save();
    res.status(201).json(newBot);
  } catch (error) {
    res.status(400).json({ message: "Lỗi khi tạo Bot", error: error.message });
  }
};

// 3. Xóa một Bot khỏi Database
const deleteBot = async (req, res) => {
  try {
    const { id } = req.params;
    await Bot.findByIdAndDelete(id);
    res.status(200).json({ message: "Đã xóa Bot thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa Bot", error: error.message });
  }
};

// 4. Khởi động Bot (Vào game)
const startBotApi = async (req, res) => {
  const { id } = req.params;
  const result = await startBot(id);
  if (result.success) {
    res.status(200).json(result);
  } else {
    res.status(400).json(result);
  }
};

// 5. Dừng Bot (Thoát game)
const stopBotApi = async (req, res) => {
  const { id } = req.params;
  const result = await stopBot(id);
  if (result.success) {
    res.status(200).json(result);
  } else {
    res.status(400).json(result);
  }
};
// 6. Cập nhật thông tin Bot
const updateBot = async (req, res) => {
  try {
    const { id } = req.params;
    const { ip, username, version } = req.body;

    // Tìm và kiểm tra xem bot có phải của người này không
    const bot = await Bot.findOne({ _id: id, owner: req.user.id });
    if (!bot) return res.status(404).json({ message: "Không tìm thấy bot." });

    // Cập nhật dữ liệu
    bot.ip = ip;
    bot.username = username;
    bot.version = version;

    await bot.save();
    res.status(200).json({ message: "Cập nhật thành công!", bot });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Lỗi khi cập nhật bot", error: error.message });
  }
};
// Lấy thông tin chi tiết của 1 con Bot
const { activeBots } = require("../services/botManager"); // Nạp activeBots

const getBotById = async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.id, owner: req.user.id });
    if (!bot)
      return res
        .status(404)
        .json({ message: "Không tìm thấy thông tin bot này." });

    const botData = bot.toObject(); // Chuyển thành object thường
    const liveBot = activeBots.get(bot._id.toString());

    // Nếu bot đang sống, lấy cái cổng Camera gửi lên Web
    if (liveBot && liveBot.viewerPort) {
      botData.viewerPort = liveBot.viewerPort;
    }

    res.status(200).json(botData);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy thông tin bot", error: error.message });
  }
  // Cập nhật thông tin Bot (Dành cho User)
  const updateBot = async (req, res) => {
    try {
      // Chỉ tìm bot do chính user này tạo ra
      const bot = await Bot.findOne({ _id: req.params.id, owner: req.user.id });
      if (!bot)
        return res.status(404).json({ message: "Không tìm thấy bot của bạn." });

      // Cập nhật dữ liệu mới
      bot.username = req.body.username || bot.username;
      bot.ip = req.body.ip || bot.ip;
      bot.version = req.body.version || bot.version;

      await bot.save();
      res.status(200).json({ message: "Cập nhật bot thành công!", bot });
    } catch (error) {
      res
        .status(500)
        .json({ message: "Lỗi khi cập nhật", error: error.message });
    }
  };
  // Nhớ module.exports = { ..., updateBot } ở cuối file nhé!
};

// Đừng quên xuất hàm ra ở cuối file
// Thêm getBotById vào danh sách xuất khẩu này nhé!
module.exports = {
  getAllBots,
  getBotById, // <--- CHÍNH LÀ THẰNG NÀY ĐÂY
  createBot,
  deleteBot,
  startBotApi,
  stopBotApi,
  updateBot,
};
