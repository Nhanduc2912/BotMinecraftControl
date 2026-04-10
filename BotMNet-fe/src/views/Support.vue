<template>
  <div class="d-flex w-100 h-100 bg-dark-main position-relative">
    <Sidebar />
    <div
      class="content-wrapper flex-grow-1 d-flex flex-column"
      :style="{
        marginLeft: isSidebarCollapsed ? '80px' : '260px',
        transition: 'margin-left 0.3s ease',
      }"
      style="height: 100vh; overflow: auto"
    >
      <Header />

      <main class="p-4 d-flex justify-content-center">
        <div class="w-100" style="max-width: 1000px">
          <h4 class="text-white fw-bold mb-4 mt-2">
            <i class="bi bi-headset text-success me-2"></i> TRUNG TÂM HỖ TRỢ
          </h4>

          <div
            class="glass-panel p-4 h-100 d-flex flex-column border-top border-success border-3 shadow-lg"
          >
            <h5 class="text-white fw-bold mb-4">Cần hỗ trợ trực tiếp?</h5>
            <p class="text-secondary mb-4">
              Đội ngũ Admin (Đức) luôn sẵn sàng giải đáp thắc mắc của bạn 24/7.
              Vui lòng chọn một trong các kênh dưới đây:
            </p>

            <div
              class="contact-card bg-dark-panel p-3 rounded border border-secondary mb-3 d-flex align-items-center cursor-pointer transition-hover"
            >
              <i class="bi bi-discord text-primary fs-2 me-3"></i>
              <div>
                <strong class="text-white d-block">Tham gia Discord</strong>
                <small class="text-secondary">Server cộng đồng BotMNet</small>
              </div>
            </div>

            <div
              class="contact-card bg-dark-panel p-3 rounded border border-secondary mb-3 d-flex align-items-center cursor-pointer transition-hover"
            >
              <i class="bi bi-chat-dots-fill text-info fs-2 me-3"></i>
              <div>
                <strong class="text-white d-block">Chat Zalo Admin</strong>
                <small class="text-secondary">09xx.xxx.xxx (Đức)</small>
              </div>
            </div>

            <div
              class="contact-card bg-dark-panel p-3 rounded border border-secondary d-flex align-items-center cursor-pointer transition-hover"
            >
              <i class="bi bi-envelope-at-fill text-danger fs-2 me-3"></i>
              <div>
                <strong class="text-white d-block">Gửi Email Hỗ Trợ</strong>
                <small class="text-secondary">support@botmnet.vn</small>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Swal from "sweetalert2";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";

const ticketForm = ref({ topic: "", message: "" });
const isSending = ref(false);

const submitTicket = () => {
  isSending.value = true;

  // Giả lập gửi API mất 1.5 giây
  setTimeout(() => {
    isSending.value = false;
    Swal.fire({
      title: "Đã gửi yêu cầu!",
      text: "Đội ngũ Admin đã nhận được Ticket của bạn. Chúng tôi sẽ phản hồi qua Email trong vòng 24h.",
      icon: "success",
      background: "#1e293b",
      color: "#fff",
    });
    ticketForm.value = { topic: "", message: "" };
  }, 1500);
};
</script>

<style scoped>
.bg-dark-main {
  background-color: #0f172a;
}
.bg-dark-panel {
  background-color: #1e293b;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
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
  background: #0f172a;
  color: white;
}

.btn-glow {
  background: linear-gradient(90deg, #10b981, #059669);
  color: white;
  border: none;
  transition: 0.3s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.4);
}

.cursor-pointer {
  cursor: pointer;
}
.transition-hover {
  transition: all 0.2s ease;
}
.transition-hover:hover {
  border-color: #0ea5e9 !important;
  transform: translateX(5px);
  background-color: rgba(14, 165, 233, 0.05) !important;
}
</style>
