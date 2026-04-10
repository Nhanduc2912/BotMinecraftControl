<template>
  <div
    class="payment-container d-flex justify-content-center align-items-center bg-dark-main py-5"
    style="min-height: 100vh"
  >
    <div v-if="isLoading" class="text-center">
      <div
        class="spinner-border text-info mb-3"
        style="width: 3rem; height: 3rem"
        role="status"
      ></div>
      <h4 class="text-white">Đang khởi tạo cổng thanh toán...</h4>
    </div>

    <div
      v-else
      class="glass-panel p-0 mx-3"
      style="
        width: 100%;
        max-width: 900px;
        overflow: hidden;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
      "
    >
      <div
        class="bg-dark p-3 border-bottom border-secondary d-flex justify-content-between align-items-center"
      >
        <h5 class="text-white fw-bold mb-0 d-flex align-items-center">
          <i class="bi bi-shield-lock-fill text-success fs-4 me-2"></i>
          CỔNG THANH TOÁN TỰ ĐỘNG
        </h5>
        <button
          class="btn btn-sm btn-outline-danger fw-bold"
          @click="$router.push('/store')"
        >
          Hủy Giao Dịch
        </button>
      </div>

      <div class="row g-0">
        <div
          class="col-md-5 bg-dark-panel p-4 d-flex flex-column align-items-center justify-content-center border-end border-secondary position-relative"
        >
          <div
            v-if="transStatus !== 'PENDING'"
            class="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center backdrop-blur"
            style="background: rgba(15, 23, 42, 0.95); z-index: 10"
          >
            <i
              v-if="transStatus === 'SUCCESS'"
              class="bi bi-check-circle-fill text-success mb-3"
              style="font-size: 6rem"
            ></i>
            <i
              v-if="transStatus === 'EXPIRED'"
              class="bi bi-x-circle-fill text-danger mb-3"
              style="font-size: 6rem"
            ></i>
            <h4 class="text-white fw-bold text-center px-3">
              {{
                transStatus === "SUCCESS"
                  ? "GIAO DỊCH THÀNH CÔNG"
                  : "MÃ QR ĐÃ HẾT HẠN"
              }}
            </h4>
            <p v-if="transStatus === 'SUCCESS'" class="text-success small mb-4">
              Tiền đã được cộng vào tài khoản của bạn!
            </p>
            <button
              class="btn btn-glow fw-bold px-4"
              @click="$router.push('/store')"
            >
              Quay Lại Cửa Hàng
            </button>
          </div>

          <h6 class="text-secondary mb-4 text-center">
            Quét mã bằng App Ngân Hàng để thanh toán nhanh
          </h6>

          <div class="bg-white p-2 rounded-3 shadow-lg mb-4 position-relative">
            <img
              :src="qrUrl"
              alt="QR Code"
              class="img-fluid rounded"
              style="width: 250px; height: 250px; object-fit: contain"
            />
          </div>

          <div class="d-flex align-items-center gap-2 text-warning">
            <div class="spinner-grow spinner-grow-sm" role="status"></div>
            <small class="fw-bold">Hệ thống tự động duyệt (1-3 phút)</small>
          </div>
        </div>

        <div class="col-md-7 p-4 p-md-5 d-flex flex-column bg-dark-main">
          <h5
            class="text-white fw-bold mb-4 border-bottom border-secondary pb-3"
          >
            THÔNG TIN CHUYỂN KHOẢN
          </h5>

          <div class="info-list flex-grow-1">
            <div
              class="info-item mb-3 p-3 bg-dark-panel rounded border border-secondary d-flex justify-content-between align-items-center"
            >
              <div>
                <small class="text-secondary d-block mb-1"
                  >Ngân hàng hưởng thụ</small
                >
                <span class="text-white fw-bold fs-5">{{
                  bankInfo.bankName
                }}</span>
              </div>
            </div>

            <div
              class="info-item mb-3 p-3 bg-dark-panel rounded border border-secondary d-flex justify-content-between align-items-center"
            >
              <div>
                <small class="text-secondary d-block mb-1">Chủ tài khoản</small>
                <span class="text-white fw-bold fs-5">{{
                  bankInfo.accountName
                }}</span>
              </div>
              <button
                class="btn btn-sm btn-outline-info"
                @click="copyText(bankInfo.accountName)"
              >
                <i class="bi bi-clipboard me-1"></i> Copy
              </button>
            </div>

            <div
              class="info-item mb-3 p-3 bg-dark-panel rounded border border-secondary d-flex justify-content-between align-items-center"
            >
              <div>
                <small class="text-secondary d-block mb-1">Số tài khoản</small>
                <span
                  class="text-info fw-bold fs-4"
                  style="letter-spacing: 1px"
                  >{{ bankInfo.accountNo }}</span
                >
              </div>
              <button
                class="btn btn-sm btn-outline-info fw-bold"
                @click="copyText(bankInfo.accountNo)"
              >
                <i class="bi bi-clipboard me-1"></i> Copy
              </button>
            </div>

            <div
              class="info-item mb-3 p-3 bg-dark-panel rounded border border-secondary d-flex justify-content-between align-items-center"
            >
              <div>
                <small class="text-secondary d-block mb-1"
                  >Số tiền cần chuyển</small
                >
                <span class="text-success fw-bold fs-4"
                  >{{ transData.amount?.toLocaleString("vi-VN") }} VNĐ</span
                >
              </div>
              <button
                class="btn btn-sm btn-outline-success fw-bold"
                @click="copyText(transData.amount)"
              >
                <i class="bi bi-clipboard me-1"></i> Copy
              </button>
            </div>

            <div
              class="info-item mb-4 p-3 bg-dark-panel rounded border border-warning position-relative overflow-hidden"
            >
              <div
                class="position-absolute top-0 start-0 w-100 bg-warning"
                style="height: 3px"
              ></div>
              <div
                class="d-flex justify-content-between align-items-center mt-1"
              >
                <div>
                  <small class="text-warning d-block mb-1 fw-bold"
                    >Nội dung chuyển khoản (Bắt buộc)</small
                  >
                  <span
                    class="text-warning fw-bold fs-3"
                    style="letter-spacing: 2px"
                    >{{ transData.token }}</span
                  >
                </div>
                <button
                  class="btn btn-warning text-dark fw-bold px-3 py-2 shadow-sm"
                  @click="copyText(transData.token)"
                >
                  <i class="bi bi-clipboard-check me-1 fs-5"></i> COPY
                </button>
              </div>
            </div>
          </div>

          <div
            class="mt-auto d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 border-top border-secondary pt-4"
          >
            <div class="text-center text-sm-start">
              <small class="text-secondary d-block mb-1"
                >Mã QR hết hạn sau:</small
              >
              <h3
                class="text-white fw-bold timer-text mb-0"
                :class="{
                  'text-danger': timeLeft < 60,
                  pulsate: timeLeft < 60,
                }"
              >
                <i class="bi bi-clock-history me-2"></i>{{ formattedTime }}
              </h3>
            </div>
            <button
              class="btn btn-glow fw-bold py-2 px-4 shadow flex-grow-1 flex-sm-grow-0"
              @click="checkStatusManual"
              :disabled="transStatus !== 'PENDING'"
            >
              <i class="bi bi-arrow-repeat me-2"></i> TÔI ĐÃ CHUYỂN KHOẢN
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

