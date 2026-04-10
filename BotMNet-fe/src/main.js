import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import router from "./router"; // Thêm dòng này

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

const app = createApp(App);
app.use(router); // Thêm dòng này
app.mount("#app");
