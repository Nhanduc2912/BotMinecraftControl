const mongoose = require("mongoose");

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // Tên gói (VD: Gói 1 Tháng)
    durationHours: { type: Number, required: true }, // Số giờ cộng thêm (VD: 720 giờ = 30 ngày)
    price: { type: Number, required: true }, // Giá tiền (VD: 150000)
    description: { type: String }, // Lời khuyên/Mô tả
    isHot: { type: Boolean, default: false }, // Có gắn mác "Bán chạy" không
  },
  { timestamps: true },
);

module.exports = mongoose.model("Package", packageSchema);
