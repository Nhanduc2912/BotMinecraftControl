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

      <main class="p-4 d-flex flex-column">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h4 class="text-white fw-bold mb-0">
            <i class="bi bi-clock-history text-info me-2"></i> LỊCH SỬ GIAO DỊCH
          </h4>
          <button
            class="btn btn-outline-success fw-bold"
            @click="$router.push('/topup')"
          >
            <i class="bi bi-plus-lg me-1"></i> Nạp Thêm
          </button>
        </div>

        <div class="glass-panel p-4 flex-grow-1 d-flex flex-column">
          <div class="table-responsive custom-scroll flex-grow-1">
            <table
              class="table table-dark table-hover align-middle custom-table mb-0"
            >
              <thead class="sticky-top bg-dark-panel">
                <tr>
                  <th class="text-muted-light">MÃ GIAO DỊCH (NỘI DUNG CK)</th>
                  <th class="text-muted-light text-center">THỜI GIAN TẠO</th>
                  <th class="text-muted-light text-end">SỐ TIỀN</th>
                  <th class="text-muted-light text-center">TRẠNG THÁI</th>
                  <th class="text-muted-light text-end">THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="tx in transactions" :key="tx._id">
                  <td>
                    <span
                      class="text-warning fw-bold bg-dark px-2 py-1 rounded border border-warning"
                      >{{ tx.token }}</span
                    >
                  </td>
                  <td class="text-center text-info small">
                    {{ new Date(tx.createdAt).toLocaleString("vi-VN") }}
                  </td>
                  <td class="text-end fw-bold fs-5 text-white">
                    +{{ tx.amount.toLocaleString("vi-VN") }} ₫
                  </td>
                  <td class="text-center">
                    <span
                      v-if="tx.status === 'SUCCESS'"
                      class="badge bg-success px-3 py-2 rounded-pill"
                      ><i class="bi bi-check-circle me-1"></i>Thành công</span
                    >
                    <span
                      v-else-if="tx.status === 'PENDING'"
                      class="badge bg-warning text-dark px-3 py-2 rounded-pill"
                      ><i class="bi bi-hourglass-split me-1"></i>Đang chờ</span
                    >
                    <span v-else class="badge bg-danger px-3 py-2 rounded-pill"
                      ><i class="bi bi-x-circle me-1"></i>Đã hủy/Hết hạn</span
                    >
                  </td>
                  <td class="text-end">
                    <button
                      v-if="tx.status === 'PENDING'"
                      class="btn btn-sm btn-glow fw-bold"
                      @click="$router.push(`/payment/${tx._id}`)"
                    >
                      Tiếp tục nạp
                    </button>
                    <span v-else class="text-muted small">Hoàn tất</span>
                  </td>
                </tr>

                <tr v-if="transactions.length === 0">
                  <td colspan="5" class="text-center py-5">
                    <i
                      class="bi bi-receipt text-secondary mb-3 d-block"
                      style="font-size: 3rem"
                    ></i>
                    <h5 class="text-muted">Bạn chưa có giao dịch nào</h5>
                    <button
                      class="btn btn-sm btn-outline-info mt-2"
                      @click="$router.push('/topup')"
                    >
                      Nạp tiền ngay
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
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
import Swal from "sweetalert2";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";

const router = useRouter();
const transactions = ref([]);

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const fetchHistory = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/api/payment/history",
      getAuthHeader(),
    );
    transactions.value = res.data;
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      router.push("/login");
    } else {
      Swal.fire("Lỗi", "Không thể lấy lịch sử giao dịch", "error");
    }
  }
};

onMounted(() => {
  fetchHistory();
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
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
}

.custom-table th {
  background-color: transparent;
  border-bottom: 2px solid #334155;
  padding: 15px;
  font-size: 0.85rem;
}
.custom-table td {
  background-color: transparent;
  border-bottom: 1px solid #334155;
  padding: 15px;
}

.custom-scroll::-webkit-scrollbar {
  width: 6px;
}
.custom-scroll::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}
.custom-scroll::-webkit-scrollbar-thumb {
  background: #475569;
  border-radius: 4px;
}
.sticky-top {
  top: 0;
  z-index: 1;
}
</style>
