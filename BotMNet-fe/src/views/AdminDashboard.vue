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

      <main class="p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h3 class="text-white fw-bold mb-0">
            <i class="bi bi-shield-lock-fill text-warning me-2"></i>TRUNG TÂM
            QUẢN TRỊ HỆ THỐNG
          </h3>
          <button
            class="btn btn-sm btn-outline-info fw-bold shadow-sm"
            @click="fetchData"
          >
            <i class="bi bi-arrow-clockwise me-1"></i> Làm mới dữ liệu
          </button>
        </div>

        <div class="row g-4 mb-4">
          <div class="col-md-4">
            <div class="glass-panel p-4 d-flex align-items-center shadow-sm">
              <div class="icon-box bg-primary-subtle text-primary me-3">
                <i class="bi bi-people-fill fs-3"></i>
              </div>
              <div>
                <p class="text-muted-light mb-0 fw-bold small">
                  TỔNG NGƯỜI DÙNG
                </p>
                <h3 class="text-white fw-bold mb-0">{{ stats.totalUsers }}</h3>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="glass-panel p-4 d-flex align-items-center shadow-sm">
              <div class="icon-box bg-info-subtle text-info me-3">
                <i class="bi bi-robot fs-3"></i>
              </div>
              <div>
                <p class="text-muted-light mb-0 fw-bold small">TỔNG SỐ BOT</p>
                <h3 class="text-white fw-bold mb-0">{{ stats.totalBots }}</h3>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div
              class="glass-panel p-4 d-flex align-items-center shadow-sm border-bottom border-success border-3"
            >
              <div class="icon-box bg-success-subtle text-success me-3">
                <i class="bi bi-activity fs-3"></i>
              </div>
              <div>
                <p class="text-muted-light mb-0 fw-bold small">
                  BOT ĐANG ONLINE
                </p>
                <h3 class="text-success fw-bold mb-0">
                  {{ stats.onlineBots }}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div class="row g-4 mb-4">
          <div class="col-lg-6">
            <div class="glass-panel p-4 h-100 d-flex flex-column shadow-sm">
              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h6 class="text-info fw-bold mb-0">
                  <i class="bi bi-person-lines-fill me-2"></i>QUẢN LÝ TÀI KHOẢN
                </h6>
                <button
                  class="btn btn-sm btn-glow fw-bold px-3"
                  @click="openModal('addUser')"
                >
                  <i class="bi bi-person-plus-fill me-1"></i> Thêm User
                </button>
              </div>
              <div
                class="table-responsive custom-scroll flex-grow-1"
                style="max-height: 400px"
              >
                <table
                  class="table table-dark table-hover align-middle custom-table"
                >
                  <thead class="sticky-top bg-dark-panel">
                    <tr>
                      <th class="text-muted-light">USERNAME</th>
                      <th class="text-muted-light text-end">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="user in users" :key="user._id">
                      <td>
                        <div class="fw-bold text-white fs-6">
                          {{ user.username }}
                          <span
                            v-if="user.role === 'admin'"
                            class="badge bg-warning text-dark ms-2"
                            >Admin</span
                          >
                        </div>
                        <div class="small text-muted">{{ user.email }}</div>
                      </td>
                      <td class="text-end">
                        <button
                          class="btn btn-sm btn-outline-info me-2 rounded-circle"
                          @click="openModal('viewUser', user)"
                          title="Chi tiết"
                        >
                          <i class="bi bi-eye"></i>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-warning me-2 rounded-circle"
                          @click="openModal('editUser', user)"
                          title="Sửa"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-danger rounded-circle"
                          @click="deleteUser(user._id)"
                          v-if="user.role !== 'admin'"
                          title="Xóa"
                        >
                          <i class="bi bi-trash-fill"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="users.length === 0">
                      <td colspan="2" class="text-center text-muted py-4">
                        Chưa có người dùng nào.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="glass-panel p-4 h-100 d-flex flex-column shadow-sm">
              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h6 class="text-success fw-bold mb-0">
                  <i class="bi bi-cpu-fill me-2"></i>GIÁM SÁT HOẠT ĐỘNG BOT
                </h6>
              </div>
              <div
                class="table-responsive custom-scroll flex-grow-1"
                style="max-height: 400px"
              >
                <table
                  class="table table-dark table-hover align-middle custom-table"
                >
                  <thead class="sticky-top bg-dark-panel">
                    <tr>
                      <th class="text-muted-light">THÔNG TIN BOT</th>
                      <th class="text-muted-light">CHỦ SỞ HỮU</th>
                      <th class="text-muted-light text-end">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="bot in bots" :key="bot._id">
                      <td>
                        <div class="fw-bold text-white fs-6">
                          {{ bot.username }}
                          <span
                            class="badge rounded-pill ms-2"
                            :class="
                              bot.status === 'Online'
                                ? 'bg-success'
                                : 'bg-secondary'
                            "
                            >{{ bot.status }}</span
                          >
                        </div>
                        <div class="small text-info">
                          <i class="bi bi-server me-1"></i>{{ bot.ip }}
                        </div>
                      </td>
                      <td class="text-warning fw-bold small">
                        <i class="bi bi-person-fill me-1"></i
                        >{{ bot.owner ? bot.owner.username : "Vô chủ" }}
                      </td>
                      <td class="text-end">
                        <button
                          class="btn btn-sm btn-outline-info me-2 rounded-circle"
                          @click="openModal('viewBot', bot)"
                        >
                          <i class="bi bi-eye"></i>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-warning me-2 rounded-circle"
                          @click="openModal('editBot', bot)"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-danger rounded-circle"
                          @click="deleteBot(bot._id)"
                        >
                          <i class="bi bi-trash-fill"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="bots.length === 0">
                      <td colspan="3" class="text-center text-muted py-4">
                        Chưa có bot nào trong hệ thống.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="row g-4">
          <div class="col-lg-6">
            <div
              class="glass-panel p-4 h-100 d-flex flex-column border-top border-warning border-3 shadow-lg"
            >
              <div
                class="d-flex justify-content-between align-items-center mb-4"
              >
                <h6 class="text-warning fw-bold mb-0">
                  <i class="bi bi-shop-window me-2"></i>QUẢN LÝ GÓI CƯỚC
                </h6>
                <button
                  class="btn btn-sm btn-warning text-dark fw-bold px-3 shadow"
                  @click="openModal('addPackage')"
                >
                  <i class="bi bi-plus-lg me-1"></i>Thêm Gói
                </button>
              </div>
              <div
                class="table-responsive custom-scroll"
                style="max-height: 400px"
              >
                <table
                  class="table table-dark table-hover align-middle custom-table"
                >
                  <thead class="sticky-top bg-dark-panel">
                    <tr>
                      <th class="text-muted-light">TÊN GÓI</th>
                      <th class="text-muted-light text-center">GIÁ</th>
                      <th class="text-muted-light text-end">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="pkg in packages" :key="pkg._id">
                      <td>
                        <div class="fw-bold text-white">
                          {{ pkg.name }}
                          <span v-if="pkg.isHot" class="badge bg-danger ms-1"
                            >Hot</span
                          >
                        </div>
                        <div class="small text-info">
                          {{ pkg.durationHours }} Giờ
                        </div>
                      </td>
                      <td class="text-success fw-bold text-center">
                        {{ pkg.price.toLocaleString("vi-VN") }} ₫
                      </td>
                      <td class="text-end">
                        <button
                          class="btn btn-sm btn-outline-warning me-2"
                          @click="openModal('editPackage', pkg)"
                        >
                          <i class="bi bi-pencil-square"></i>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-danger"
                          @click="deletePackage(pkg._id)"
                        >
                          <i class="bi bi-trash-fill"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="packages.length === 0">
                      <td colspan="3" class="text-center text-muted py-4">
                        Chưa có gói cước nào.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="col-lg-6">
            <div
              class="glass-panel p-4 h-100 d-flex flex-column border-top border-danger border-3 shadow-lg"
            >
              <div
                class="d-flex justify-content-between align-items-center mb-4"
              >
                <h6 class="text-danger fw-bold mb-0">
                  <i class="bi bi-ticket-perforated-fill me-2"></i>MÃ KHUYẾN MÃI
                  (GIFTCODE)
                </h6>
                <button
                  class="btn btn-sm btn-danger text-white fw-bold px-3 shadow"
                  @click="openModal('addPromo')"
                >
                  <i class="bi bi-plus-lg me-1"></i>Tạo Code
                </button>
              </div>
              <div
                class="table-responsive custom-scroll"
                style="max-height: 400px"
              >
                <table
                  class="table table-dark table-hover align-middle custom-table"
                >
                  <thead class="sticky-top bg-dark-panel">
                    <tr>
                      <th class="text-muted-light">MÃ CODE</th>
                      <th class="text-muted-light text-center">TẶNG</th>
                      <th class="text-muted-light text-center">LƯỢT DÙNG</th>
                      <th class="text-muted-light text-end">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="promo in promoCodes" :key="promo._id">
                      <td>
                        <div
                          class="fw-bold text-warning text-uppercase fs-6 border border-warning px-2 py-1 rounded d-inline-block"
                        >
                          {{ promo.code }}
                        </div>
                      </td>
                      <td class="text-info text-center fw-bold">
                        +{{ promo.timeToAdd }}h
                      </td>
                      <td class="text-center">
                        <span
                          class="badge"
                          :class="
                            promo.usedCount >= promo.maxUses
                              ? 'bg-danger'
                              : 'bg-success'
                          "
                          >{{ promo.usedCount }} / {{ promo.maxUses }}</span
                        >
                      </td>
                      <td class="text-end">
                        <button
                          class="btn btn-sm btn-outline-warning me-2"
                          @click="openModal('editPromo', promo)"
                        >
                          <i class="bi bi-pencil-square"></i>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-danger"
                          @click="deletePromo(promo._id)"
                        >
                          <i class="bi bi-trash-fill"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="promoCodes.length === 0">
                      <td colspan="4" class="text-center text-muted py-4">
                        Chưa có mã khuyến mãi nào.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div v-if="isModalOpen" class="custom-modal-overlay">
        <div class="glass-panel p-0 modal-content-custom shadow-lg">
          <div
            class="bg-dark-panel p-4 border-bottom border-secondary d-flex justify-content-between align-items-center rounded-top"
          >
            <h5 class="text-white fw-bold mb-0">
              <i
                class="bi bi-info-circle-fill text-info me-2"
                v-if="modalAction === 'view'"
              ></i>
              <i
                class="bi bi-pencil-square text-warning me-2"
                v-else-if="modalAction === 'edit'"
              ></i>
              <i class="bi bi-plus-circle-fill text-success me-2" v-else></i>
              {{ modalTitle }}
            </h5>
            <button
              class="btn-close btn-close-white"
              @click="isModalOpen = false"
            ></button>
          </div>

          <div class="p-4 bg-dark-main rounded-bottom">
            <div v-if="modalAction === 'view'">
              <ul class="list-group list-group-flush bg-transparent">
                <li
                  class="list-group-item bg-transparent text-light border-secondary d-flex justify-content-between"
                  v-for="(val, key) in modalData"
                  :key="key"
                >
                  <strong class="text-info small">{{ key }}</strong>
                  <span class="text-end fw-bold">{{ val }}</span>
                </li>
              </ul>
              <button
                class="btn btn-outline-secondary w-100 mt-4 fw-bold"
                @click="isModalOpen = false"
              >
                Đóng
              </button>
            </div>

            <form
              v-if="modalType === 'User' && modalAction !== 'view'"
              @submit.prevent="submitUserForm"
            >
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >TÊN ĐĂNG NHẬP</label
                ><input
                  type="text"
                  class="form-control custom-input"
                  v-model="formData.username"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >EMAIL</label
                ><input
                  type="email"
                  class="form-control custom-input"
                  v-model="formData.email"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >MẬT KHẨU
                  {{
                    modalAction === "edit" ? "(Bỏ trống nếu không đổi)" : ""
                  }}</label
                ><input
                  type="password"
                  class="form-control custom-input"
                  v-model="formData.password"
                  :required="modalAction === 'add'"
                />
              </div>
              <div class="mb-4">
                <label class="form-label text-muted-light small fw-bold"
                  >PHÂN QUYỀN</label
                ><select
                  class="form-select custom-input"
                  v-model="formData.role"
                >
                  <option value="user">Người dùng thường</option>
                  <option value="admin">Giám đốc (Admin)</option>
                </select>
              </div>
              <button type="submit" class="btn btn-glow w-100 fw-bold py-2">
                <i class="bi bi-save2-fill me-2"></i>LƯU TÀI KHOẢN
              </button>
            </form>

            <form
              v-if="modalType === 'Bot' && modalAction !== 'view'"
              @submit.prevent="submitBotForm"
            >
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >TÊN BOT</label
                ><input
                  type="text"
                  class="form-control custom-input"
                  v-model="formData.username"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >IP SERVER</label
                ><input
                  type="text"
                  class="form-control custom-input"
                  v-model="formData.ip"
                  required
                />
              </div>
              <div class="mb-4">
                <label class="form-label text-muted-light small fw-bold"
                  >PHIÊN BẢN</label
                ><input
                  type="text"
                  class="form-control custom-input"
                  v-model="formData.version"
                />
              </div>
              <button
                type="submit"
                class="btn btn-warning w-100 fw-bold py-2 text-dark"
              >
                <i class="bi bi-save2-fill me-2"></i>CẬP NHẬT BOT
              </button>
            </form>

            <form
              v-if="modalType === 'Package' && modalAction !== 'view'"
              @submit.prevent="submitPackageForm"
            >
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >TÊN GÓI</label
                ><input
                  type="text"
                  class="form-control custom-input text-warning fw-bold"
                  v-model="formData.name"
                  required
                />
              </div>
              <div class="row g-3 mb-3">
                <div class="col-6">
                  <label class="form-label text-muted-light small fw-bold"
                    >SỐ GIỜ</label
                  ><input
                    type="number"
                    class="form-control custom-input"
                    v-model="formData.durationHours"
                    required
                  />
                </div>
                <div class="col-6">
                  <label class="form-label text-muted-light small fw-bold"
                    >GIÁ (VNĐ)</label
                  ><input
                    type="number"
                    class="form-control custom-input text-success fw-bold"
                    v-model="formData.price"
                    required
                  />
                </div>
              </div>
              <div class="mb-4">
                <label class="form-label text-muted-light small fw-bold"
                  >MÔ TẢ</label
                ><textarea
                  class="form-control custom-input"
                  v-model="formData.description"
                  rows="2"
                ></textarea>
              </div>
              <div
                class="form-check form-switch mb-4 p-3 bg-dark-panel rounded border border-secondary d-flex justify-content-between align-items-center"
              >
                <label class="form-check-label text-danger fw-bold mb-0"
                  >Gắn nhãn "Bán Chạy"</label
                >
                <input
                  class="form-check-input fs-4 m-0"
                  type="checkbox"
                  v-model="formData.isHot"
                />
              </div>
              <button
                type="submit"
                class="btn btn-warning w-100 fw-bold py-2 text-dark"
              >
                <i class="bi bi-shop me-2"></i>LƯU GÓI CƯỚC
              </button>
            </form>

            <form
              v-if="modalType === 'Promo' && modalAction !== 'view'"
              @submit.prevent="submitPromoForm"
            >
              <div class="mb-3">
                <label class="form-label text-muted-light small fw-bold"
                  >MÃ CODE (Viết liền, không dấu)</label
                >
                <input
                  type="text"
                  class="form-control custom-input text-uppercase text-warning fw-bold fs-5 text-center"
                  v-model="formData.code"
                  placeholder="VD: TET2026"
                  required
                />
              </div>
              <div class="row g-3 mb-4">
                <div class="col-6">
                  <label class="form-label text-muted-light small fw-bold"
                    >SỐ GIỜ TẶNG</label
                  >
                  <input
                    type="number"
                    class="form-control custom-input"
                    v-model="formData.timeToAdd"
                    placeholder="VD: 24"
                    required
                  />
                </div>
                <div class="col-6">
                  <label class="form-label text-muted-light small fw-bold"
                    >SỐ LƯỢT DÙNG TỐI ĐA</label
                  >
                  <input
                    type="number"
                    class="form-control custom-input text-info fw-bold"
                    v-model="formData.maxUses"
                    placeholder="VD: 100"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                class="btn btn-danger w-100 fw-bold py-2 text-white shadow"
              >
                <i class="bi bi-ticket-detailed-fill me-2"></i>LƯU MÃ KHUYẾN MÃI
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import Swal from "sweetalert2";
import Sidebar from "../components/layout/Sidebar.vue";
import Header from "../components/layout/Header.vue";

