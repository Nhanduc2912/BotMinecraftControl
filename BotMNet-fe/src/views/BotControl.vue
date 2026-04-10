<template>
  <div
    class="w-100 bg-dark-main d-flex flex-column p-3"
    style="height: 100vh; overflow: hidden"
  >
    <div
      class="glass-panel p-3 mb-3 d-flex justify-content-between align-items-center flex-shrink-0"
    >
      <div class="d-flex align-items-center gap-4">
        <div>
          <h4 class="text-white fw-bold mb-0">
            <i class="bi bi-controller me-2 text-info"></i>
            <span class="text-gradient">{{
              bot ? bot.username : "Đang tải..."
            }}</span>
          </h4>
          <small class="text-muted-light">{{ bot ? bot.ip : "..." }}</small>
        </div>

        <div
          class="d-flex gap-3 border-start border-secondary ps-4"
          v-if="bot && bot.status === 'Online'"
        >
          <div class="d-flex flex-column">
            <small class="text-danger fw-bold"
              ><i class="bi bi-heart-fill me-1"></i>HP:
              {{ botStats.health }}/20</small
            >
            <div
              class="progress mt-1"
              style="height: 10px; width: 120px; background-color: #334155"
            >
              <div
                class="progress-bar bg-danger"
                :style="{ width: (botStats.health / 20) * 100 + '%' }"
              ></div>
            </div>
          </div>
          <div class="d-flex flex-column">
            <small class="text-warning fw-bold"
              ><i class="bi bi-egg-fried me-1"></i>Food:
              {{ botStats.food }}/20</small
            >
            <div
              class="progress mt-1"
              style="height: 10px; width: 120px; background-color: #334155"
            >
              <div
                class="progress-bar bg-warning"
                :style="{ width: (botStats.food / 20) * 100 + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="d-flex gap-3 align-items-center" v-if="bot">
        <span
          class="badge fs-6 rounded-pill"
          :class="'bg-' + getStatusColor(bot.status)"
        >
          <i class="bi bi-circle-fill me-1" style="font-size: 0.6rem"></i>
          {{ bot.status }}
        </span>
        <button
          class="btn btn-outline-danger fw-bold"
          @click="$router.push('/dashboard')"
        >
          <i class="bi bi-box-arrow-left me-1"></i> Thoát Khỏi Bot
        </button>
      </div>
    </div>

    <div class="row flex-grow-1 g-3 overflow-hidden" v-if="bot">
      <div class="col-lg-8 d-flex flex-column h-100">
        <div
          class="glass-panel p-0 flex-grow-1 overflow-hidden d-flex justify-content-center align-items-center position-relative"
          style="background: #000"
        >
          <iframe
            v-if="bot.viewerPort"
            :src="'http://localhost:' + bot.viewerPort"
            class="w-100 h-100 border-0 pointer-events-none"
            title="Màn hình Bot"
          ></iframe>

          <div v-else class="text-center text-muted">
            <i class="bi bi-display fs-1 mb-2 d-block"></i>
            <h5 class="fw-bold">MÀN HÌNH CHƯA SẴN SÀNG</h5>
            <p>Bot cần ở trạng thái Online để truyền hình ảnh.</p>
          </div>

          <div
            v-if="bot.viewerPort"
            ref="mouseCatcher"
            class="mouse-catcher"
            @click="lockPointer"
            @mousemove="handleMouseMove"
            @mousedown.prevent="handleMouseClick"
            @contextmenu.prevent
          >
            <div v-if="!isPointerLocked" class="overlay-text">
              <i class="bi bi-cursor-fill fs-1 d-block mb-2 text-info"></i>
              <h4 class="fw-bold text-white">CLICK VÀO ĐÂY ĐỂ VÀO GAME</h4>
              <p class="text-warning fw-bold mt-2">
                WASD để đi | Trái: Đánh/Đào | Phải: Đặt block | ESC để thoát
                chuột
              </p>
            </div>
            <div v-if="isPointerLocked" class="crosshair">+</div>
          </div>
        </div>

        <div
          class="glass-panel mt-3 p-3 d-flex justify-content-between align-items-center flex-shrink-0"
          v-if="bot.viewerPort"
        >
          <div>
            <span class="text-info fw-bold small"
              ><i class="bi bi-keyboard-fill me-1"></i> Tương tác bằng bàn phím
              & chuột đang hoạt động</span
            >
          </div>
          <div class="d-flex gap-2 align-items-center">
            <button
              class="btn btn-sm fw-bold me-2"
              :class="isAntiAfk ? 'btn-success' : 'btn-outline-secondary'"
              @click="toggleAntiAfk"
            >
              <i class="bi bi-shield-check me-1"></i> Anti-AFK:
              {{ isAntiAfk ? "ĐANG BẬT" : "ĐANG TẮT" }}
            </button>
            <a
              :href="'http://localhost:' + bot.viewerPort"
              target="_blank"
              class="btn btn-sm btn-outline-info fw-bold"
            >
              <i class="bi bi-box-arrow-up-right me-1"></i> Mở Tab Riêng
            </a>
          </div>
        </div>
      </div>

      <div class="col-lg-4 d-flex flex-column h-100">
        <div class="d-flex gap-2 mb-2 flex-shrink-0">
          <button
            class="btn btn-sm flex-grow-1 fw-bold"
            :class="activeTab === 'chat' ? 'btn-info' : 'btn-outline-secondary'"
            @click="activeTab = 'chat'"
          >
            <i class="bi bi-chat-dots me-1"></i> Chat
          </button>
          <button
            class="btn btn-sm flex-grow-1 fw-bold"
            :class="
              activeTab === 'inventory' ? 'btn-info' : 'btn-outline-secondary'
            "
            @click="activeTab = 'inventory'"
          >
            <i class="bi bi-backpack me-1"></i> Túi đồ
          </button>
          <button
            class="btn btn-sm flex-grow-1 fw-bold"
            :class="
              activeTab === 'auto' ? 'btn-danger' : 'btn-outline-secondary'
            "
            @click="activeTab = 'auto'"
          >
            <i class="bi bi-robot me-1"></i> Tự Động
          </button>
        </div>

        <div
          class="glass-panel p-0 d-flex flex-column flex-grow-1 overflow-hidden position-relative"
        >
          <div v-show="activeTab === 'chat'" class="d-flex flex-column h-100">
            <div
              class="chat-box p-2 flex-grow-1 overflow-auto custom-scroll"
              id="chat-box"
            >
              <div
                v-for="(msg, idx) in chatLogs"
                :key="idx"
                class="chat-msg mb-1 small text-light"
              >
                <span
                  v-if="msg.message.includes(bot.username)"
                  class="text-info fw-bold"
                  >{{ msg.message }}</span
                >
                <span v-else>{{ msg.message }}</span>
              </div>
            </div>
            <div
              class="p-2 bg-dark-panel border-top border-secondary flex-shrink-0"
            >
              <form @submit.prevent="sendChat" class="d-flex gap-2">
                <input
                  type="text"
                  class="form-control form-control-sm custom-input"
                  v-model="chatInput"
                  placeholder="Gõ lệnh hoặc chat..."
                  :disabled="!bot.viewerPort"
                />
                <button
                  type="submit"
                  class="btn btn-sm btn-glow fw-bold"
                  :disabled="!bot.viewerPort"
                >
                  Gửi
                </button>
              </form>
            </div>
          </div>

          <div
            v-show="activeTab === 'inventory'"
            class="d-flex flex-column h-100"
          >
            <div
              class="p-2 border-bottom border-secondary d-flex justify-content-between align-items-center"
            >
              <span class="text-warning fw-bold small"
                >Đang mang: {{ botInventory.length }} món</span
              >
            </div>
            <div
              class="inventory-container p-2 flex-grow-1 overflow-auto custom-scroll"
            >
              <div class="row g-2">
                <div
                  class="col-3"
                  v-for="(item, idx) in botInventory"
                  :key="idx"
                >
                  <div
                    class="inventory-slot position-relative text-center p-2"
                    @click="tossItem(item)"
                  >
                    <img
                      :src="`https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.20.2/assets/minecraft/textures/item/${item.name}.png`"
                      @error="
                        (e) =>
                          (e.target.src =
                            'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.20.2/assets/minecraft/textures/block/dirt.png')
                      "
                      class="item-icon"
                      alt="item"
                    />
                    <span class="item-count">{{ item.count }}</span>
                    <div class="item-tooltip">{{ item.name }}</div>
                  </div>
                </div>
                <div
                  v-if="botInventory.length === 0"
                  class="col-12 text-center text-muted mt-5"
                >
                  Túi đồ trống.
                </div>
              </div>
            </div>
          </div>

          <div
            v-show="activeTab === 'auto'"
            class="d-flex flex-column h-100 p-3 overflow-auto custom-scroll"
          >
            <button
              class="btn btn-danger w-100 fw-bold mb-4 py-2 shadow-sm"
              @click="executeTask('stop')"
            >
              <i class="bi bi-stop-circle-fill me-2"></i> DỪNG MỌI HÀNH ĐỘNG AI
            </button>

            <div class="mb-4">
              <div
                class="d-flex justify-content-between align-items-center mb-2"
              >
                <h6 class="text-warning fw-bold mb-0">
                  <i class="bi bi-radar me-2"></i>Radar Người Chơi
                </h6>
                <button class="btn btn-sm btn-outline-info" @click="getPlayers">
                  <i class="bi bi-arrow-clockwise"></i> Quét
                </button>
              </div>
              <ul
                class="list-group list-group-flush rounded border border-secondary"
              >
                <li
                  class="list-group-item bg-dark-panel text-light d-flex justify-content-between align-items-center"
                  v-for="p in playerList"
                  :key="p.name"
                >
                  <div>
                    <span class="fw-bold text-white">{{ p.name }}</span>
                    <small class="d-block text-muted"
                      >Cách: {{ p.distance }} lốc | Ping: {{ p.ping }}</small
                    >
                  </div>
                  <button
                    class="btn btn-sm btn-outline-danger fw-bold"
                    @click="executeTask('hunt', p.name)"
                  >
                    <i class="bi bi-crosshair"></i> Săn
                  </button>
                </li>
                <li
                  v-if="playerList.length === 0"
                  class="list-group-item bg-dark-panel text-muted text-center py-3"
                >
                  Không có ai xung quanh.
                </li>
              </ul>
            </div>

            <div>
              <h6 class="text-success fw-bold mb-2">
                <i class="bi bi-pickaxe me-2"></i>Auto Khai Thác
              </h6>
              <div class="input-group input-group-sm mb-2">
                <input
                  type="text"
                  class="form-control custom-input"
                  v-model="mineBlockName"
                  placeholder="vd: oak_log, dirt, stone"
                />
                <button
                  class="btn btn-success fw-bold"
                  @click="executeTask('mine')"
                >
                  Đào Ngay
                </button>
              </div>
              <small class="text-muted"
                >Bot sẽ tự tìm đường đến khối gần nhất và phá nó.</small
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="flex-grow-1 d-flex justify-content-center align-items-center"
    >
      <div class="spinner-border text-info" role="status"></div>
      <span class="ms-3 text-white fw-bold"
        >Đang tải cấu hình chiến thuật...</span
      >
    </div>
  </div>
