<template>
  <div class="d-flex w-100 h-100 bg-dark-main">
    <Sidebar />
    <div
      class="content-wrapper flex-grow-1 d-flex flex-column"
      :style="{
        marginLeft: isSidebarCollapsed ? '80px' : '260px',
        transition: 'margin-left 0.3s ease',
      }"
      style="height: 100vh; overflow: hidden"
    >
      <Header />

      <main class="p-4 flex-grow-1 overflow-auto d-flex flex-column">
        <div
          class="d-flex justify-content-between align-items-center mb-3 px-3 py-2 rounded"
          style="
            background-color: rgba(14, 165, 233, 0.1);
            border: 1px solid rgba(14, 165, 233, 0.3);
          "
        >
          <span class="text-info fw-bold small"
            ><i class="bi bi-clock-history me-1"></i> Hạn sử dụng:
            {{ expireText }}</span
          >
          <button
            class="btn btn-sm btn-outline-info py-0"
            @click="$router.push('/store')"
          >
            Gia hạn / Nạp tiền
          </button>
        </div>

        <div class="row g-4 mb-4 flex-shrink-0">
          <div class="col-lg-4">
            <div class="glass-panel p-4 h-100">
              <h5
                class="fw-bold mb-4"
                :class="isEditing ? 'text-warning' : 'text-info'"
              >
                <i class="bi bi-gear-fill me-2" v-if="isEditing"></i>
                <i class="bi bi-plus-circle-fill me-2" v-else></i>
                {{ isEditing ? "CẬP NHẬT BOT" : "KHỞI TẠO BOT MỚI" }}
              </h5>

              <form @submit.prevent="isEditing ? updateBot() : addBot()">
                <div class="mb-3">
                  <label class="form-label text-secondary small fw-bold"
                    >IP SERVER (ATERNOS)</label
                  >
                  <input
                    type="text"
                    class="form-control custom-input"
                    v-model="botForm.ip"
                    placeholder="Ví dụ: KingOfCowsMC.aternos.me:21615"
                    required
                  />
                </div>
                <div class="mb-3">
                  <label class="form-label text-secondary small fw-bold"
                    >TÊN BOT</label
                  >
                  <input
                    type="text"
                    class="form-control custom-input"
                    v-model="botForm.username"
                    placeholder="Nhập tên bot trong game"
                    required
                  />
                </div>
                <div class="mb-4">
                  <label class="form-label text-secondary small fw-bold"
                    >PHIÊN BẢN</label
                  >
                  <input
                    type="text"
                    class="form-control custom-input"
                    v-model="botForm.version"
                    placeholder="Ví dụ: 1.20.4 (Để 'false' nếu muốn tự động)"
                    required
                  />
                </div>
                <div class="d-flex gap-2">
                  <button
                    type="submit"
                    class="btn fw-bold w-100"
                    :class="isEditing ? 'btn-warning text-dark' : 'btn-glow'"
                    :disabled="isActionLoading"
                  >
                    {{ isEditing ? "Lưu Thay Đổi" : "Thêm Bot" }}
                  </button>
                  <button
                    type="button"
                    v-if="isEditing"
                    class="btn btn-outline-secondary"
                    @click="cancelEdit"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div class="col-lg-8">
            <div class="glass-panel p-4 h-100 d-flex flex-column">
              <h5 class="text-white fw-bold mb-4">
                <i class="bi bi-robot me-2"></i>DANH SÁCH BOT HOẠT ĐỘNG
              </h5>
              <div class="table-responsive flex-grow-1 custom-scroll">
                <table
                  class="table table-dark table-hover align-middle custom-table mb-0"
                >
                  <thead>
                    <tr>
                      <th class="text-secondary">TÊN BOT</th>
                      <th class="text-secondary">IP SERVER</th>
                      <th class="text-secondary text-center">TRẠNG THÁI</th>
                      <th class="text-secondary text-end">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(bot, index) in bots" :key="bot._id">
                      <td class="fw-bold text-white">{{ bot.username }}</td>
                      <td class="text-info">{{ bot.ip }}</td>
                      <td class="text-center">
                        <span
                          class="badge rounded-pill status-badge"
                          :class="'bg-' + getStatusColor(bot.status)"
                          >{{ bot.status }}</span
                        >
                      </td>
                      <td class="text-end">
                        <template
                          v-if="
                            bot.status === 'Offline' || bot.status === 'Error'
                          "
                        >
                          <button
                            class="btn btn-sm me-2 fw-bold"
                            :class="
                              cooldowns[bot._id] > 0
                                ? 'btn-secondary'
                                : 'btn-outline-success'
                            "
                            :disabled="cooldowns[bot._id] > 0"
                            @click="startBot(bot._id, index)"
                          >
                            {{
                              cooldowns[bot._id] > 0
                                ? `Đợi ${cooldowns[bot._id]}s`
                                : "Start"
                            }}
                          </button>
                          <button
                            class="btn btn-sm btn-outline-warning me-2 fw-bold"
                            @click="editBot(bot)"
                          >
                            Sửa
                          </button>
                          <button
                            class="btn btn-sm btn-outline-danger fw-bold"
                            @click="deleteBot(bot._id, index)"
                          >
                            Xóa
                          </button>
                        </template>
                        <template v-else>
                          <button
                            class="btn btn-sm btn-info text-white me-2 fw-bold"
                            @click="$router.push(`/control/${bot._id}`)"
                          >
                            Điều khiển
                          </button>
                          <button
                            class="btn btn-sm btn-outline-danger fw-bold"
                            @click="stopBot(bot._id, index)"
                          >
                            Stop
                          </button>
                        </template>
                      </td>
                    </tr>
                    <tr v-if="bots.length === 0">
                      <td colspan="4" class="text-center py-5 text-secondary">
                        Chưa có bot nào. Hãy tạo một bot mới!
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="row flex-grow-1 pb-3">
          <div class="col-12 h-100">
            <div class="terminal-container d-flex flex-column h-100">
              <div
                class="terminal-header d-flex justify-content-between align-items-center"
              >
                <span
                  ><i class="bi bi-terminal-fill me-2"></i>SYSTEM LOGS
                  (REAL-TIME)</span
                >
                <button
                  class="btn btn-sm btn-outline-secondary py-0"
                  @click="terminalLogs = []"
                >
                  Xóa Console
                </button>
              </div>
              <div
                class="terminal-body flex-grow-1 custom-scroll"
                id="terminal-box"
              >
                <div
                  v-for="(log, idx) in terminalLogs"
                  :key="idx"
                  class="log-line"
                >
                  <span class="log-time">[{{ log.time }}]</span>
                  <span class="log-bot">[{{ log.bot }}]</span>
                  <span class="log-msg" :class="log.type">{{ log.msg }}</span>
                </div>
                <div
                  v-if="terminalLogs.length === 0"
                  class="text-secondary mt-2"
                >
                  <span class="blink">_</span> Hệ thống đang chờ sự kiện...
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import { io } from "socket.io-client";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";
const router = useRouter();
const API_URL = "http://localhost:5000/api/bots";

