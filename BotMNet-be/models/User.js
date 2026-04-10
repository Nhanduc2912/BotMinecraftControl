const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Vui lòng nhập tên tài khoản"],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Vui lòng nhập Email"],
      unique: true,
      trim: true,
    }, // <-- Thêm dòng này
    password: { type: String, required: [true, "Vui lòng nhập mật khẩu"] },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    balance: { type: Number, default: 0 }, // Số dư tiền nạp (VNĐ)
    expireAt: { type: Date, default: null }, // Hạn sử dụng Bot (Null = chưa mua gói)
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
