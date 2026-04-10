<template>
  <div class="d-flex w-100 h-100 bg-dark-main">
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

      <main
        class="p-4 d-flex flex-column align-items-center justify-content-center flex-grow-1"
      >
        <div
          class="alert alert-danger w-100 mb-4 border-danger shadow text-center"
          style="max-width: 900px"
          v-if="isExpired"
        >
          <i class="bi bi-exclamation-triangle-fill fs-4 d-block mb-2"></i>
          <strong>Tài khoản của bạn đã hết hạn sử dụng!</strong> Vui lòng mua
          gói cước mới hoặc nhập mã khuyến mãi để tiếp tục sử dụng Bảng Điều
          Khiển Bot.
        </div>

        <div class="w-100" style="max-width: 1000px">
          <div class="d-flex justify-content-between align-items-end mb-4">
            <div>
              <button
                class="btn btn-sm btn-outline-secondary mb-3 fw-bold"
                @click="$router.push('/')"
              >
                <i class="bi bi-arrow-left me-1"></i> Thoát
              </button>
              <h3 class="text-white fw-bold mb-1">
                <i class="bi bi-shop text-warning me-2"></i> CỬA HÀNG BOTMNET
              </h3>
              <p class="text-secondary mb-0">
                Số dư hiện tại:
                <span class="text-success fw-bold fs-5"
                  >{{ balance.toLocaleString("vi-VN") }} VNĐ</span
                >
              </p>
            </div>
            <button
              class="btn btn-outline-success fw-bold"
              @click="showTopup = true"
            >
              <i class="bi bi-qr-code-scan me-1"></i> Nạp Tiền
            </button>
          </div>

          <div class="glass-panel p-3 mb-4 d-flex gap-2">
            <input
              type="text"
              class="form-control custom-input text-uppercase"
              v-model="promoCode"
              placeholder="NHẬP MÃ GIFTCODE TẠI ĐÂY..."
            />
            <button
              class="btn btn-warning fw-bold text-dark px-4"
              @click="applyPromoCode"
            >
              Sử Dụng Mã
            </button>
          </div>

          <div class="row g-4">
            <div class="col-md-4" v-for="pkg in storePackages" :key="pkg._id">
              <div
                class="glass-panel p-4 text-center h-100 position-relative transition-hover border border-secondary d-flex flex-column"
              >
                <span
                  v-if="pkg.isHot"
                  class="position-absolute top-0 start-50 translate-middle badge rounded-pill bg-danger shadow"
                  >Bán Chạy Nhất</span
                >

                <h4 class="text-white fw-bold mt-2">{{ pkg.name }}</h4>
                <div class="badge bg-secondary mb-2">
                  {{ pkg.durationHours }} Giờ
                </div>
                <h2 class="text-success fw-bold my-3">
                  {{ pkg.price.toLocaleString("vi-VN") }}đ
                </h2>
                <p class="text-muted-light small mb-4 flex-grow-1">
                  {{ pkg.description }}
                </p>

                <button
                  class="btn btn-glow w-100 fw-bold mt-auto"
                  @click="buyPackage(pkg)"
                >
                  Mua Gói Này
                </button>
              </div>
            </div>
            <div
              v-if="storePackages.length === 0"
              class="col-12 text-center py-5 text-muted"
            >
              Admin chưa cấu hình bất kỳ gói cước nào.
            </div>
          </div>
        </div>
      </main>

      <div v-if="showTopup" class="custom-modal-overlay">
        <div
          class="glass-panel p-4 modal-content-custom text-center"
          style="max-width: 450px"
        >
          <div
            class="d-flex justify-content-between align-items-center mb-3 border-bottom border-secondary pb-2"
          >
            <h5 class="text-success fw-bold mb-0">
              <i class="bi bi-qr-code-scan me-2"></i> CỔNG NẠP TIỀN TỰ ĐỘNG
            </h5>
            <button
              class="btn-close btn-close-white"
              @click="closeTopupModal"
            ></button>
          </div>

          <div v-if="!qrUrl">
            <i
              class="bi bi-bank text-info mb-3 d-block"
              style="font-size: 3rem"
            ></i>
            <h6 class="text-white mb-3">
              Nhập số tiền bạn muốn nạp vào hệ thống
            </h6>
            <div class="input-group mb-3">
              <input
                type="number"
                class="form-control custom-input text-success fw-bold fs-5"
                v-model="topupAmount"
                placeholder="VD: 50000"
                min="10000"
                step="10000"
              />
              <span
                class="input-group-text bg-dark-panel text-muted border-secondary"
                >VNĐ</span
              >
            </div>
            <div class="d-flex gap-2">
              <button
                class="btn btn-outline-secondary flex-grow-1 fw-bold"
                @click="topupAmount = 20000"
              >
                20k
              </button>
              <button
                class="btn btn-outline-secondary flex-grow-1 fw-bold"
                @click="topupAmount = 50000"
              >
                50k
              </button>
              <button
                class="btn btn-outline-secondary flex-grow-1 fw-bold"
                @click="topupAmount = 100000"
              >
                100k
              </button>
            </div>
            <button
              class="btn btn-glow mt-4 w-100 fw-bold py-2"
              @click="generateQR"
            >
              <i class="bi bi-magic me-2"></i>TẠO MÃ QR THANH TOÁN
            </button>
          </div>

          <div v-else>
            <div class="bg-white p-2 rounded d-inline-block mb-3">
              <img
                :src="qrUrl"
                alt="Mã QR Thanh Toán"
                class="img-fluid"
                style="max-width: 250px"
              />
            </div>
            <h5 class="text-warning fw-bold mb-2">
              Số tiền: {{ topupAmount.toLocaleString("vi-VN") }} VNĐ
            </h5>
            <p class="text-info small mb-1">
              Nội dung CK:
              <strong class="text-white fs-6"
                >NAP {{ userInfo.username }}</strong
              >
            </p>
            <p class="text-muted-light small mb-4">
              Vui lòng quét mã trên bằng App Ngân hàng hoặc Momo. Hệ thống sẽ tự
              động cộng tiền trong 1-3 phút.
            </p>

            <button
              class="btn btn-outline-secondary w-100 fw-bold"
              @click="closeTopupModal"
            >
              Tôi đã chuyển khoản xong
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";
import Sidebar from "../components/layout/Sidebar.vue";
const router = useRouter();
const balance = ref(0);
const isExpired = ref(false);
const promoCode = ref("");
const showTopup = ref(false);
const storePackages = ref([]);
const topupAmount = ref(null);
const qrUrl = ref("");
const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const fetchPackages = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/store/packages");
    storePackages.value = res.data;
  } catch (error) {
    console.log("Lỗi tải gói cước");
  }
};

