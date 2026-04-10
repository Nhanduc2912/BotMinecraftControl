<template>
  <div
    class="home-container bg-dark-main text-white"
    style="min-height: 100vh; overflow-x: hidden"
  >
    <nav class="navbar navbar-expand-lg navbar-dark bg-transparent pt-4 px-5">
      <div class="container-fluid">
        <a class="navbar-brand fw-bold fs-3 text-gradient" href="#"
          ><i class="bi bi-robot me-2"></i>BotMNet</a
        >
        <div class="d-flex gap-3">
          <template v-if="!isLoggedIn">
            <button
              class="btn btn-outline-info fw-bold px-4"
              @click="$router.push('/login')"
            >
              Đăng Nhập
            </button>
            <button
              class="btn btn-glow fw-bold px-4"
              @click="$router.push('/register')"
            >
              Đăng Ký Ngay
            </button>
          </template>
          <template v-else>
            <span class="d-flex align-items-center me-3 fw-bold text-warning">
              <i class="bi bi-person-circle me-2"></i> Chào, {{ username }}!
            </span>
            <button
              class="btn btn-glow fw-bold px-4 shadow-lg"
              @click="$router.push('/dashboard')"
            >
              <i class="bi bi-grid-1x2-fill me-2"></i> Vào Bảng Điều Khiển
            </button>
          </template>
        </div>
      </div>
    </nav>

    <main
      class="container text-center d-flex flex-column justify-content-center"
      style="height: 80vh"
    >
      <h1 class="display-3 fw-bold mb-4">
        Tự Động Hóa Thế Giới <span class="text-gradient">Minecraft</span> Của
        Bạn
      </h1>
      <p class="lead text-muted-light mb-5 mx-auto" style="max-width: 700px">
        Hệ thống điều khiển Bot Minecraft chuyên nghiệp nhất. Treo máy 24/7,
        tích hợp Trí Tuệ Nhân Tạo (AI) tự động đào mỏ, săn người chơi và quản lý
        hòm đồ trực tiếp trên nền tảng Web 3D.
      </p>

      <div>
        <button
          v-if="!isLoggedIn"
          class="btn btn-glow btn-lg fw-bold px-5 py-3 fs-5 shadow-lg"
          @click="$router.push('/register')"
        >
          BẮT ĐẦU DÙNG THỬ MIỄN PHÍ
        </button>
        <button
          v-else
          class="btn btn-glow btn-lg fw-bold px-5 py-3 fs-5 shadow-lg"
          @click="$router.push('/dashboard')"
        >
          QUẢN LÝ ĐỘI QUÂN BOT CỦA BẠN NGAY
        </button>
      </div>

      <div class="row mt-5 pt-5 g-4 text-start">
        <div class="col-md-4">
          <div class="glass-panel p-4 h-100 border-top border-info">
            <i class="bi bi-display fs-1 text-info mb-3 d-block"></i>
            <h5 class="fw-bold">Giao Diện 3D Trực Quan</h5>
            <p class="text-muted-light small">
              Điều khiển bot chạy nhảy, đánh quái ngay trên trình duyệt web mà
              không cần mở game.
            </p>
          </div>
        </div>
        <div class="col-md-4">
          <div class="glass-panel p-4 h-100 border-top border-warning">
            <i
              class="bi bi-lightning-charge-fill fs-1 text-warning mb-3 d-block"
            ></i>
            <h5 class="fw-bold">AI Tự Động Hóa (Auto-Task)</h5>
            <p class="text-muted-light small">
              Chỉ định mục tiêu để Bot tự động tìm đường, tự động khai thác
              khoáng sản và săn người chơi.
            </p>
          </div>
        </div>
        <div class="col-md-4">
          <div class="glass-panel p-4 h-100 border-top border-success">
            <i class="bi bi-shield-check fs-1 text-success mb-3 d-block"></i>
            <h5 class="fw-bold">Treo Máy 24/7 (Anti-AFK)</h5>
            <p class="text-muted-light small">
              Vượt qua mọi rào cản AFK của Aternos. Giữ server của bạn luôn hoạt
              động không bao giờ tắt.
            </p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const isLoggedIn = ref(false);
const username = ref("");

onMounted(() => {
  // Kiểm tra xem trình duyệt có lưu token đăng nhập chưa
  if (localStorage.getItem("token")) {
    isLoggedIn.value = true;
    username.value = localStorage.getItem("username") || "Thủ Lĩnh";
  }
});
</script>

<style scoped>
.bg-dark-main {
  background-color: #0f172a;
}
.text-gradient {
  background: linear-gradient(90deg, #0ea5e9, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.text-muted-light {
  color: #94a3b8;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s;
}
.glass-panel:hover {
  transform: translateY(-5px);
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
  transition: 0.3s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(14, 165, 233, 0.4);
  color: white;
}
</style>
