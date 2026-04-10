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

      <main class="p-4 d-flex flex-column align-items-center">
        <div class="w-100" style="max-width: 700px">
          <div class="text-center mb-5 mt-3">
            <h2 class="text-white fw-bold">NẠP SỐ DƯ TÀI KHOẢN</h2>
            <p class="text-secondary">
              Hệ thống xử lý giao dịch tự động 24/7 qua VietQR. Tiền sẽ được
              cộng vào ví trong 1-3 phút.
            </p>
          </div>

          <div class="glass-panel p-4 p-md-5">
            <h5 class="text-white fw-bold mb-4">1. Chọn số tiền muốn nạp</h5>

            <div class="row g-3 mb-4">
              <div
                class="col-4 col-sm-4"
                v-for="amt in quickAmounts"
                :key="amt"
              >
                <button
                  class="btn w-100 fw-bold py-2"
                  :class="
                    amount === amt
                      ? 'btn-success shadow-lg border-white'
                      : 'btn-outline-secondary'
                  "
                  @click="amount = amt"
                >
                  {{ amt / 1000 }}k
                </button>
              </div>
            </div>

            <div class="mb-4">
              <label class="form-label text-secondary small fw-bold"
                >Hoặc nhập số tiền khác (Tối thiểu 10.000đ):</label
              >
              <div class="input-group input-group-lg shadow-sm">
                <input
                  type="number"
                  class="form-control bg-dark-main text-white border-secondary fw-bold"
                  v-model="amount"
                  placeholder="Ví dụ: 50000"
                  min="10000"
                  step="10000"
                />
                <span
                  class="input-group-text bg-dark border-secondary text-success fw-bold"
                  >VNĐ</span
                >
              </div>
            </div>

            <div
              class="p-4 bg-dark-main rounded border border-success mb-4 text-center"
            >
              <span class="text-secondary">Thực nhận vào ví BotMNet:</span>
              <h2 class="text-success fw-bold mt-2 mb-0">
                {{ amount ? amount.toLocaleString("vi-VN") : 0 }} ₫
              </h2>
            </div>

            <button
              class="btn btn-glow w-100 fw-bold fs-5 py-3 shadow-lg"
              :disabled="!amount || amount < 10000 || isLoading"
              @click="proceedToPayment"
            >
              <i class="bi bi-qr-code-scan me-2" v-if="!isLoading"></i>
              <span
                v-if="isLoading"
                class="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              {{ isLoading ? "ĐANG KHỞI TẠO CỔNG..." : "TẠO MÃ THANH TOÁN QR" }}
            </button>
          </div>

          <div class="text-center mt-4">
            <router-link
              to="/history"
              class="text-info text-decoration-none small fw-bold"
              ><i class="bi bi-clock-history me-1"></i> Xem lịch sử giao dịch
              của bạn</router-link
            >
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";

const router = useRouter();
const amount = ref(null);
const isLoading = ref(false);

const quickAmounts = [10000, 20000, 50000, 100000, 200000, 500000];

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const proceedToPayment = async () => {
  if (!amount.value || amount.value < 10000) {
    return Swal.fire(
      "Số tiền không hợp lệ",
      "Vui lòng nạp tối thiểu 10.000 VNĐ",
      "warning",
    );
  }

  isLoading.value = true;
  try {
    // Gọi API tạo giao dịch bạn đã viết ở bài trước
    const res = await axios.post(
      "http://localhost:5000/api/payment/create",
      { amount: amount.value },
      getAuthHeader(),
    );

    // Đẩy người dùng sang trang Cổng Thanh Toán (Checkout)
    router.push(`/payment/${res.data.transId}`);
  } catch (error) {
    Swal.fire(
      "Lỗi",
      "Không thể khởi tạo giao dịch. Vui lòng thử lại sau.",
      "error",
    );
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.bg-dark-main {
  background-color: #0f172a;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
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
  color: white;
}
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
