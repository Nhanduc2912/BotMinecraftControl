<template>
  <div class="auth-wrapper d-flex justify-content-center align-items-center">
    <div class="glass-card p-5">
      <div class="text-center mb-4">
        <h2 class="fw-bold text-gradient">QUÊN MẬT KHẨU</h2>
        <p class="text-muted-light">
          {{
            step === 1
              ? "Nhập email để nhận mã khôi phục"
              : "Tạo lại mật khẩu mới"
          }}
        </p>
      </div>

      <form v-if="step === 1" @submit.prevent="handleSendOTP">
        <div class="mb-4">
          <label class="form-label text-light small fw-bold"
            >EMAIL ĐĂNG KÝ CỦA BẠN</label
          >
          <input
            type="email"
            class="form-control custom-input"
            v-model="resetData.email"
            placeholder="example@gmail.com"
            required
          />
        </div>

        <button
          type="submit"
          class="btn btn-glow w-100 fw-bold py-2"
          :disabled="isLoading"
        >
          <span
            v-if="isLoading"
            class="spinner-border spinner-border-sm me-2"
          ></span>
          {{ isLoading ? "ĐANG GỬI MÃ..." : "GỬI MÃ OTP" }}
        </button>
      </form>

      <form v-else @submit.prevent="handleVerifyAndReset">
        <div class="alert alert-info small text-center mb-4">
          Mã xác nhận 6 số đã được gửi đến <br /><b>{{ resetData.email }}</b>
        </div>

        <div class="mb-3">
          <label class="form-label text-light small fw-bold d-block text-center"
            >NHẬP MÃ OTP</label
          >
          <input
            type="text"
            class="form-control custom-input text-center fs-4 letter-spacing-2"
            v-model="userInputOtp"
            placeholder="------"
            maxlength="6"
            required
          />
        </div>

        <div class="text-center mb-4">
          <button
            type="button"
            class="btn btn-link text-decoration-none fw-bold p-0"
            :class="resendTimer > 0 ? 'text-muted' : 'text-info hover-glow'"
            :disabled="resendTimer > 0 || isLoading"
            @click="handleResendOTP"
          >
            {{
              isLoading
                ? "Đang gửi..."
                : resendTimer > 0
                  ? `Gửi lại mã sau ${formatTime(resendTimer)}`
                  : "Gửi lại mã OTP"
            }}
          </button>
        </div>

        <div class="mb-3 position-relative">
          <label class="form-label text-light small fw-bold"
            >MẬT KHẨU MỚI</label
          >
          <input
            :type="showPassword ? 'text' : 'password'"
            class="form-control custom-input"
            v-model="resetData.newPassword"
            placeholder="••••••••"
            required
          />
          <i
            :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
            class="eye-icon"
            @click="showPassword = !showPassword"
          ></i>
        </div>

        <div class="mb-4 position-relative">
          <label class="form-label text-light small fw-bold"
            >XÁC NHẬN MẬT KHẨU MỚI</label
          >
          <input
            :type="showConfirmPassword ? 'text' : 'password'"
            class="form-control custom-input"
            v-model="resetData.confirmPassword"
            placeholder="••••••••"
            required
          />
          <i
            :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
            class="eye-icon"
            @click="showConfirmPassword = !showConfirmPassword"
          ></i>
        </div>

        <button
          type="submit"
          class="btn btn-glow w-100 fw-bold py-2 mb-3"
          :disabled="isLoading"
        >
          <span
            v-if="isLoading"
            class="spinner-border spinner-border-sm me-2"
          ></span>
          LƯU MẬT KHẨU MỚI
        </button>
        <button
          type="button"
          class="btn btn-outline-secondary w-100 fw-bold py-2 custom-btn-back"
          @click="step = 1"
        >
          Nhập lại Email
        </button>
      </form>

      <div class="text-center mt-4" v-if="step === 1">
        <span class="text-muted-light">Nhớ ra mật khẩu rồi? </span>
        <router-link
          to="/login"
          class="text-info text-decoration-none fw-bold hover-glow"
          >Đăng nhập</router-link
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import emailjs from "@emailjs/browser";

