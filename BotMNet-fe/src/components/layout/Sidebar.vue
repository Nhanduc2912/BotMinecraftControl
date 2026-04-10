<template>
  <aside :class="['sidebar-container', { collapsed: isSidebarCollapsed }]">
    <div
      class="logo-area d-flex align-items-center justify-content-center border-bottom border-secondary"
    >
      <i class="bi bi-robot text-info fs-3"></i>
      <span
        v-if="!isSidebarCollapsed"
        class="ms-2 fw-bold text-white fs-5 text-gradient"
        >BotMNet</span
      >
    </div>

    <div class="menu-area custom-scroll overflow-auto flex-grow-1 py-3">
      <router-link to="/" class="menu-item mb-2 text-warning">
        <i class="bi bi-house-door-fill"></i>
        <span v-if="!isSidebarCollapsed">Trang Chủ (Home)</span>
      </router-link>

      <div class="menu-category" v-if="!isSidebarCollapsed">HỆ THỐNG</div>
      <div v-else class="menu-category-collapsed"></div>

      <router-link to="/dashboard" class="menu-item">
        <i class="bi bi-grid-1x2-fill"></i>
        <span v-if="!isSidebarCollapsed">Quản Lý Bot</span>
      </router-link>
      <router-link to="/store" class="menu-item">
        <i class="bi bi-shop"></i>
        <span v-if="!isSidebarCollapsed">Cửa Hàng Gói</span>
      </router-link>

      <div class="menu-category mt-3" v-if="!isSidebarCollapsed">TÀI CHÍNH</div>
      <div v-else class="menu-category-collapsed mt-3"></div>

      <router-link to="/topup" class="menu-item text-success">
        <i class="bi bi-qr-code-scan"></i>
        <span v-if="!isSidebarCollapsed">Nạp Tiền</span>
      </router-link>
      <router-link to="/history" class="menu-item">
        <i class="bi bi-clock-history"></i>
        <span v-if="!isSidebarCollapsed">Lịch Sử Nạp</span>
      </router-link>
      <router-link to="/my-plan" class="menu-item">
        <i class="bi bi-star-fill text-warning"></i>
        <span v-if="!isSidebarCollapsed">Gói Đang Dùng</span>
      </router-link>

      <div class="menu-category mt-3" v-if="!isSidebarCollapsed">
        CÁ NHÂN & HỖ TRỢ
      </div>
      <div v-else class="menu-category-collapsed mt-3"></div>

      <router-link to="/profile" class="menu-item">
        <i class="bi bi-person-circle"></i>
        <span v-if="!isSidebarCollapsed">Tài Khoản</span>
      </router-link>
      <router-link to="/faq" class="menu-item">
        <i class="bi bi-question-circle"></i>
        <span v-if="!isSidebarCollapsed">Hỏi Đáp (FAQ)</span>
      </router-link>
      <router-link to="/support" class="menu-item">
        <i class="bi bi-headset"></i>
        <span v-if="!isSidebarCollapsed">Liên Hệ Hỗ Trợ</span>
      </router-link>

      <template v-if="userRole === 'admin'">
        <router-link
          to="/admin"
          class="menu-item mt-4 border-top border-secondary pt-3"
        >
          <i class="bi bi-shield-lock text-danger"></i>
          <span v-if="!isSidebarCollapsed" class="text-danger fw-bold"
            >Admin Panel</span
          >
        </router-link>
      </template>
    </div>
  </aside>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { isSidebarCollapsed } from "../../store/layout.js";

const userRole = ref("user"); // Mặc định là user thường

const fetchUserRole = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await axios.get("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    userRole.value = res.data.role; // Lấy quyền Admin hay User từ Backend
  } catch (error) {
    console.error("Lỗi check phân quyền Sidebar");
  }
};

onMounted(() => {
  fetchUserRole();
});
</script>

<style scoped>
.sidebar-container {
  width: 260px;
  height: 100vh;
  background-color: #0f172a;
  border-right: 1px solid #334155;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
}
.sidebar-container.collapsed {
  width: 80px;
}
.logo-area {
  height: 70px;
  flex-shrink: 0;
}
.text-gradient {
  background: linear-gradient(90deg, #0ea5e9, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.menu-category {
  color: #64748b;
  font-size: 0.75rem;
  font-weight: bold;
  padding: 0 20px;
  margin-bottom: 8px;
  letter-spacing: 1px;
}
.menu-category-collapsed {
  height: 1px;
  background: #334155;
  margin: 10px 20px;
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #cbd5e1;
  text-decoration: none;
  transition: 0.2s;
  white-space: nowrap;
  overflow: hidden;
}
.menu-item i {
  font-size: 1.25rem;
  min-width: 35px;
  text-align: center;
  margin-right: 10px;
}
.collapsed .menu-item {
  justify-content: center;
  padding: 15px 0;
}
.collapsed .menu-item i {
  margin-right: 0;
  font-size: 1.5rem;
}
.menu-item:hover,
.router-link-active {
  background-color: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
  border-right: 4px solid #0ea5e9;
}
.custom-scroll::-webkit-scrollbar {
  width: 4px;
}
.custom-scroll::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 4px;
}
</style>
