<template>
  <div class="auth-wrapper d-flex justify-content-center align-items-center">
    <div class="glass-card p-5">
      <div class="text-center mb-4">
        <h2 class="fw-bold text-gradient">MC BOT PANEL</h2>
        <p class="text-muted-light">Đăng nhập để điều khiển hệ thống</p>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="mb-4">
          <label class="form-label text-light small fw-bold"
            >TÀI KHOẢN HOẶC EMAIL</label
          >
          <input
            type="text"
            class="form-control custom-input"
            v-model="loginData.username"
            placeholder="Nhập tên hoặc email"
            required
          />
        </div>

        <div class="mb-4 position-relative">
          <label class="form-label text-light small fw-bold">MẬT KHẨU</label>
          <input
            :type="showPassword ? 'text' : 'password'"
            class="form-control custom-input"
            v-model="loginData.password"
            placeholder="••••••••"
            required
          />
          <i
            :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
            class="eye-icon"
            @click="showPassword = !showPassword"
          ></i>
        </div>
        <router-link
          to="/forgot-password"
          class="text-info small fw-bold text-decoration-none hover-glow"
        >
          Quên mật khẩu?
        </router-link>
        <button
          type="submit"
          class="btn btn-glow w-100 fw-bold py-2 mb-3"
          :disabled="isLoading"
        >
          {{ isLoading ? "Đang xác thực..." : "ĐĂNG NHẬP" }}
        </button>
      </form>

      <div class="text-center mt-3">
        <span class="text-muted-light">Chưa có tài khoản? </span>
        <router-link
          to="/register"
          class="text-info text-decoration-none fw-bold hover-glow"
          >Đăng ký ngay</router-link
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

const router = useRouter();

// Biến trạng thái
const showPassword = ref(false);
const isLoading = ref(false);

// BIẾN LƯU DỮ LIỆU ĐĂNG NHẬP
const loginData = ref({
  username: "",
  password: "",
});

const API_URL = "http://localhost:5000/api/auth/login";

const handleLogin = async () => {
  isLoading.value = true;
  try {
    const response = await axios.post(API_URL, {
      username: loginData.value.username,
      password: loginData.value.password,
    });

    // Lưu Token vào trình duyệt
    // Lưu Token vào trình duyệt
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("username", response.data.username);
    localStorage.setItem("role", response.data.role); // <--- THÊM DÒNG NÀY ĐỂ VUE BIẾT AI LÀ ADMIN

    Swal.fire({
      title: "Thành công!",
      text: `Chào mừng ${response.data.username} quay trở lại.`,
      icon: "success",
      background: "#1e293b",
      color: "#fff",
      timer: 1500,
      showConfirmButton: false,
    });

    // Đẩy vào Dashboard
    router.push("/dashboard");
  } catch (error) {
    Swal.fire({
      title: "Lỗi đăng nhập!",
      text: error.response?.data?.message || "Sai tài khoản hoặc mật khẩu.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* CSS giữ nguyên phong cách xịn sò */
.auth-wrapper {
  min-height: 80vh;
}
.glass-card {
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}
.text-gradient {
  background: linear-gradient(90deg, #10b981, #3b82f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.text-muted-light {
  color: #94a3b8;
}
.custom-input {
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid #334155;
  color: white;
  padding: 12px;
  border-radius: 10px;
}
.custom-input:focus {
  background: rgba(15, 23, 42, 0.9);
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
  color: white;
}
.btn-glow {
  background: linear-gradient(90deg, #10b981, #059669);
  color: white;
  border: none;
  border-radius: 10px;
  transition: all 0.3s ease;
}
.btn-glow:hover {
  box-shadow: 0 0 15px rgba(16, 185, 129, 0.5);
  transform: translateY(-2px);
}
.hover-glow:hover {
  text-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
}

.position-relative {
  position: relative;
}
.eye-icon {
  position: absolute;
  right: 15px;
  top: 38px;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1.2rem;
  transition: 0.2s;
}
.eye-icon:hover {
  color: #10b981;
}
</style>