const stats = ref({ totalUsers: 0, totalBots: 0, onlineBots: 0 });
const users = ref([]);
const bots = ref([]);
const packages = ref([]);
const promoCodes = ref([]); // Biến lưu mã khuyến mãi
import { isSidebarCollapsed } from "../store/layout.js";

const isModalOpen = ref(false);
const modalTitle = ref("");
const modalType = ref("");
const modalAction = ref("");
const modalData = ref({});
const formData = ref({});
const editingId = ref(null);

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

// Lấy toàn bộ dữ liệu (Thêm API Promocodes)
const fetchData = async () => {
  try {
    const [resStats, resUsers, resBots, resPkgs, resPromos] = await Promise.all(
      [
        axios.get("http://localhost:5000/api/admin/stats", getAuthHeader()),
        axios.get("http://localhost:5000/api/admin/users", getAuthHeader()),
        axios.get("http://localhost:5000/api/admin/bots", getAuthHeader()),
        axios.get("http://localhost:5000/api/store/packages"),
        axios.get(
          "http://localhost:5000/api/admin/promocodes",
          getAuthHeader(),
        ), // Lấy mã khuyến mãi
      ],
    );
    stats.value = resStats.data;
    users.value = resUsers.data;
    bots.value = resBots.data;
    packages.value = resPkgs.data;
    promoCodes.value = resPromos.data;
  } catch (error) {
    Swal.fire("Lỗi", "Không thể tải dữ liệu quản trị.", "error");
  }
};

