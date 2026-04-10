const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const { sendBotChat } = require("./services/botManager"); // Gọi Bếp trưởng lên đây luôn
const paymentRoutes = require("./routes/paymentRoutes"); // <--- Thêm dòng này

// Load file biến môi trường .env
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ==========================================
// KẾT NỐI CƠ SỞ DỮ LIỆU MONGODB
// ==========================================
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("🟢 Đã kết nối thành công với cơ sở dữ liệu MongoDB BotMNet!");
  })
  .catch((error) => {
    console.error("🔴 Lỗi kết nối MongoDB:", error.message);
  });

// ==========================================
// IMPORT VÀ SỬ DỤNG ROUTES
// ==========================================
const botRoutes = require("./routes/botRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const storeRoutes = require("./routes/storeRoutes"); // <--- THÊM DÒNG NÀY
app.use("/api/bots", botRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/payment", paymentRoutes); // <--- Thêm dòng này

app.get("/", (req, res) => {
  res.send("API Backend Quản lý BotMNet đang hoạt động trơn tru!");
});

// ==========================================
// CẤU HÌNH SERVER & SOCKET.IO
// ==========================================
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});
global.io = io; // Gắn io vào global để botManager xài ké

// TẤT CẢ CÁC LỆNH SOCKET PHẢI NẰM GỌN TRONG CÁI ÔM CỦA HÀM NÀY
io.on("connection", (socket) => {
  console.log(`🔗 Một client đã kết nối Socket.io: ${socket.id}`);

  // 1. Nhận lệnh Chat
  socket.on("send_chat", (data) => {
    sendBotChat(data.botId, data.message);
  });

  // 2. Nhận lệnh Di Chuyển (W, A, S, D, Space)
  socket.on("set_control_state", (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (bot) {
      try {
        bot.setControlState(data.control, data.state);
      } catch (e) {}
    }
  });

  // 3. Nhận góc xoay Camera (Chuột)
  socket.on("mouse_move", (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (bot) {
      let newYaw = bot.entity.yaw - data.dx * 0.005;
      let newPitch = bot.entity.pitch - data.dy * 0.005;
      newPitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, newPitch));
      bot.look(newYaw, newPitch);
    }
  });

  // 4. Nhận lệnh Click Chuột Trái / Phải
  socket.on("bot_interact", async (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (!bot) return;

    try {
      if (data.action === "left_click") {
        bot.swingArm("right");
        const entity = bot.nearestEntity(
          (e) =>
            (e.type === "player" || e.type === "mob") &&
            bot.entity.position.distanceTo(e.position) < 4,
        );
        if (entity) {
          bot.attack(entity);
        } else {
          const block = bot.blockAtCursor(4);
          if (block && bot.canDigBlock(block)) bot.dig(block).catch(() => {});
        }
      } else if (data.action === "right_click") {
        const block = bot.blockAtCursor(4);
        if (block) {
          bot.placeBlock(block, { x: 0, y: 1, z: 0 }).catch(() => {});
        } else {
          bot.activateItem();
        }
      }
    } catch (e) {}
  });

  // 5. Bật/Tắt Anti-AFK
  socket.on("toggle_anti_afk", (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (bot) {
      const { goals, Movements } = require("mineflayer-pathfinder");
      const mcData = require("minecraft-data")(bot.version);

      const walkRandomly = async () => {
        if (!bot.isAntiAfkEnabled || !bot.entity) return;
        
        try {
          const movements = new Movements(bot, mcData);
          movements.allowFreeClear = true;
          // Loại bỏ nước khỏi danh sách khối an toàn để tránh rơi xuống
          if (mcData.blocksByName.water) {
            movements.blocksToAvoid.add(mcData.blocksByName.water.id);
          }
          if (mcData.blocksByName.flowing_water) {
            movements.blocksToAvoid.add(mcData.blocksByName.flowing_water.id);
          }
          bot.pathfinder.setMovements(movements);

          const radius = 15; // Bán kính đi loanh quanh
          const targetX = bot.entity.position.x + Math.floor(Math.random() * radius * 2 - radius);
          const targetZ = bot.entity.position.z + Math.floor(Math.random() * radius * 2 - radius);
          
          await bot.pathfinder.goto(new goals.GoalXZ(targetX, targetZ));
        } catch (e) {
          // Bỏ qua lỗi pathfinder (vd: không tìm được đường hoặc bị gián đoạn)
        }
        
        if (bot.isAntiAfkEnabled) {
          bot.afkTimeout = setTimeout(walkRandomly, 3000);
        }
      };

      if (data.enabled) {
        bot.isAntiAfkEnabled = true;
        
        // Đăng ký sự kiện tự hồi sinh và tiếp tục đi lại
        if (!bot.hasAntiAfkListeners) {
          bot.hasAntiAfkListeners = true;
          bot.on("death", () => {
            if (bot.isAntiAfkEnabled) {
              console.log(`[Anti-AFK] Bot ${bot.username} đã ngã xuống, chờ hồi sinh...`);
            }
          });
          bot.on("spawn", () => {
            if (bot.isAntiAfkEnabled) {
              clearTimeout(bot.afkTimeout);
              bot.afkTimeout = setTimeout(walkRandomly, 3000);
            }
          });
        }
        
        walkRandomly();
      } else {
        bot.isAntiAfkEnabled = false;
        if (bot.afkTimeout) clearTimeout(bot.afkTimeout);
        bot.pathfinder.setGoal(null);
        bot.clearControlStates();
      }
    }
  });

  // 6. Nhận lệnh Vứt đồ
  socket.on("bot_toss_item", async (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (!bot) return;

    try {
      const item = bot.inventory.items().find((i) => i.type === data.type);
      if (item) {
        await bot.toss(item.type, null, data.count);
      }
    } catch (err) {
      console.log("Lỗi khi vứt đồ:", err.message);
    }
  });

  // 7. Radar Người Chơi
  socket.on("get_players", (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (!bot) return;

    const players = Object.keys(bot.players)
      .map((name) => {
        const entity = bot.players[name].entity;
        return {
          name: name,
          ping: bot.players[name].ping,
          distance: entity
            ? Math.round(bot.entity.position.distanceTo(entity.position))
            : "Ngoài tầm nhìn",
        };
      })
      .filter((p) => p.name !== bot.username);

    socket.emit("players_list", { botId: data.botId, players });
  });

  // 8. Tự Động (Auto Tasks)
  socket.on("bot_task", async (data) => {
    const { activeBots } = require("./services/botManager");
    const bot = activeBots.get(data.botId.toString());
    if (!bot) return;

    const { goals } = require("mineflayer-pathfinder");
    const mcData = require("minecraft-data")(bot.version);

    try {
      if (data.task === "stop") {
        bot.pvp.stop();
        bot.pathfinder.setGoal(null);
        bot.clearControlStates();
        socket.emit("bot_log", {
          botId: data.botId,
          msg: "Đã dừng mọi hành động tự động.",
          type: "warning",
        });
      } else if (data.task === "hunt") {
        const target = bot.players[data.target]?.entity;
        if (!target)
          return socket.emit("bot_log", {
            botId: data.botId,
            msg: `Không nhìn thấy ${data.target} trên bản đồ!`,
            type: "danger",
          });
        socket.emit("bot_log", {
          botId: data.botId,
          msg: `Đang khóa mục tiêu và truy sát: ${data.target}`,
          type: "danger",
        });
        bot.pvp.attack(target);
      } else if (data.task === "mine") {
        const blockType = mcData.blocksByName[data.blockName];
        if (!blockType)
          return socket.emit("bot_log", {
            botId: data.botId,
            msg: "Tên Block không tồn tại (vd: oak_log, dirt)",
            type: "warning",
          });

        const block = bot.findBlock({
          matching: blockType.id,
          maxDistance: 64,
        });
        if (!block)
          return socket.emit("bot_log", {
            botId: data.botId,
            msg: "Không tìm thấy block này ở gần đây!",
            type: "warning",
          });

        socket.emit("bot_log", {
          botId: data.botId,
          msg: `Đang di chuyển đến và khai thác: ${data.blockName}`,
          type: "info",
        });
        await bot.pathfinder.goto(
          new goals.GoalLookAtBlock(block.position, bot.world),
        );
        if (bot.canDigBlock(block)) {
          await bot.dig(block);
          socket.emit("bot_log", {
            botId: data.botId,
            msg: `Đã đào xong ${data.blockName}!`,
            type: "success",
          });
        }
      }
    } catch (err) {
      console.log("Lỗi Task:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log(`[Socket] Client đã ngắt kết nối: ${socket.id}`);
  });
}); // ĐÓNG NGOẶC io.on('connection') TẠI ĐÂY LÀ CHUẨN XÁC NHẤT

// ==========================================
// KHỞI ĐỘNG SERVER (Luôn nằm ở cuối cùng)
// ==========================================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(
    `🚀 BotMNet Backend Server đang chạy tại cổng http://localhost:${PORT}`,
  );
});
const Package = require("./models/Package"); // <-- Kéo model Package vào đầu file hoặc ở đây

// API xem bảng giá công khai cho Cửa Hàng
app.get("/api/store/packages", async (req, res) => {
  try {
    const pkgs = await Package.find().sort({ price: 1 }); // Sắp xếp giá từ thấp tới cao
    res.json(pkgs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
