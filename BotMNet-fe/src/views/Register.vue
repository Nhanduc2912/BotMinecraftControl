<template>
  <div class="auth-wrapper d-flex justify-content-center align-items-center">
    <div class="glass-card p-5">
      <div class="text-center mb-4">
        <h2 class="fw-bold text-gradient">TẠO TÀI KHOẢN MỚI</h2>
        <p class="text-muted-light">
          {{
            step === 1
              ? "Gia nhập hệ thống quản lý Bot"
              : "Xác thực Email của bạn"
          }}
        </p>
      </div>

      <form v-if="step === 1" @submit.prevent="handleSendOTP">
        <div class="mb-3">
          <label class="form-label text-light small fw-bold">TÀI KHOẢN</label>
          <input
            type="text"
            class="form-control custom-input"
            v-model="registerData.username"
            placeholder="Tên đăng nhập"
            required
          />
        </div>

        <div class="mb-3">
          <label class="form-label text-light small fw-bold">EMAIL</label>
          <input
            type="email"
            class="form-control custom-input"
            v-model="registerData.email"
            placeholder="example@gmail.com"
            required
          />
        </div>

        <div class="mb-3 position-relative">
          <label class="form-label text-light small fw-bold">MẬT KHẨU</label>
          <input
            :type="showPassword ? 'text' : 'password'"
            class="form-control custom-input"
            v-model="registerData.password"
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
            >XÁC NHẬN MẬT KHẨU</label
          >
          <input
            :type="showConfirmPassword ? 'text' : 'password'"
            class="form-control custom-input"
            v-model="registerData.confirmPassword"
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
          class="btn btn-glow w-100 fw-bold py-2"
          :disabled="isLoading"
        >
          {{ isLoading ? "Đang gửi mã..." : "TIẾP TỤC" }}
        </button>
      </form>

      <form v-else @submit.prevent="handleVerifyOTPAndRegister">
        <div class="alert alert-info small text-center">
          Mã xác nhận 6 số đã được gửi đến email <br /><b>{{
            registerData.email
          }}</b>
        </div>

        <div class="mb-3 text-center">
          <label class="form-label text-light small fw-bold">NHẬP MÃ OTP</label>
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

        <button type="submit" class="btn btn-glow w-100 fw-bold py-2 mb-3">
          XÁC NHẬN & ĐĂNG KÝ
        </button>
        <button
          type="button"
          class="btn btn-outline-secondary w-100 fw-bold py-2 custom-btn-back"
          @click="step = 1"
        >
          Đổi thông tin
        </button>
      </form>

      <div class="text-center mt-4" v-if="step === 1">
        <span class="text-muted-light">Đã có tài khoản? </span>
        <router-link
          to="/login"
          class="text-info text-decoration-none fw-bold hover-glow"
          >Trở lại đăng nhập</router-link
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

// Các biến trạng thái giao diện
const step = ref(1);
const isLoading = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);

// Dữ liệu
const registerData = ref({
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
});
const generatedOtp = ref("");
const userInputOtp = ref("");

// Biến cho bộ đếm Gửi lại OTP (180 giây = 3 phút)
const resendTimer = ref(0);
let timerInterval = null;

const API_URL = "http://localhost:5000/api/auth/register";

// Hàm định dạng thời gian từ giây sang MM:SS (VD: 180s -> 03:00)
const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

// Hàm chạy bộ đếm lùi
const startResendTimer = () => {
  resendTimer.value = 180; // 3 phút
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (resendTimer.value > 0) {
      resendTimer.value--;
    } else {
      clearInterval(timerInterval);
    }
  }, 1000);
};

// Dọn dẹp bộ đếm nếu người dùng thoát khỏi trang để tránh lỗi RAM
onUnmounted(() => {
  clearInterval(timerInterval);
});

// BƯỚC 1: TẠO OTP VÀ GỬI QUA EMAILJS LẦN ĐẦU
const handleSendOTP = async () => {
  if (registerData.value.password !== registerData.value.confirmPassword) {
    Swal.fire({
      title: "Lỗi!",
      text: "Mật khẩu nhập lại không khớp!",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
    return;
  }

  isLoading.value = true;
  generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    await emailjs.send(
      "service_65xya5u", // Thay bằng Service ID của bạn
      "template_a63e1vv", // Thay bằng Template ID của bạn
      {
        to_email: registerData.value.email,
        to_name: registerData.value.username,
        otp_code: generatedOtp.value,
      },
      "Zjm65dyIcuEbthcT3", // Thay bằng Public Key của bạn
    );

    step.value = 2;
    isLoading.value = false;
    startResendTimer(); // Bắt đầu đếm ngược 3 phút
  } catch (error) {
    isLoading.value = false;
    console.error("Lỗi gửi mail:", error);
    Swal.fire({
      title: "Lỗi gửi mail!",
      text: "Vui lòng kiểm tra lại địa chỉ Email.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  }
};

// HÀM GỬI LẠI MÃ OTP
const handleResendOTP = async () => {
  if (resendTimer.value > 0) return; // Chặn gửi nếu chưa hết giờ

  isLoading.value = true;
  // Tạo một mã OTP hoàn toàn mới
  generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    await emailjs.send(
      "YOUR_SERVICE_ID", // Nhớ thay bằng ID thật
      "YOUR_TEMPLATE_ID",
      {
        to_email: registerData.value.email,
        to_name: registerData.value.username,
        otp_code: generatedOtp.value, // Gửi mã mới
      },
      "YOUR_PUBLIC_KEY",
    );

    isLoading.value = false;
    startResendTimer(); // Reset lại đồng hồ 3 phút
    Swal.fire({
      title: "Đã gửi lại!",
      text: "Vui lòng kiểm tra lại hòm thư (kể cả thư rác).",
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

// BƯỚC 2: XÁC THỰC OTP VÀ GỌI API BACKEND
const handleVerifyOTPAndRegister = async () => {
  if (userInputOtp.value !== generatedOtp.value) {
    Swal.fire({
      title: "Mã OTP sai!",
      text: "Vui lòng kiểm tra lại mã trong Email.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
    return;
  }

  try {
    const response = await axios.post(API_URL, {
      username: registerData.value.username,
      email: registerData.value.email,
      password: registerData.value.password,
    });

    Swal.fire({
      title: "Thành công!",
      text: response.data.message,
      icon: "success",
      background: "#1e293b",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
    router.push("/login");
  } catch (error) {
    Swal.fire({
      title: "Đăng ký thất bại!",
      text: error.response?.data?.message || "Có lỗi xảy ra từ máy chủ.",
      icon: "error",
      background: "#1e293b",
      color: "#fff",
    });
  }
};
</script>

<style scoped>
/* CSS giữ nguyên, thêm một số class mới cho Mắt và Input OTP */
.auth-wrapper {
  min-height: 80vh;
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
  background-color: #334155;
  color: white;
}
</style>
