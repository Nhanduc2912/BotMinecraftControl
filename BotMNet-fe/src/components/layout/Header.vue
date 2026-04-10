<template>
  <header
    class="header-container px-4 d-flex justify-content-between align-items-center border-bottom border-secondary"
  >
    <div class="d-flex align-items-center gap-3">
      <button class="btn btn-link text-white p-0 fs-4" @click="toggleSidebar">
        <i class="bi bi-list"></i>
      </button>
      <button
        class="btn btn-sm btn-outline-secondary"
        @click="$router.push('/')"
        title="Trang chủ"
      >
        <i class="bi bi-house-door-fill"></i>
      </button>
    </div>

    <div class="d-flex align-items-center gap-4">
      <div
        class="d-none d-md-flex align-items-center bg-dark-panel border border-secondary rounded-pill p-1 pe-3"
      >
        <button
          class="btn btn-sm btn-success rounded-pill fw-bold py-1 px-3 me-2 shadow-sm"
          @click="$router.push('/topup')"
        >
          <i class="bi bi-plus-lg me-1"></i> Nạp Tiền
        </button>
        <span class="text-success fw-bold fs-6"
          >{{ balance.toLocaleString("vi-VN") }} ₫</span
        >
      </div>

      <button
        class="btn btn-sm btn-glow fw-bold px-3 d-none d-sm-block"
        @click="$router.push('/store')"
      >
        <i class="bi bi-shop me-1"></i> Mua Gói Thuê Bot
      </button>

      <div class="position-relative" id="profile-dropdown-container">
        <div
          class="user-profile d-flex align-items-center gap-2 cursor-pointer p-1 rounded transition-hover"
          @click="toggleDropdown"
        >
          <div class="text-end d-none d-md-block">
            <div class="text-white fw-bold lh-1">{{ username }}</div>
            <small class="text-info" style="font-size: 0.7rem">{{
              role === "admin" ? "Quản Trị Viên" : "Thành viên"
            }}</small>
          </div>
          <img
            :src="`https://ui-avatars.com/api/?name=${username}&background=0D8ABC&color=fff`"
            class="rounded-circle border border-info"
            width="40"
            height="40"
            alt="Avatar"
          />
        </div>

        <div
          v-if="showDropdown"
          class="dropdown-menu-custom glass-panel py-2 mt-2 position-absolute end-0 shadow-lg"
        >
          <div class="px-3 py-2 border-bottom border-secondary mb-2 d-md-none">
            <strong class="text-white d-block">{{ username }}</strong>
            <span class="text-success fw-bold"
              >{{ balance.toLocaleString("vi-VN") }} ₫</span
            >
          </div>

          <div
            class="dropdown-item text-light px-3 py-2 cursor-pointer"
            @click="navigateAndClose('/profile')"
          >
            <i class="bi bi-person me-2"></i> Tài khoản của tôi
          </div>
          <div
            class="dropdown-item text-light px-3 py-2 cursor-pointer"
            @click="navigateAndClose('/my-plan')"
          >
            <i class="bi bi-star me-2"></i> Gói đang sử dụng
          </div>
          <div
            class="dropdown-item text-light px-3 py-2 cursor-pointer"
            @click="navigateAndClose('/history')"
          >
            <i class="bi bi-clock-history me-2"></i> Lịch sử giao dịch
          </div>

          <div class="border-top border-secondary my-2"></div>
          <button
            class="dropdown-item text-danger px-3 py-2 fw-bold w-100 text-start"
            @click="logout"
          >
            <i class="bi bi-box-arrow-right me-2"></i> Đăng xuất
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import { toggleSidebar } from "../../store/layout.js";

const router = useRouter();
const username = ref("Đang tải...");
const balance = ref(0);
const role = ref("user");
const showDropdown = ref(false);

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const fetchUserData = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/api/auth/me",
      getAuthHeader(),
    );
    username.value = res.data.username;
    balance.value = res.data.balance || 0;
    role.value = res.data.role;
  } catch (error) {
    console.log("Chưa đăng nhập");
  }
};

// Bật/tắt dropdown
const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

// Hàm chuyển trang và tự động đóng dropdown
const navigateAndClose = (path) => {
  showDropdown.value = false;
  router.push(path);
};

// Đóng dropdown khi click ra ngoài vùng Header
const handleClickOutside = (event) => {
  const container = document.getElementById("profile-dropdown-container");
  if (container && !container.contains(event.target)) {
    showDropdown.value = false;
  }
};

// Chức năng Đăng Xuất (Xóa token, báo cáo, và chuyển về trang chủ)
const logout = () => {
  showDropdown.value = false;
  Swal.fire({
    title: "Đang đăng xuất...",
    timer: 1000,
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
    background: "#1e293b",
    color: "#fff",
  }).then(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "/"; // Bắt buộc Load lại trang để xóa cache 100%
  });
};

onMounted(() => {
  fetchUserData();
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<style scoped>
.header-container {
  height: 70px;
  background-color: #0f172a;
  flex-shrink: 0;
  z-index: 99;
}
.bg-dark-panel {
  background-color: #1e293b;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
}
.cursor-pointer {
  cursor: pointer;
}
.transition-hover:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dropdown-menu-custom {
  width: 220px;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}
.dropdown-item {
  display: block;
  transition: 0.2s;
  background: transparent;
  border: none;
  outline: none;
}
.dropdown-item:hover {
  background-color: rgba(14, 165, 233, 0.1);
  color: #0ea5e9 !important;
}

@keyframes fadeIn {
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