const router = useRouter();

const step = ref(1);
const isLoading = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);

const resetData = ref({ email: "", newPassword: "", confirmPassword: "" });
const generatedOtp = ref("");
const userInputOtp = ref("");

const resendTimer = ref(0);
let timerInterval = null;

const API_URL = "http://localhost:5000/api/auth/reset-password"; // Đường dẫn API mới

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const startResendTimer = () => {
  resendTimer.value = 180;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (resendTimer.value > 0) resendTimer.value--;
    else clearInterval(timerInterval);
  }, 1000);
};

onUnmounted(() => {
  clearInterval(timerInterval);
});

// ==========================================
// 1. GỬI MÃ OTP LẦN ĐẦU
// ==========================================
const handleSendOTP = async () => {
  isLoading.value = true;
  generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    await emailjs.send(
      "service_65xya5u",
      "template_a63e1vv",
      {
        to_email: resetData.value.email,
        to_name: "Thành viên BotMNet", // Do quên mật khẩu chỉ có email, ta đặt tên chung chung
        otp_code: generatedOtp.value,
      },
      "Zjm65dyIcuEbthcT3",
    );

    step.value = 2;
    isLoading.value = false;
    startResendTimer();
  } catch (error) {
    isLoading.value = false;
    Swal.fire({
      title: "Lỗi gửi mail!",
      text: "Vui lòng kiểm tra lại địa chỉ Email.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  }
};

// ==========================================
// 2. GỬI LẠI MÃ OTP
// ==========================================
const handleResendOTP = async () => {
  if (resendTimer.value > 0) return;
  isLoading.value = true;
  generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    await emailjs.send(
      "service_65xya5u",
      "template_a63e1vv",
      {
        to_email: resetData.value.email,
        to_name: "Thành viên BotMNet",
        otp_code: generatedOtp.value,
      },
      "Zjm65dyIcuEbthcT3",
    );

    isLoading.value = false;
    startResendTimer();
    Swal.fire({
      title: "Đã gửi lại!",
      text: "Vui lòng kiểm tra lại hòm thư.",
      icon: "success",
      background: "#1e293b",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
  } catch (error) {
    isLoading.value = false;
    Swal.fire({
      title: "Lỗi!",
      text: "Không thể gửi lại mã lúc này.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  }
};

// ==========================================
// 3. XÁC THỰC OTP & LƯU MẬT KHẨU MỚI
// ==========================================
const handleVerifyAndReset = async () => {
  // Kiểm tra OTP
  if (userInputOtp.value !== generatedOtp.value) {
    return Swal.fire({
      title: "Mã OTP sai!",
      text: "Vui lòng kiểm tra lại mã trong Email.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  }

  // Kiểm tra mật khẩu khớp nhau
  if (resetData.value.newPassword !== resetData.value.confirmPassword) {
    return Swal.fire({
      title: "Lỗi!",
      text: "Mật khẩu xác nhận không khớp!",
      icon: "warning",
      background: "#1e293b",
      color: "#fff",
    });
  }

  isLoading.value = true;

  try {
    // Gọi API lưu mật khẩu mới
    const response = await axios.post(API_URL, {
      email: resetData.value.email,
      newPassword: resetData.value.newPassword,
    });

    isLoading.value = false;
    Swal.fire({
      title: "Thành công!",
      text: "Đổi mật khẩu thành công. Đang chuyển hướng...",
      icon: "success",
      background: "#1e293b",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
    router.push("/login");
  } catch (error) {
    isLoading.value = false;
    Swal.fire({
      title: "Thất bại!",
      text: error.response?.data?.message || "Email này chưa được đăng ký.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  }
};
</script>

<style scoped>
.auth-wrapper {
  min-height: 100vh;
  background-color: #0f172a;
}
.glass-card {
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  width: 100%;
  max-width: 420px;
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
  color: white;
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
.letter-spacing-2 {
  letter-spacing: 0.5rem;
}
.custom-btn-back {
  border-color: #334155;
  color: #94a3b8;
  border-radius: 10px;
}
.custom-btn-back:hover {
  background: #334155;
  color: white;
}
</style>