const openModal = (action, data = null) => {
  formData.value = {};
  modalData.value = {};
  editingId.value = null;

  if (action === "addUser") {
    modalTitle.value = "TẠO TÀI KHOẢN MỚI";
    modalType.value = "User";
    modalAction.value = "add";
    formData.value = { username: "", email: "", password: "", role: "user" };
  } else if (action === "editUser") {
    modalTitle.value = "CHỈNH SỬA TÀI KHOẢN";
    modalType.value = "User";
    modalAction.value = "edit";
    editingId.value = data._id;
    formData.value = {
      username: data.username,
      email: data.email,
      role: data.role,
      password: "",
    };
  } else if (action === "viewUser") {
    modalTitle.value = "THÔNG TIN NGƯỜI DÙNG";
    modalType.value = "User";
    modalAction.value = "view";
    modalData.value = {
      ID: data._id,
      Username: data.username,
      Email: data.email,
      Role: data.role,
    };
  } else if (action === "editBot") {
    modalTitle.value = "CHỈNH SỬA CẤU HÌNH BOT";
    modalType.value = "Bot";
    modalAction.value = "edit";
    editingId.value = data._id;
    formData.value = {
      username: data.username,
      ip: data.ip,
      version: data.version,
    };
  } else if (action === "viewBot") {
    modalTitle.value = "CHI TIẾT MÁY CHỦ BOT";
    modalType.value = "Bot";
    modalAction.value = "view";
    modalData.value = {
      Bot: data.username,
      IP: data.ip,
      "Trạng thái": data.status,
    };
  } else if (action === "addPackage") {
    modalTitle.value = "THÊM GÓI CƯỚC MỚI";
    modalType.value = "Package";
    modalAction.value = "add";
    formData.value = {
      name: "",
      durationHours: 24,
      price: 0,
      description: "",
      isHot: false,
    };
  } else if (action === "editPackage") {
    modalTitle.value = "CẬP NHẬT GÓI CƯỚC";
    modalType.value = "Package";
    modalAction.value = "edit";
    editingId.value = data._id;
    formData.value = { ...data };
  }
  // Logic cho Promo Code
  else if (action === "addPromo") {
    modalTitle.value = "TẠO MÃ GIFTCODE";
    modalType.value = "Promo";
    modalAction.value = "add";
    formData.value = { code: "", timeToAdd: 24, maxUses: 1 };
  } else if (action === "editPromo") {
    modalTitle.value = "SỬA MÃ KHUYẾN MÃI";
    modalType.value = "Promo";
    modalAction.value = "edit";
    editingId.value = data._id;
    formData.value = { ...data };
  }

  isModalOpen.value = true;
};