const checkStatus = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/api/auth/me",
      getAuthHeader(),
    );
    balance.value = res.data.balance || 0;
    if (
      res.data.role !== "admin" &&
      (!res.data.expireAt || new Date(res.data.expireAt) < new Date())
    ) {
      isExpired.value = true;
    }
  } catch (error) {
    if (error.response?.status === 401) router.push("/login");
  }
};

const buyPackage = (pkg) => {
  Swal.fire({
    title: `Xác nhận mua ${pkg.name}?`,
    text: `Hệ thống sẽ trừ ${pkg.price.toLocaleString("vi-VN")} VNĐ vào số dư của bạn.`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Đồng ý Mua",
    cancelButtonText: "Hủy",
    background: "#1e293b",
    color: "#fff",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Đang xử lý giao dịch...",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
          background: "#1e293b",
          color: "#fff",
        });

        // Gọi API Trừ tiền
        const res = await axios.post(
          "http://localhost:5000/api/store/buy",
          { packageId: pkg._id },
          getAuthHeader(),
        );

        // Thành công: Cập nhật lại số dư trên màn hình và báo tin mừng
        balance.value = res.data.balance;
        isExpired.value = false; // Tắt cảnh báo đỏ

        Swal.fire({
          title: "Giao dịch Thành Công!",
          text: res.data.message,
          icon: "success",
          background: "#1e293b",
          color: "#fff",
        }).then(() => {
          // Mua xong thì chuyển thẳng họ về Dashboard để xài Bot
          router.push("/dashboard");
        });
      } catch (error) {
        Swal.fire(
          "Thất bại",
          error.response?.data?.message || "Có lỗi xảy ra",
          "error",
        );
      }
    }
  });
};

const applyPromoCode = async () => {
  if (!promoCode.value.trim())
    return Swal.fire("Lỗi", "Vui lòng nhập mã!", "warning");

  try {
    Swal.fire({
      title: "Đang kiểm tra mã...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
      background: "#1e293b",
      color: "#fff",
    });

    // Gọi API kiểm tra mã
    const res = await axios.post(
      "http://localhost:5000/api/store/promo",
      { code: promoCode.value },
      getAuthHeader(),
    );

    promoCode.value = ""; // Xóa trắng ô nhập
    isExpired.value = false;

    Swal.fire({
      title: "Ting Ting!",
      text: res.data.message,
      icon: "success",
      background: "#1e293b",
      color: "#fff",
    }).then(() => {
      router.push("/dashboard");
    });
  } catch (error) {
    Swal.fire(
      "Mã không hợp lệ",
      error.response?.data?.message || "Có lỗi xảy ra",
      "error",
    );
  }
};
// Ghi đè hàm generateQR cũ bằng đoạn này
const generateQR = async () => {
  if (!topupAmount.value || topupAmount.value < 10000) {
    return Swal.fire(
      "Lỗi",
      "Vui lòng nhập số tiền hợp lệ (Tối thiểu 10.000đ)",
      "error",
    );
  }

  try {
    Swal.fire({
      title: "Đang tạo cổng thanh toán...",
      didOpen: () => Swal.showLoading(),
      background: "#1e293b",
      color: "#fff",
    });

    // Gọi Backend tạo mã giao dịch
    const res = await axios.post(
      "http://localhost:5000/api/payment/create",
      { amount: topupAmount.value },
      getAuthHeader(),
    );

    // Đóng SweetAlert và đóng Modal nạp tiền
    Swal.close();
    showTopup.value = false;

    // Đẩy người dùng sang trang Đếm ngược thanh toán
    router.push(`/payment/${res.data.transId}`);
  } catch (error) {
    Swal.fire("Lỗi", "Không thể khởi tạo giao dịch", "error");
  }
};

onMounted(() => {
  checkStatus();
  fetchPackages();
});
</script>

<style scoped>
.bg-dark-main {
  background-color: #0f172a;
}
.glass-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}
.transition-hover {
  transition: transform 0.2s;
}
.transition-hover:hover {
  transform: translateY(-5px);
  border-color: #0ea5e9;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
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
  color: white;
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
}
.custom-modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.85);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content-custom {
  width: 100%;
  max-width: 400px;
  animation: slideDown 0.3s ease-out;
}
@keyframes slideDown {
  from {
    transform: translateY(-30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
