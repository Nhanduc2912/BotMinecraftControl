// src/store/layout.js
import { ref } from "vue";

// Biến toàn cục lưu trạng thái gấp gọn của Sidebar
export const isSidebarCollapsed = ref(false);

// Hàm chuyển đổi trạng thái
export const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
};
