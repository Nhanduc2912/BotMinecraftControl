const mongoose = require("mongoose");

// Định nghĩa cái "khuôn" (Schema) cho một con Bot
const botSchema = new mongoose.Schema(
  {
    ip: {
      type: String,
      required: [true, "Bắt buộc phải nhập IP Server"],
      trim: true, // Tự động xóa khoảng trắng thừa ở 2 đầu
    },
    username: {
      type: String,
      required: [true, "Bắt buộc phải nhập tên Bot"],
      trim: true,
    },
    version: {
      type: String,
      default: "false", // Mặc định là 'false' để tự động nhận diện phiên bản
    },
    status: {
      type: String,
      enum: ["Offline", "Online", "Connecting", "Error"], // Chỉ cho phép 4 trạng thái này
      default: "Offline",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Chỗ này mình để sẵn một "móc treo" cho tính năng đăng nhập sau này
    // owner: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'User'
    // }
  },
  {
    timestamps: true, // Tự động thêm ngày tạo (createdAt) và ngày cập nhật (updatedAt)
  },
);

// Tạo model từ schema và xuất ra để các file khác dùng
module.exports = mongoose.model("Bot", botSchema);
