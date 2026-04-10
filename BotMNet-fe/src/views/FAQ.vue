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
        <div class="w-100" style="max-width: 900px">
          <div class="text-center mb-5 mt-3">
            <h2 class="text-white fw-bold">CÂU HỎI THƯỜNG GẶP (FAQ)</h2>
            <p class="text-secondary">
              Tất cả những gì bạn cần biết về hệ thống treo BotMNet.
            </p>
          </div>

          <div class="glass-panel p-4">
            <div
              class="faq-item mb-3"
              v-for="(faq, index) in faqs"
              :key="index"
            >
              <div
                class="faq-question p-3 bg-dark-panel rounded border border-secondary d-flex justify-content-between align-items-center cursor-pointer"
                @click="faq.isOpen = !faq.isOpen"
                :class="{ 'border-info text-info': faq.isOpen }"
              >
                <h6
                  class="mb-0 fw-bold"
                  :class="faq.isOpen ? 'text-info' : 'text-white'"
                >
                  {{ faq.question }}
                </h6>
                <i
                  class="bi fs-5 transition-transform"
                  :class="faq.isOpen ? 'bi-chevron-up' : 'bi-chevron-down'"
                ></i>
              </div>

              <div
                class="faq-answer px-4 py-3 bg-dark rounded-bottom border border-top-0 border-secondary text-secondary"
                v-show="faq.isOpen"
                style="animation: fadeInDown 0.3s ease-out"
              >
                {{ faq.answer }}
              </div>
            </div>
          </div>

          <div class="text-center mt-5">
            <p class="text-secondary">Vẫn chưa tìm thấy câu trả lời?</p>
            <button
              class="btn btn-outline-info fw-bold px-4 py-2"
              @click="$router.push('/support')"
            >
              Liên Hệ Đội Ngũ Hỗ Trợ
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";

// Dữ liệu FAQ tĩnh
const faqs = ref([
  {
    isOpen: true,
    question: "1. Hệ thống BotMNet hoạt động như thế nào?",
    answer:
      "BotMNet là một nền tảng Web cho phép bạn tạo ra các nhân vật Bot ảo, tự động kết nối vào server Minecraft (kể cả Aternos). Bot sẽ giúp giữ server hoạt động 24/7 (Anti-AFK), không bị tự động tắt khi không có người chơi.",
  },
  {
    isOpen: false,
    question: "2. Giao dịch nạp tiền qua QR mất bao lâu?",
    answer:
      "Hệ thống thanh toán của chúng tôi sử dụng Webhook tự động 100%. Thông thường, ngay khi điện thoại bạn báo chuyển khoản thành công, tiền sẽ được cộng vào Web chỉ trong vòng 3 đến 5 giây.",
  },
  {
    isOpen: false,
    question: "3. Bot có bị hệ thống của Aternos phát hiện không?",
    answer:
      "Hệ thống của chúng tôi tích hợp công nghệ Anti-AFK thông minh (tự động xoay người, nhảy, thao tác). Aternos sẽ nhận diện Bot như một người chơi thật đang hoạt động, đảm bảo an toàn tuyệt đối 100%.",
  },
  {
    isOpen: false,
    question: "4. Trí tuệ nhân tạo (AI Task) có thể làm những gì?",
    answer:
      "Bot không chỉ đứng im! Bạn có thể ra lệnh cho Bot tự động tìm đường đến khối khoáng sản gần nhất để đào (Auto-Mine), hoặc bật Radar dò tìm người chơi khác để lao vào tấn công (Auto-PvP) ngay trên bảng điều khiển.",
  },
  {
    isOpen: false,
    question: "5. Nếu gói dịch vụ hết hạn thì chuyện gì xảy ra?",
    answer:
      "Ngay khi gói cước của bạn hết hạn, hệ thống sẽ tự động ngắt kết nối (kick) toàn bộ Bot của bạn khỏi server Minecraft. Bạn sẽ không thể khởi động lại chúng cho đến khi gia hạn gói cước mới.",
  },
]);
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

.cursor-pointer {
  cursor: pointer;
  transition: all 0.2s;
}
.cursor-pointer:hover {
  background-color: rgba(14, 165, 233, 0.1);
  border-color: #0ea5e9 !important;
}
.transition-transform {
  transition: transform 0.3s;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
