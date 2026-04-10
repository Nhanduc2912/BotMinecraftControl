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
        <div class="w-100" style="max-width: 900px">
          <h4 class="text-white fw-bold mb-4">
            <i class="bi bi-person-bounding-box text-info me-2"></i> HỒ SƠ TÀI
            KHOẢN
          </h4>

          <div class="row g-4">
            <div class="col-md-5">
              <div
                class="glass-panel p-4 text-center h-100 d-flex flex-column align-items-center justify-content-center border-top border-info border-3 shadow-lg"
              >
                <img
                  :src="`https://ui-avatars.com/api/?name=${userInfo.username}&background=0D8ABC&color=fff&size=128`"
                  class="rounded-circle border border-secondary shadow mb-3"
                  alt="Avatar"
                />
                <h4 class="text-white fw-bold mb-1">{{ userInfo.username }}</h4>
                <span class="badge bg-warning text-dark mb-3">{{
                  userInfo.role === "admin"
                    ? "Giám đốc hệ thống"
                    : "Thành viên VIP"
                }}</span>

                <div
                  class="w-100 text-start bg-dark-panel p-3 rounded border border-secondary mt-3"
                >
                  <div class="mb-2">
                    <small class="text-muted-light d-block"
                      >Email đăng ký:</small
                    >
                    <span class="text-white fw-bold">{{
                      userInfo.email || "Chưa cập nhật"
                    }}</span>
                  </div>
                  <div>
                    <small class="text-muted-light d-block">Vai trò:</small>
                    <span class="text-info fw-bold">{{
                      userInfo.role?.toUpperCase()
                    }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-md-7">
              <div class="glass-panel p-4 h-100">
                <h5
                  class="text-white fw-bold mb-4 border-bottom border-secondary pb-3"
                >
                  <i class="bi bi-shield-lock me-2"></i> Đổi Mật Khẩu
                </h5>

                <form @submit.prevent="updatePassword">
                  <div class="mb-3">
                    <label class="form-label text-muted-light small fw-bold"
                      >MẬT KHẨU HIỆN TẠI</label
                    >
                    <input
                      type="password"
                      class="form-control custom-input"
                      v-model="passForm.oldPassword"
                      placeholder="Nhập mật khẩu cũ..."
                      required
                    />
                  </div>
                  <div class="mb-3">
                    <label class="form-label text-muted-light small fw-bold"
                      >MẬT KHẨU MỚI</label
                    >
                    <input
                      type="password"
                      class="form-control custom-input"
                      v-model="passForm.newPassword"
                      placeholder="Nhập mật khẩu mới..."
                      required
                    />
                  </div>
                  <div class="mb-4">
                    <label class="form-label text-muted-light small fw-bold"
                      >XÁC NHẬN MẬT KHẨU MỚI</label
                    >
                    <input
                      type="password"
                      class="form-control custom-input"
                      v-model="passForm.confirmPassword"
                      placeholder="Nhập lại mật khẩu mới..."
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    class="btn btn-glow w-100 fw-bold py-2 shadow-sm"
                    :disabled="isLoading"
                  >
                    <span
                      v-if="isLoading"
                      class="spinner-border spinner-border-sm me-2"
                      role="status"
                    ></span>
                    <i class="bi bi-check2-circle me-2" v-else></i> LƯU MẬT KHẨU
                    MỚI
                  </button>
                </form>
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
import Swal from "sweetalert2";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";
import { isSidebarCollapsed } from "../store/layout.js";

const router = useRouter();
const userInfo = ref({});
const passForm = ref({ oldPassword: "", newPassword: "", confirmPassword: "" });
const isLoading = ref(false);

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const fetchUserInfo = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/api/auth/me",
      getAuthHeader(),
    );
    userInfo.value = res.data;
  } catch (error) {
    router.push("/login");
  }
};

const updatePassword = async () => {
  if (passForm.value.newPassword !== passForm.value.confirmPassword) {
    return Swal.fire("Lỗi", "Mật khẩu xác nhận không khớp!", "warning");
  }

  isLoading.value = true;
  try {
    // Gọi API đổi mật khẩu (Giả định bạn đã có route này trong authRoutes)
    await axios.put(
      "http://localhost:5000/api/auth/change-password",
      {
        oldPassword: passForm.value.oldPassword,
        newPassword: passForm.value.newPassword,
      },
      getAuthHeader(),
    );

    Swal.fire("Thành công", "Mật khẩu của bạn đã được thay đổi!", "success");
    passForm.value = { oldPassword: "", newPassword: "", confirmPassword: "" };
  } catch (error) {
    Swal.fire(
      "Thất bại",
      error.response?.data?.message || "Sai mật khẩu cũ hoặc lỗi server",
      "error",
    );
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchUserInfo();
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
  background: #0f172a;
  color: white;
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
  transition: 0.3s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(14, 165, 233, 0.4);
}
</style>
