const mongoose = require("mongoose");

const promoCodeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true }, // VD: FREE1DAY
    timeToAdd: { type: Number, required: true }, // Số giờ cộng thêm (VD: 24 là 1 ngày, 720 là 1 tháng)
    maxUses: { type: Number, default: 1 }, // Số lần nhập tối đa (1 = code cá nhân, 100 = code sự kiện)
    usedCount: { type: Number, default: 0 }, // Số người đã nhập
    usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Lưu danh sách những ai đã nhập để tránh nhập lại
  },
  { timestamps: true },
);

module.exports = mongoose.model("PromoCode", promoCodeSchema);