const submitUserForm = async () => {
  try {
    if (modalAction.value === "add")
      await axios.post(
        "http://localhost:5000/api/admin/users",
        formData.value,
        getAuthHeader(),
      );
    else
      await axios.put(
        `http://localhost:5000/api/admin/users/${editingId.value}`,
        formData.value,
        getAuthHeader(),
      );
    isModalOpen.value = false;
    fetchData();
    Swal.fire("Thành công!", "", "success");
  } catch (e) {
    Swal.fire("Lỗi", "", "error");
  }
};
const submitBotForm = async () => {
  try {
    await axios.put(
      `http://localhost:5000/api/admin/bots/${editingId.value}`,
      formData.value,
      getAuthHeader(),
    );
    isModalOpen.value = false;
    fetchData();
    Swal.fire("Đã cập nhật", "", "success");
  } catch (e) {
    Swal.fire("Lỗi", "", "error");
  }
};
const submitPackageForm = async () => {
  try {
    if (modalAction.value === "add")
      await axios.post(
        "http://localhost:5000/api/admin/packages",
        formData.value,
        getAuthHeader(),
      );
    else
      await axios.put(
        `http://localhost:5000/api/admin/packages/${editingId.value}`,
        formData.value,
        getAuthHeader(),
      );
    isModalOpen.value = false;
    fetchData();
    Swal.fire("Đã lưu Gói cước", "", "success");
  } catch (e) {
    Swal.fire("Lỗi", "", "error");
  }
};