const route = useRoute();
const router = useRouter();
const API_URL = "http://localhost:5000/api/payment";

const isLoading = ref(true);
const transData = ref({});
const transStatus = ref("PENDING");
const qrUrl = ref("");

const timeLeft = ref(0);
let timerInterval = null;
let autoCheckInterval = null;

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

// ==========================================
// THIẾT LẬP THÔNG TIN NGÂN HÀNG CỦA BẠN
// ==========================================
const bankInfo = ref({
  bankId: "MB", // Mã ngân hàng (Vietinbank, VCB, MB...)
  bankName: "Ngân hàng Quân Đội (MB Bank)",
  accountNo: "0387114402",
  accountName: "NGUYEN TRAN NHAN DUC",
});

// Hàm Sao chép vào bộ nhớ tạm (Clipboard)
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text.toString());
    Swal.fire({
      title: "Đã sao chép!",
      text: text,
      icon: "success",
      toast: true,
      position: "top-end",
      timer: 1500,
      showConfirmButton: false,
      background: "#1e293b",
      color: "#0ea5e9",
    });
  } catch (err) {
    Swal.fire("Lỗi", "Trình duyệt không hỗ trợ sao chép tự động.", "error");
  }
};

// Lấy thông tin giao dịch từ Backend
const fetchTransaction = async () => {
  try {
    const res = await axios.get(
      `${API_URL}/${route.params.id}`,
      getAuthHeader(),
    );
    transData.value = res.data;
    transStatus.value = res.data.status;

    // Tính toán đếm ngược
    const expiresAt = new Date(res.data.expiresAt).getTime();
    const now = new Date().getTime();
    timeLeft.value = Math.max(0, Math.floor((expiresAt - now) / 1000));

    // Tạo link ảnh VietQR (Thêm đuôi .png)
    qrUrl.value = `https://img.vietqr.io/image/${bankInfo.value.bankId}-${bankInfo.value.accountNo}-compact2.png?amount=${res.data.amount}&addInfo=${res.data.token}&accountName=${bankInfo.value.accountName}`;

    isLoading.value = false;

    if (transStatus.value === "PENDING") {
      startTimer();
      startAutoCheck();
    }
  } catch (error) {
    Swal.fire("Lỗi", "Giao dịch không tồn tại hoặc đã bị xóa!", "error");
    router.push("/store");
  }
};

