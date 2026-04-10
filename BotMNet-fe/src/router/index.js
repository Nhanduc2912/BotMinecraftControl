import { createRouter, createWebHistory } from "vue-router";
import Home from "../views/Home.vue"; // Trang chủ hoành tráng
import Dashboard from "../views/Dashboard.vue";
import Login from "../views/Login.vue";
import Register from "../views/Register.vue";
import BotControl from "../views/BotControl.vue";
import AdminDashboard from "../views/AdminDashboard.vue";
import Profile from "../views/Profile.vue";
import Support from "../views/Support.vue";
import Store from "../views/Store.vue";
import Payment from "../views/Payment.vue"; // <--- Thêm dòng này
import Topup from "../views/Topup.vue";
import History from "../views/History.vue"; // <--- Thêm dòng này
import MyPlan from "../views/MyPlan.vue";
import FAQ from "../views/FAQ.vue";
import ForgotPassword from "../views/ForgotPassword.vue";

const routes = [
  { path: "/", name: "Home", component: Home },

  // Thêm meta: { requiresAuth: true } để đánh dấu các trang cần bảo vệ
  {
    path: "/dashboard",
    name: "Dashboard",
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: ForgotPassword,
  },
  { path: "/history", name: "History", component: History }, // <--- Gắn route
  {
    path: "/control/:id",
    name: "BotControl",
    component: BotControl,
    meta: { requiresAuth: true },
  },

  // Các trang chỉ dành cho khách (Đã đăng nhập rồi thì không cho vào Đăng nhập nữa)
  { path: "/login", name: "Login", component: Login, meta: { isGuest: true } },
  {
    path: "/register",
    name: "Register",
    component: Register,
    meta: { isGuest: true },
  },
  { path: "/profile", name: "Profile", component: Profile },
  { path: "/faq", name: "FAQ", component: FAQ },
  { path: "/my-plan", name: "MyPlan", component: MyPlan },
  { path: "/support", name: "Support", component: Support },
  { path: "/payment/:id", name: "Payment", component: Payment }, // <--- Thêm dòng này
  { path: "/topup", name: "Topup", component: Topup },
  { path: "/store", name: "Store", component: Store },

  {
    path: "/admin",
    name: "Admin",
    component: AdminDashboard,
    beforeEnter: (to, from, next) => {
      if (localStorage.getItem("role") === "admin") {
        next(); // Cho qua
      } else {
        next("/dashboard"); // Đá về Dashboard
      }
    },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// BỘ VỆ SĨ (ROUTE GUARD) KONTROL TRƯỚC KHI CHUYỂN TRANG
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token"); // Lấy vé thông hành từ trình duyệt

  if (to.meta.requiresAuth && !token) {
    // Nếu trang cần bảo vệ mà không có vé -> Đá về trang Đăng nhập
    next("/login");
  } else if (to.meta.isGuest && token) {
    // Nếu đã đăng nhập mà cố vào trang Login/Register -> Đá vào Dashboard
    next("/dashboard");
  } else {
    // Hợp lệ -> Cho qua
    next();
  }
});

export default router;
