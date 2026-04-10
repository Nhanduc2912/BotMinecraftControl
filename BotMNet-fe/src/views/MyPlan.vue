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
        <div class="w-100" style="max-width: 1000px">
          <div
            class="d-flex justify-content-between align-items-center mb-4 mt-2"
          >
            <h4 class="text-white fw-bold mb-0">
              <i class="bi bi-star-fill text-warning me-2"></i> THÔNG TIN GÓI
              DỊCH VỤ
            </h4>
          </div>

          <div v-if="isLoading" class="text-center py-5">
            <div
              class="spinner-border text-warning"
              style="width: 3rem; height: 3rem"
              role="status"
            ></div>
            <h5 class="text-white mt-3">Đang tải dữ liệu gói...</h5>
          </div>

          <div v-else class="row g-4">
            <div class="col-lg-7">
              <div
                class="glass-panel p-4 p-md-5 h-100 position-relative overflow-hidden shadow-lg border-top border-warning border-3"
              >
                <i
                  class="bi bi-shield-check position-absolute text-warning"
                  style="
                    font-size: 15rem;
                    top: -20px;
                    right: -50px;
                    opacity: 0.05;
                    transform: rotate(15deg);
                  "
                ></i>

                <div class="position-relative z-1">
                  <div
                    class="d-flex justify-content-between align-items-start mb-4"
                  >
                    <div>
                      <h5 class="text-secondary fw-bold mb-1">
                        TRẠNG THÁI HIỆN TẠI
                      </h5>
                      <div
                        v-if="isActive"
                        class="badge bg-success fs-6 px-3 py-2 shadow-sm"
                      >
                        <i class="bi bi-check-circle-fill me-1"></i> ĐANG HOẠT
                        ĐỘNG
                      </div>
                      <div
                        v-else
                        class="badge bg-danger fs-6 px-3 py-2 shadow-sm"
                      >
                        <i class="bi bi-x-circle-fill me-1"></i> ĐÃ HẾT HẠN
                      </div>
                    </div>
                    <div class="text-end">
                      <h5 class="text-secondary fw-bold mb-1">
                        LOẠI TÀI KHOẢN
                      </h5>
                      <span class="text-info fw-bold fs-5">{{
                        isAdmin ? "QUẢN TRỊ VIÊN" : "THÀNH VIÊN VIP"
                      }}</span>
                    </div>
                  </div>

                  <div class="my-5 text-center">
                    <p class="text-secondary mb-2">Thời gian sử dụng còn lại</p>
                    <h1 class="display-4 fw-bold text-warning timer-text mb-0">
                      {{ timeLeftText }}
                    </h1>
                  </div>

                  <div v-if="isActive && !isAdmin" class="mb-4">
                    <div
                      class="d-flex justify-content-between text-secondary small mb-2 fw-bold"
                    >
                      <span>Sức khỏe gói cước</span>
                      <span>{{ progressPercent }}%</span>
                    </div>
                    <div
                      class="progress"
                      style="
                        height: 12px;
                        background-color: #334155;
                        border-radius: 10px;
                        overflow: hidden;
                      "
                    >
                      <div
                        class="progress-bar progress-bar-striped progress-bar-animated fw-bold"
                        :class="
                          progressPercent > 30
                            ? 'bg-success'
                            : progressPercent > 10
                              ? 'bg-warning'
                              : 'bg-danger'
                        "
                        :style="{ width: progressPercent + '%' }"
                      ></div>
                    </div>
                    <small class="text-muted mt-2 d-block text-end"
                      >*Thanh tiến trình tính theo chu kỳ 30 ngày</small
                    >
                  </div>

                  <div
                    class="bg-dark-panel p-3 rounded border border-secondary d-flex align-items-center"
                  >
                    <i class="bi bi-calendar-x text-danger fs-3 me-3"></i>
                    <div>
                      <small class="text-secondary d-block fw-bold"
                        >Ngày hết hạn chính xác:</small
                      >
                      <span class="text-white fs-5 fw-bold">{{
                        expireDateFormatted
                      }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-lg-5">
              <div class="glass-panel p-4 h-100 d-flex flex-column">
                <h5
                  class="text-white fw-bold mb-4 border-bottom border-secondary pb-3"
                >
                  <i class="bi bi-lightning-charge text-warning me-2"></i>ĐẶC
                  QUYỀN VIP
                </h5>

                <ul class="list-unstyled flex-grow-1">
                  <li class="mb-3 d-flex align-items-start">
                    <i
                      class="bi bi-check-circle-fill text-success fs-5 me-3 mt-1"
                    ></i>
                    <div>
                      <strong class="text-white"
                        >Treo Bot 24/7 (Anti-AFK)</strong
                      >
                      <p class="text-secondary small mb-0">
                        Bot hoạt động liên tục không giới hạn thời gian trên
                        server.
                      </p>
                    </div>
                  </li>
                  <li class="mb-3 d-flex align-items-start">
                    <i
                      class="bi bi-check-circle-fill text-success fs-5 me-3 mt-1"
                    ></i>
                    <div>
                      <strong class="text-white"
                        >Trí Tuệ Nhân Tạo (AI Task)</strong
                      >
                      <p class="text-secondary small mb-0">
                        Tự động tìm đường, né chướng ngại vật, săn người chơi và
                        đào mỏ.
                      </p>
                    </div>
                  </li>
                  <li class="mb-3 d-flex align-items-start">
                    <i
                      class="bi bi-check-circle-fill text-success fs-5 me-3 mt-1"
                    ></i>
                    <div>
                      <strong class="text-white"
                        >Giao diện Web 3D Server</strong
                      >
                      <p class="text-secondary small mb-0">
                        Theo dõi toàn cảnh thế giới Minecraft ngay trên trình
                        duyệt web.
                      </p>
                    </div>
                  </li>
                  <li class="mb-3 d-flex align-items-start">
                    <i
                      class="bi bi-check-circle-fill text-success fs-5 me-3 mt-1"
                    ></i>
                    <div>
                      <strong class="text-white"
                        >Quản lý kho đồ Real-time</strong
                      >
                      <p class="text-secondary small mb-0">
                        Tương tác đồ vật, ăn thức ăn, vứt đồ chỉ bằng 1 cú click
                        chuột.
                      </p>
                    </div>
                  </li>
                </ul>

                <div class="mt-4 pt-3 border-top border-secondary">
                  <button
                    class="btn btn-glow fw-bold w-100 py-3 shadow fs-5"
                    @click="$router.push('/store')"
                  >
                    <i class="bi bi-cart-check me-2"></i>
                    {{ isActive ? "GIA HẠN GÓI CƯỚC" : "MUA GÓI MỚI NGAY" }}
                  </button>
                  <button
                    class="btn btn-outline-info fw-bold w-100 py-2 mt-2"
                    @click="$router.push('/dashboard')"
                  >
                    <i class="bi bi-grid-1x2 me-2"></i> Về Bảng Điều Khiển
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";

const router = useRouter();
const isLoading = ref(true);
const isActive = ref(false);
const isAdmin = ref(false);
const expireDateFormatted = ref("");
const timeLeftText = ref("Đang tính toán...");
const progressPercent = ref(0); // Biến cho Progress Bar

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const fetchPlanData = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/api/auth/me",
      getAuthHeader(),
    );

    if (res.data.role === "admin") {
      isAdmin.value = true;
      isActive.value = true;
      timeLeftText.value = "∞ VÔ CỰC";
      expireDateFormatted.value = "Tài khoản Giám Đốc (Không giới hạn)";
      progressPercent.value = 100;
      isLoading.value = false;
      return;
    }

    if (!res.data.expireAt || new Date(res.data.expireAt) < new Date()) {
      isActive.value = false;
      timeLeftText.value = "0 Giờ";
      expireDateFormatted.value = "Đã quá hạn sử dụng";
      progressPercent.value = 0;
    } else {
      isActive.value = true;
      const expireTime = new Date(res.data.expireAt);
      expireDateFormatted.value = expireTime.toLocaleString("vi-VN");

      const now = new Date();
      const diffMs = expireTime - now;

      // Tính số ngày/giờ
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor(
        (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );

      if (diffDays > 0) {
        timeLeftText.value = `${diffDays} Ngày ${diffHours} Giờ`;
      } else {
        timeLeftText.value = `${diffHours} Giờ nữa`;
      }

      // TÍNH TOÁN PROGRESS BAR (Dựa trên mốc chuẩn 30 ngày = 100%)
      const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
      let percent = Math.round((diffMs / thirtyDaysMs) * 100);
      if (percent > 100) percent = 100; // Nếu dư hơn 30 ngày thì luôn đầy cây
      if (percent < 0) percent = 0;
      progressPercent.value = percent;
    }
  } catch (error) {
    router.push("/login");
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchPlanData();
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
  background: linear-gradient(90deg, #f59e0b, #d97706);
  color: white;
  border: none;
  transition: 0.3s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(245, 158, 11, 0.4);
  color: white;
}

.timer-text {
  font-family: "Courier New", Courier, monospace;
  letter-spacing: 1px;
  text-shadow: 0 0 20px rgba(245, 158, 11, 0.5);
}

/* Animation sọc sọc cho Progress Bar */
.progress-bar-striped {
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.15) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.15) 75%,
    transparent 75%,
    transparent
  );
  background-size: 1rem 1rem;
}
.progress-bar-animated {
  animation: progress-bar-stripes 1s linear infinite;
}
@keyframes progress-bar-stripes {
  0% {
    background-position-x: 1rem;
  }
}
</style>
