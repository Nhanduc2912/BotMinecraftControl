const mineflayer = require("mineflayer");
const BotModel = require("../models/Bot");
const { mineflayer: mineflayerViewer } = require("prismarine-viewer");
const activeBots = new Map();
// Thêm một cuốn sổ ghi nhớ thời gian tắt bot (Cooldown)
const botCooldowns = new Map();
require("dotenv").config(); // <-- PHẢI CÓ DÒNG NÀY Ở TRÊN CÙNG NHÉ
const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// Hàm khởi động Bot
const startBot = async (botId) => {
  try {
    const stringId = botId.toString();

    // [MỚI] KIỂM TRA COOLDOWN 50 GIÂY
    const lastStopTime = botCooldowns.get(stringId);
    if (lastStopTime) {
      const timePassed = (Date.now() - lastStopTime) / 1000; // Tính ra số giây đã trôi qua
      if (timePassed < 50) {
        const timeLeft = Math.ceil(50 - timePassed);
        throw new Error(
          `Vui lòng đợi ${timeLeft} giây nữa để server Aternos ổn định!`,
        );
      }
    }

    const botData = await BotModel.findById(botId);
    if (!botData) throw new Error("Không tìm thấy bot trong hệ thống");

    if (activeBots.has(stringId)) {
      throw new Error("Bot này đang hoạt động rồi!");
    }

    // ... (Giữ nguyên đoạn code xử lý IP và Port)
    let targetHost = botData.ip;
    let targetPort = 25565;
    if (botData.ip.includes(":")) {
      const ipParts = botData.ip.split(":");
      targetHost = ipParts[0].trim();
      targetPort = parseInt(ipParts[1].trim(), 10);
    }

    botData.status = "Connecting";
    await botData.save();

    const bot = mineflayer.createBot({
      host: targetHost,
      port: targetPort,
      username: botData.username,
      version: botData.version === "false" ? false : botData.version,
    });

    activeBots.set(stringId, bot);

    // --- CÁC SỰ KIỆN CỦA BOT ---
    bot.on("spawn", async () => {
      const msg = `Đã kết nối thành công vào server!`;
      sendInventory(bot, stringId);

      console.log(`🟢 [BotMNet] ${botData.username}: ${msg}`);
      if (global.io)
        global.io.emit("bot_log", {
          bot: botData.username,
          msg,
          type: "success",
        });

      await BotModel.findByIdAndUpdate(botId, { status: "Online" });

      bot.viewerPort = 3000 + Math.floor(Math.random() * 5000);
      try {
        mineflayerViewer(bot, { port: bot.viewerPort, firstPerson: true });
        console.log(`[Viewer] Màn hình bot mở tại cổng ${bot.viewerPort}`);
      } catch (e) {
        console.log("Lỗi mở màn hình:", e);
      }
      sendInventory(bot, stringId);

      // 2. Gắn máy nghe lén: Bất cứ khi nào túi đồ thay đổi (nhặt/vứt/ăn), cập nhật lại lên Web ngay!
      bot.inventory.on("updateSlot", () => {
        sendInventory(bot, stringId);
      });
      // ĐÃ XÓA ANTI-AFK ĐỂ BẠN TỰ DO ĐIỀU KHIỂN!
      const { pathfinder, Movements } = require("mineflayer-pathfinder");
      const pvp = require("mineflayer-pvp").plugin;

      try {
        bot.loadPlugin(pathfinder);
        bot.loadPlugin(pvp);

        // Cài đặt khả năng di chuyển (cho phép bot tự đặt block để trèo, tự phá block cản đường)
        const mcData = require("minecraft-data")(bot.version);
        const defaultMove = new Movements(bot, mcData);
        defaultMove.allowFreeClear = true; // Cho phép đập vật cản
        defaultMove.scafoldingBlocks = [
          mcData.itemsByName["dirt"].id,
          mcData.itemsByName["cobblestone"].id,
        ]; // Dùng đất/đá để kê chân
        bot.pathfinder.setMovements(defaultMove);
      } catch (err) {
        console.log("Lỗi load plugin AI:", err.message);
      }
    });

    // [MỚI] Lắng nghe sự thay đổi MÁU và THỨC ĂN
    bot.on("health", () => {
      if (global.io) {
        global.io.emit("bot_stats", {
          botId: stringId,
          health: Math.round(bot.health), // Máu (0-20)
          food: Math.round(bot.food), // Thức ăn (0-20)
        });
      }
    });

    // [NÂNG CẤP] Thay 'chat' bằng 'message' để BẮT TOÀN BỘ LOG SERVER
    bot.on("message", (jsonMsg) => {
      if (global.io) {
        global.io.emit("bot_chat", {
          botId: stringId,
          message: jsonMsg.toString(), // Chuyển tin nhắn thành chữ thường
        });
      }
    });

    // Các sự kiện văng game và lỗi vẫn giữ nguyên
    bot.on("end", async (reason) => {
      const msg = `Đã văng khỏi server. Lý do: ${reason}`;
      console.log(`🔴 [BotMNet] ${botData.username}: ${msg}`);
      if (global.io)
        global.io.emit("bot_log", {
          bot: botData.username,
          msg,
          type: "warning",
        });

      if (activeBots.has(stringId)) {
        activeBots.delete(stringId);
        await BotModel.findByIdAndUpdate(botId, { status: "Offline" });
      }
    });

    bot.on("error", async (err) => {
      const msg = `Lỗi hệ thống: ${err.message}`;
      console.log(`⚠️ [BotMNet] ${botData.username}: ${msg}`);
      if (global.io)
        global.io.emit("bot_log", {
          bot: botData.username,
          msg,
          type: "danger",
        });

      if (activeBots.has(stringId)) {
        activeBots.delete(stringId);
        await BotModel.findByIdAndUpdate(botId, { status: "Error" });
      }
    });
    // Sự kiện khi có người nhắn tin trong server Minecraft
    // Sự kiện khi có người nhắn tin trong server Minecraft
    bot.on("chat", async (username, message) => {
      // 1. Bỏ qua tin nhắn của chính con bot
      if (username === bot.username) return;

      // 2. Chỉ trả lời nếu có gọi tên nó hoặc dùng lệnh !bot
      if (
        message.toLowerCase().includes(bot.username.toLowerCase()) ||
        message.startsWith("!bot")
      ) {
        try {
          // SỬA LỖI 1: Đổi thành gemini-1.5-flash (Model ổn định nhất của Google hiện tại)
          const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

          const prompt = `
                Bạn là một người chơi Minecraft tên là ${bot.username}. 
                Bạn rất hài hước, đôi khi hơi nhây và hay cà khịa.
                Một người chơi tên ${username} vừa chat trong game rằng: "${message}". 
                Hãy trả lời lại một cách ngắn gọn, tự nhiên bằng tiếng Việt (dưới 100 ký tự).
                Tuyệt đối không dùng dấu ngoặc kép, dấu sao (*) hay ký tự đặc biệt khó hiển thị.
            `;

          const result = await model.generateContent(prompt);
          const responseText = result.response.text().trim();

          bot.chat(responseText);
          console.log(
            `[AI BOT] ${bot.username} đã trả lời ${username}: ${responseText}`,
          );
        } catch (error) {
          // IN LỖI RA MÀN HÌNH ĐỂ TÌM THỦ PHẠM
          console.error("❌ LỖI NÃO AI GEMINI:", error.message);

          // SỬA LỖI 2: Thêm một số ngẫu nhiên vào cuối để lách luật chống Spam của Minecraft
          const randomId = Math.floor(Math.random() * 1000);
          bot.chat(`Đang lú, nói lại sau nhé! [Mã lỗi: ${randomId}]`);
        }
      }
    });

    return {
      success: true,
      message: `Đang kết nối ${botData.username} vào game...`,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Hàm dừng Bot
const stopBot = async (botId) => {
  const stringId = botId.toString();
  const bot = activeBots.get(stringId);

  if (bot) {
    try {
      bot.quit();
      clearInterval(bot.afkInterval);
    } catch (e) {
      console.log(`⚠️ [BotMNet] Lỗi khi ép thoát bot: ${e.message}`);
    }
    activeBots.delete(stringId);
  }

  // [MỚI] GHI LẠI THỜI GIAN VỪA TẮT ĐỂ TÍNH COOLDOWN
  botCooldowns.set(stringId, Date.now());

  await BotModel.findByIdAndUpdate(botId, { status: "Offline" });

  return { success: true, message: "Đã ra lệnh ngắt kết nối bot." };
};

// Hàm gửi chat từ Web vào Server
const sendBotChat = (botId, message) => {
  const bot = activeBots.get(botId.toString());
  if (bot) bot.chat(message);
};
const sendInventory = (bot, stringId) => {
  if (!bot.inventory) return;

  // Quét toàn bộ các ô có đồ trong người bot
  const items = bot.inventory.items().map((item) => ({
    name: item.name, // Tên đồ (vd: dirt, stone)
    count: item.count, // Số lượng
    type: item.type, // ID của đồ
    slot: item.slot, // Vị trí ô
  }));

  if (global.io) {
    global.io.emit("bot_inventory", { botId: stringId, inventory: items });
  }
};
module.exports = { startBot, stopBot, activeBots, sendBotChat, sendInventory }; // Nhớ thêm activeBots và sendBotChat