const botForm = ref({ ip: "", username: "", version: "" });
const isEditing = ref(false);
const editingId = ref(null);
const isActionLoading = ref(false);

const bots = ref([]);
const cooldowns = ref({});
let timerInterval = null;

const terminalLogs = ref([]);
let socket = null;

// Biến lưu thời gian hiển thị
const expireText = ref("Đang kiểm tra...");

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const getStatusColor = (status) => {
  const colors = {
    Online: "success",
    Offline: "secondary",
    Connecting: "warning",
    Error: "danger",
  };
  return colors[status] || "secondary";
};

// [HỆ THỐNG KHÓA CỬA] Kiểm tra xem còn hạn không, hết hạn thì đuổi ra Store
const checkSubscriptionAndFetchBots = async () => {
  try {
    // Gọi API lấy thông tin ví tiền
    const res = await axios.get(
      "http://localhost:5000/api/auth/me",
      getAuthHeader(),
    );

    // Nếu là admin thì không lo hết hạn
    if (res.data.role === "admin") {
      expireText.value = "Vô cực (Quyền Admin)";
      fetchBots();
      return;
    }

    // Nếu chưa từng mua, hoặc hạn < hiện tại => Hết hạn!
    if (!res.data.expireAt || new Date(res.data.expireAt) < new Date()) {
      Swal.fire({
        title: "Tài khoản hết hạn!",
        text: "Vui lòng mua gói cước mới để truy cập Bảng Điều Khiển.",
        icon: "error",
        background: "#1e293b",
        color: "#fff",
        confirmButtonText: "Đến Cửa Hàng",
      }).then(() => {
        router.push("/store");
      });
    } else {
      // Nếu còn hạn, tính ra ngày giờ
      expireText.value = new Date(res.data.expireAt).toLocaleString("vi-VN");
      fetchBots(); // Tải danh sách bot
    }
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      router.push("/login");
    }
  }
};

const fetchBots = async () => {
  try {
    const response = await axios.get(API_URL, getAuthHeader());
    bots.value = response.data;
  } catch (error) {}
};

onMounted(() => {
  // Thay vì gọi fetchBots, ta gọi hàm kiểm tra thời gian trước
  checkSubscriptionAndFetchBots();

  socket = io("http://localhost:5000");
  socket.on("connect", () => {
    terminalLogs.value.push({
      time: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
      bot: "System",
      msg: "Kết nối Terminal thành công!",
      type: "success",
    });
  });
  socket.on("bot_log", (data) => {
    terminalLogs.value.push({
      time: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
      bot: data.bot,
      msg: data.msg,
      type: data.type,
    });
    nextTick(() => {
      const box = document.getElementById("terminal-box");
      if (box) box.scrollTop = box.scrollHeight;
    });
  });
});

onUnmounted(() => {
  clearInterval(timerInterval);
  if (socket) socket.disconnect();
});