</template>

<script setup>
// Đã loại bỏ import Sidebar và Header
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import { io } from "socket.io-client";

const route = useRoute();
const router = useRouter();
const API_URL = "http://localhost:5000/api/bots";

const bot = ref(null);
const botStats = ref({ health: 20, food: 20 });
const chatInput = ref("");
const chatLogs = ref([]);
let socket = null;

const isAntiAfk = ref(false);
const mouseCatcher = ref(null);
const isPointerLocked = ref(false);
const botInventory = ref([]);
const activeTab = ref("auto"); // Mặc định mở tab Auto
const playerList = ref([]);
const mineBlockName = ref("");
const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});
const getStatusColor = (status) => {
  return (
    {
      Online: "success",
      Offline: "secondary",
      Connecting: "warning",
      Error: "danger",
    }[status] || "secondary"
  );
};

const fetchBotData = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/${route.params.id}`,
      getAuthHeader(),
    );
    bot.value = response.data;
  } catch (error) {
    Swal.fire("Lỗi!", "Không tìm thấy bot.", "error");
    router.push("/dashboard");
  }
};

const keyMap = {
  KeyW: "forward",
  KeyS: "back",
  KeyA: "left",
  KeyD: "right",
  Space: "jump",
  ShiftLeft: "sneak",
  ControlLeft: "sprint",
};

const handleKeyDown = (e) => {
  if (e.target.tagName === "INPUT") return;
  const control = keyMap[e.code];
  if (control && socket)
    socket.emit("set_control_state", {
      botId: route.params.id,
      control: control,
      state: true,
    });
  if (e.code === "KeyQ" && socket)
    socket.emit("bot_interact", {
      botId: route.params.id,
      action: "left_click",
    });
};

const handleKeyUp = (e) => {
  if (e.target.tagName === "INPUT") return;
  const control = keyMap[e.code];
  if (control && socket)
    socket.emit("set_control_state", {
      botId: route.params.id,
      control: control,
      state: false,
    });
};

const handleMouseClick = (e) => {
  if (!isPointerLocked.value || !socket) return;
  if (e.button === 0)
    socket.emit("bot_interact", {
      botId: route.params.id,
      action: "left_click",
    });
  else if (e.button === 2)
    socket.emit("bot_interact", {
      botId: route.params.id,
      action: "right_click",
    });
};

const handleMouseMove = (e) => {
  if (!isPointerLocked.value || !socket) return;
  socket.emit("mouse_move", {
    botId: route.params.id,
    dx: e.movementX,
    dy: e.movementY,
  });
};

const lockPointer = () => {
  if (mouseCatcher.value) mouseCatcher.value.requestPointerLock();
};

const toggleAntiAfk = () => {
  isAntiAfk.value = !isAntiAfk.value;
  if (socket) {
    socket.emit("toggle_anti_afk", {
      botId: route.params.id,
      enabled: isAntiAfk.value,
    });
    Swal.fire({
      title: isAntiAfk.value ? "Đã Bật Anti-AFK" : "Đã Tắt Anti-AFK",
      toast: true,
      position: "top-end",
      timer: 1500,
      showConfirmButton: false,
      background: "#1e293b",
      color: "#fff",
    });
  }
};

const sendChat = () => {
  if (!chatInput.value.trim() || !socket) return;
  socket.emit("send_chat", {
    botId: route.params.id,
    message: chatInput.value,
  });
  chatInput.value = "";
};

const tossItem = async (item) => {
  if (!socket) return;
  const { value: count } = await Swal.fire({
    title: `Vứt ${item.name}?`,
    text: `Bạn đang có ${item.count} cái.`,
    input: "number",
    inputValue: item.count,
    inputAttributes: { min: 1, max: item.count, step: 1 },
    showCancelButton: true,
    confirmButtonText: "Vứt ra",
    cancelButtonText: "Hủy",
    background: "#1e293b",
    color: "#fff",
  });

  if (count) {
    socket.emit("bot_toss_item", {
      botId: route.params.id,
      type: item.type,
      count: parseInt(count),
    });
    Swal.fire({
      title: "Đã vứt!",
      icon: "success",
      toast: true,
      position: "top-end",
      timer: 1000,
      showConfirmButton: false,
      background: "#1e293b",
      color: "#fff",
    });
  }
};
const getPlayers = () => {
  if (socket) socket.emit("get_players", { botId: route.params.id });
};

// Gửi lệnh Hành động
const executeTask = (taskType, targetName = null) => {
  if (!socket) return;
  socket.emit("bot_task", {
    botId: route.params.id,
    task: taskType,
    target: targetName,
    blockName: mineBlockName.value,
  });
};
onMounted(() => {
  fetchBotData();
  socket = io("http://localhost:5000");
  // Lắng nghe danh sách người chơi
  socket.on("players_list", (data) => {
    if (data.botId === route.params.id) {
      playerList.value = data.players;
    }
  });

  // Lắng nghe log thông báo từ Auto Task
  socket.on("bot_log", (data) => {
    if (data.botId === route.params.id) {
      Swal.fire({
        text: data.msg,
        toast: true,
        position: "top-end",
        timer: 3000,
        showConfirmButton: false,
        background: "#1e293b",
        color: "#fff",
        icon: data.type || "info",
      });
    }
  });
  socket.on("bot_stats", (data) => {
    if (data.botId === route.params.id) {
      botStats.value.health = data.health;
      botStats.value.food = data.food;
    }
  });

  socket.on("bot_chat", (data) => {
    if (data.botId === route.params.id && data.message.trim() !== "") {
      chatLogs.value.push({ message: data.message });
      nextTick(() => {
        const box = document.getElementById("chat-box");
        if (box) box.scrollTop = box.scrollHeight;
      });
    }
  });

  socket.on("bot_inventory", (data) => {
    if (data.botId === route.params.id) {
      botInventory.value = data.inventory;
    }
  });

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);

  document.addEventListener("pointerlockchange", () => {
    isPointerLocked.value = document.pointerLockElement === mouseCatcher.value;
    if (mouseCatcher.value) {
      if (isPointerLocked.value) mouseCatcher.value.classList.add("locked");
      else mouseCatcher.value.classList.remove("locked");
    }
  });
});

onUnmounted(() => {
  if (socket) socket.disconnect();
  window.removeEventListener("keydown", handleKeyDown);
  window.removeEventListener("keyup", handleKeyUp);
});
// Gửi yêu cầu lấy danh sách người chơi
</script>

<style scoped>
/* Không còn phụ thuộc vào Sidebar nên background ôm trọn màn hình */
.bg-dark-main {
  background-color: #0f172a;
}
.bg-dark-panel {
  background-color: #1e293b;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}
.text-gradient {
  background: linear-gradient(90deg, #0ea5e9, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.text-muted-light {
  color: #94a3b8;
}
.custom-input {
  background: #0f172a;
  border: 1px solid #334155;
  color: white;
  padding: 10px;
  border-radius: 8px;
}
.custom-input:focus {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.2);
  color: white;
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
}

.chat-box {
  background-color: rgba(0, 0, 0, 0.4);
  font-family: "Segoe UI", sans-serif;
}
.custom-scroll::-webkit-scrollbar {
  width: 6px;
}
.custom-scroll::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}
.custom-scroll::-webkit-scrollbar-thumb {
  background: #475569;
  border-radius: 4px;
}

/* --- CSS CHO TẤM KÍNH BẮT CHUỘT --- */
.pointer-events-none {
  pointer-events: none;
}
.mouse-catcher {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  background: rgba(15, 23, 42, 0.85);
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: 0.2s;
}
.mouse-catcher.locked {
  background: transparent;
  cursor: none;
}
.overlay-text {
  text-align: center;
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}
.crosshair {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: rgba(255, 255, 255, 0.9);
  font-size: 32px;
  font-weight: 300;
  pointer-events: none;
  text-shadow: 1px 1px 3px black;
}

/* --- CSS CHO TÚI ĐỒ (INVENTORY) --- */
.inventory-container {
  background-color: rgba(0, 0, 0, 0.4);
}
.inventory-slot {
  background-color: #334155;
  border: 2px solid #0f172a;
  border-radius: 6px;
  cursor: pointer;
  transition: 0.2s;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.inventory-slot:hover {
  background-color: #475569;
  border-color: #0ea5e9;
  transform: scale(1.05);
}
.item-icon {
  width: 36px;
  height: 36px;
  image-rendering: pixelated;
}
.item-count {
  position: absolute;
  bottom: 2px;
  right: 5px;
  color: white;
  font-weight: bold;
  font-size: 11px;
  text-shadow:
    1px 1px 0 #000,
    -1px -1px 0 #000,
    1px -1px 0 #000,
    -1px 1px 0 #000;
}
.item-tooltip {
  position: absolute;
  top: -25px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: 0.2s;
}
.inventory-slot:hover .item-tooltip {
  opacity: 1;
}
</style>