// Gửi form Promo Code
const submitPromoForm = async () => {
  try {
    formData.value.code = formData.value.code.toUpperCase(); // Ép viết hoa
    if (modalAction.value === "add")
      await axios.post(
        "http://localhost:5000/api/admin/promocodes",
        formData.value,
        getAuthHeader(),
      );
    else
      await axios.put(
        `http://localhost:5000/api/admin/promocodes/${editingId.value}`,
        formData.value,
        getAuthHeader(),
      );
    isModalOpen.value = false;
    fetchData();
    Swal.fire("Đã lưu Mã Khuyến Mãi", "", "success");
  } catch (error) {
    Swal.fire(
      "Lỗi",
      error.response?.data?.message || "Không thể lưu mã",
      "error",
    );
  }
};

const deleteUser = async (id) => {
  if (
    (
      await Swal.fire({
        title: "Xóa user?",
        icon: "warning",
        showCancelButton: true,
        background: "#1e293b",
        color: "#fff",
      })
    ).isConfirmed
  ) {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/users/${id}`,
        getAuthHeader(),
      );
      fetchData();
    } catch (e) {}
  }
};
const deleteBot = async (id) => {
  if (
    (
      await Swal.fire({
        title: "Xóa Bot?",
        icon: "warning",
        showCancelButton: true,
        background: "#1e293b",
        color: "#fff",
      })
    ).isConfirmed
  ) {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/bots/${id}`,
        getAuthHeader(),
      );
      fetchData();
    } catch (e) {}
  }
};
const deletePackage = async (id) => {
  if (
    (
      await Swal.fire({
        title: "Xóa gói cước?",
        icon: "warning",
        showCancelButton: true,
        background: "#1e293b",
        color: "#fff",
      })
    ).isConfirmed
  ) {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/packages/${id}`,
        getAuthHeader(),
      );
      fetchData();
    } catch (e) {}
  }
};
// Xóa Promo Code
const deletePromo = async (id) => {
  if (
    (
      await Swal.fire({
        title: "Hủy mã Code này?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        background: "#1e293b",
        color: "#fff",
      })
    ).isConfirmed
  ) {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/promocodes/${id}`,
        getAuthHeader(),
      );
      fetchData();
    } catch (e) {}
  }
};

onMounted(() => {
  fetchData();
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
.icon-box {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.bg-primary-subtle {
  background-color: rgba(59, 130, 246, 0.2);
}
.bg-info-subtle {
  background-color: rgba(14, 165, 233, 0.2);
}
.bg-success-subtle {
  background-color: rgba(16, 185, 129, 0.2);
}
.btn-glow {
  background: linear-gradient(90deg, #0ea5e9, #3b82f6);
  color: white;
  border: none;
  transition: 0.2s;
}
.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(14, 165, 233, 0.4);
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
  background: #0f172a;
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

.custom-modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(5px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content-custom {
  width: 100%;
  max-width: 550px;
  border: 1px solid #3b82f6;
  animation: slideDown 0.3s ease-out;
}
@keyframes slideDown {
  from {
    transform: translateY(-50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