// CÁC HÀM CRUD BOT GIỮ NGUYÊN 100% CỦA BẠN
const addBot = async () => {
  isActionLoading.value = true;
  try {
    const response = await axios.post(API_URL, botForm.value, getAuthHeader());
    bots.value.unshift(response.data);
    botForm.value = { ip: "", username: "", version: "" };
    Swal.fire({
      title: "Thành công!",
      text: "Đã thêm bot.",
      icon: "success",
      background: "#1e293b",
      color: "#fff",
      timer: 1500,
      showConfirmButton: false,
    });
  } catch (error) {
    Swal.fire(
      "Lỗi!",
      error.response?.data?.message || "Không thể thêm bot.",
      "error",
    );
  } finally {
    isActionLoading.value = false;
  }
};

const editBot = (bot) => {
  isEditing.value = true;
  editingId.value = bot._id;
  botForm.value = { ip: bot.ip, username: bot.username, version: bot.version };
};
const cancelEdit = () => {
  isEditing.value = false;
  editingId.value = null;
  botForm.value = { ip: "", username: "", version: "" };
};

const updateBot = async () => {
  isActionLoading.value = true;
  try {
    const response = await axios.put(
      `${API_URL}/${editingId.value}`,
      botForm.value,
      getAuthHeader(),
    );
    const index = bots.value.findIndex((b) => b._id === editingId.value);
    if (index !== -1) bots.value[index] = response.data.bot;
    cancelEdit();
    Swal.fire({
      title: "Đã cập nhật!",
      icon: "success",
      background: "#1e293b",
      color: "#fff",
      timer: 1500,
      showConfirmButton: false,
    });
  } catch (error) {
    Swal.fire(
      "Lỗi!",
      error.response?.data?.message || "Không thể cập nhật.",
      "error",
    );
  } finally {
    isActionLoading.value = false;
  }
};

const startBot = async (id, index) => {
  if (cooldowns.value[id] > 0) return;
  if (isEditing.value && editingId.value === id) cancelEdit();
  try {
    bots.value[index].status = "Connecting";
    await axios.post(`${API_URL}/${id}/start`, {}, getAuthHeader());
    setTimeout(fetchBots, 4000);
  } catch (error) {
    bots.value[index].status = "Offline";
  }
};

const stopBot = async (id, index) => {
  try {
    bots.value[index].status = "Offline";
    startCountdown(id);
    await axios.post(`${API_URL}/${id}/stop`, {}, getAuthHeader());
    setTimeout(fetchBots, 2000);
  } catch (error) {}
};

const startCountdown = (id) => {
  cooldowns.value[id] = 50;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (cooldowns.value[id] > 0) cooldowns.value[id]--;
    else delete cooldowns.value[id];
  }, 1000);
};

const deleteBot = (id, index) => {
  Swal.fire({
    title: "Xóa bot này?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Đồng ý",
    background: "#1e293b",
    color: "#fff",
  }).then(async (result) => {
    if (result.isConfirmed) {
      await axios.delete(`${API_URL}/${id}`, getAuthHeader());
      bots.value.splice(index, 1);
    }
  });
};
</script>

<style scoped>
/* TOÀN BỘ CSS CŨ CỦA BẠN GIỮ NGUYÊN */
.bg-dark-main {
  background-color: #0f172a;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}
.custom-input {
  background: #0f172a;
  border: 1px solid #334155;
  color: white;
  padding: 10px;
  border-radius: 8px;
}
.custom-input:focus {
  background: #0f172a;
  border-color: #0ea5e9;
  box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.2);
  color: white;
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
  transition: 0.3s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(14, 165, 233, 0.4);
  color: white;
}
.custom-table th {
  background-color: rgba(15, 23, 42, 0.6);
  border-bottom: 2px solid #334155;
  padding: 12px;
}
.custom-table td {
  background-color: transparent;
  border-bottom: 1px solid #334155;
  padding: 12px;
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
.terminal-container {
  background-color: #050505;
  border: 1px solid #334155;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.5);
  min-height: 250px;
}
.terminal-header {
  background-color: #1e293b;
  padding: 8px 15px;
  border-bottom: 1px solid #334155;
  color: #94a3b8;
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 1px;
}
.terminal-body {
  padding: 15px;
  font-family: "Consolas", "Courier New", monospace;
  font-size: 14px;
  line-height: 1.6;
}
.log-line {
  margin-bottom: 4px;
}
.log-time {
  color: #64748b;
}
.log-bot {
  color: #0ea5e9;
  font-weight: bold;
  margin-left: 5px;
  margin-right: 8px;
}
.log-msg.success {
  color: #10b981;
}
.log-msg.danger {
  color: #ef4444;
}
.log-msg.warning {
  color: #f59e0b;
}
.log-msg.info {
  color: #f8fafc;
}
.blink {
  animation: blinker 1s linear infinite;
  font-weight: bold;
}
@keyframes blinker {
  50% {
    opacity: 0;
  }
}
.content-wrapper {
  margin-left: 250px;
}
</style>
