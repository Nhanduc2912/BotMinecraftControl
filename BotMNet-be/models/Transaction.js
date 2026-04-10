const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    token: { type: String, required: true, unique: true }, // Mã nạp VD: NAP123XYZ
    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "EXPIRED"],
      default: "PENDING",
    },
    expiresAt: { type: Date, required: true }, // Thời gian hết hạn (10 phút)
  },
  { timestamps: true },
);

module.exports = mongoose.model("Transaction", transactionSchema);