const startTimer = () => {
  timerInterval = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
    } else {
      clearInterval(timerInterval);
      clearInterval(autoCheckInterval);
      transStatus.value = "EXPIRED";
    }
  }, 1000);
};

const formattedTime = computed(() => {
  const m = Math.floor(timeLeft.value / 60)
    .toString()
    .padStart(2, "0");
  const s = (timeLeft.value % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
});

// Webhook tự động kiểm tra mỗi 5s
const startAutoCheck = () => {
  autoCheckInterval = setInterval(async () => {
    try {
      const res = await axios.get(
        `${API_URL}/${route.params.id}`,
        getAuthHeader(),
      );
      if (res.data.status === "SUCCESS") {
        transStatus.value = "SUCCESS";
        clearInterval(timerInterval);
        clearInterval(autoCheckInterval);

        // Hiển thị hiệu ứng pháo hoa bằng SweetAlert
        Swal.fire({
          title: "THÀNH CÔNG!",
          text: `Hệ thống đã nhận được ${transData.value.amount.toLocaleString("vi-VN")} VNĐ!`,
          icon: "success",
          background: "#1e293b",
          color: "#10b981",
          confirmButtonText: "Tuyệt vời!",
        });
      }
    } catch (e) {}
  }, 5000);
};

// Nút kiểm tra thủ công
const checkStatusManual = async () => {
  Swal.fire({
    title: "Đang kết nối Ngân hàng...",
    text: "Vui lòng chờ giây lát.",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
    background: "#1e293b",
    color: "#fff",
  });
  try {
    const res = await axios.get(
      `${API_URL}/${route.params.id}`,
      getAuthHeader(),
    );
    if (res.data.status === "SUCCESS") {
      transStatus.value = "SUCCESS";
      clearInterval(timerInterval);
      clearInterval(autoCheckInterval);
      Swal.fire(
        "Thành công",
        "Hệ thống đã ghi nhận tiền và cộng vào ví của bạn!",
        "success",
      );
    } else if (res.data.status === "EXPIRED") {
      Swal.fire(
        "Thất bại",
        "Mã QR này đã hết hạn. Vui lòng tạo mã mới.",
        "error",
      );
    } else {
      Swal.fire(
        "Chưa nhận được",
        "Hệ thống chưa nhận được tiền. Nếu bạn vừa chuyển, xin đợi thêm 1-2 phút do ngân hàng xử lý chậm.",
        "info",
      );
    }
  } catch (e) {}
};

onMounted(() => {
  fetchTransaction();
});
onUnmounted(() => {
  clearInterval(timerInterval);
  clearInterval(autoCheckInterval);
});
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

.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
  transition: 0.3s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(14, 165, 233, 0.4);
}

.info-item {
  transition: 0.2s;
}
.info-item:hover {
  border-color: #0ea5e9 !important;
  background-color: rgba(14, 165, 233, 0.05);
}

.timer-text {
  font-family: "Courier New", Courier, monospace;
  letter-spacing: 2px;
}
.backdrop-blur {
  backdrop-filter: blur(8px);
  border-radius: 16px 0 0 16px;
}

.pulsate {
  animation: pulsate 1s ease-out infinite;
  opacity: 1;
}
@keyframes pulsate {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
    text-shadow: 0 0 10px #ef4444;
  }
  100% {
    transform: scale(1);
  }
}

@media (max-width: 768px) {
  .backdrop-blur {
    border-radius: 16px 16px 0 0;
  }
  .border-end {
    border-right: none !important;
    border-bottom: 1px solid #334155 !important;
  }
}
</style>
