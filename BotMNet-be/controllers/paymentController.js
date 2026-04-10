const Transaction = require("../models/Transaction");
const User = require("../models/User");

// 1. Tạo giao dịch mới
const createTransaction = async (req, res) => {
  try {
    const { amount } = req.body;
    if (amount < 10000)
      return res
        .status(400)
        .json({ message: "Số tiền nạp tối thiểu là 10.000đ" });

    // Tạo mã Token ngẫu nhiên (6 ký tự)
    const token = "NAP" + Math.random().toString(36).substr(2, 6).toUpperCase();

    // Hết hạn sau 10 phút
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const newTrans = new Transaction({
      user: req.user.id,
      amount,
      token,
      expiresAt,
    });
    await newTrans.save();

    res.status(201).json({ transId: newTrans._id });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi tạo giao dịch", error: error.message });
  }
};

// 2. Lấy thông tin giao dịch (Cho trang Checkout)
const getTransaction = async (req, res) => {
  try {
    const trans = await Transaction.findById(req.params.id);
    if (!trans)
      return res.status(404).json({ message: "Không tìm thấy giao dịch" });

    // Kiểm tra nếu quá 10 phút thì đổi trạng thái thành EXPIRED
    if (trans.status === "PENDING" && new Date() > trans.expiresAt) {
      trans.status = "EXPIRED";
      await trans.save();
    }

    res.status(200).json(trans);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 3. API DÀNH CHO WEBHOOK (Khi ngân hàng nhận được tiền, nó gọi API này)
// Hoặc bạn gọi API này bằng tay để test
const simulateBankWebhook = async (req, res) => {
  try {
    const { token } = req.params; // Tìm giao dịch theo nội dung chuyển khoản
    const trans = await Transaction.findOne({
      token: token,
      status: "PENDING",
    });

    if (!trans)
      return res
        .status(400)
        .json({ message: "Mã không tồn tại hoặc đã xử lý" });
    if (new Date() > trans.expiresAt)
      return res.status(400).json({ message: "Giao dịch đã hết hạn" });

    // NẾU TÌM THẤY VÀ CÒN HẠN -> CỘNG TIỀN CHO USER
    trans.status = "SUCCESS";
    await trans.save();

    const user = await User.findById(trans.user);
    user.balance += trans.amount;
    await user.save();

    res
      .status(200)
      .json({ message: `Đã cộng ${trans.amount}đ cho tài khoản thành công!` });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// [MỚI] 4. API TỰ ĐỘNG ĐÓN TÍN HIỆU TỪ SEPAY
const sepayWebhook = async (req, res) => {
  try {
    // SePay sẽ bắn một cục data JSON vào đây khi có biến động số dư
    const { transferAmount, amountIn, transactionContent, content } = req.body;

    // Lấy số tiền và nội dung chuyển khoản (SePay có thể dùng 1 trong 2 tên biến tùy phiên bản)
    const amount = transferAmount || amountIn;
    const memo = transactionContent || content || req.body.description || "";

    console.log(
      `💰 [SePay BÁO CÁO] Vừa nhận được: ${amount}đ. Nội dung: ${memo}`,
    );

    // Nếu không phải là tiền cộng vào thì bỏ qua
    if (!amount || amount <= 0)
      return res.status(200).json({ message: "Không phải giao dịch nạp tiền" });

    // Tìm mã Token (VD: NAPK8T2Q) trong nội dung chuyển khoản bằng Regex
    const match = memo.match(/NAP[A-Z0-9]+/i);
    if (!match)
      return res
        .status(200)
        .json({ message: "Chuyển khoản thường, không chứa mã nạp game" });

    const token = match[0].toUpperCase();

    // Đi tìm giao dịch đang treo chờ tiền
    const trans = await Transaction.findOne({
      token: token,
      status: "PENDING",
    });

    if (!trans) {
      console.log(`❌ [SePay] Mã ${token} không tồn tại hoặc đã bị hủy.`);
      return res.status(200).json({ message: "Mã không hợp lệ" }); // Vẫn trả 200 OK để SePay không gửi lại lần nữa
    }

    // BÙM! TÌM THẤY GIAO DỊCH, CỘNG TIỀN THÔI!
    trans.status = "SUCCESS";
    await trans.save();

    const user = await User.findById(trans.user);
    // Nạp bao nhiêu cộng bấy nhiêu thực tế cho công bằng
    user.balance += amount;
    await user.save();

    console.log(
      `✅ [THÀNH CÔNG] Đã cộng ${amount}đ cho tài khoản ${user.username}`,
    );

    // Báo cho SePay biết là "Tui xử lý xong rồi, đừng gửi nữa"
    res.status(200).json({ success: true, message: "Đã cộng tiền cho User" });
  } catch (error) {
    console.error("Lỗi Webhook SePay:", error);
    res.status(500).json({ message: "Lỗi server xử lý" });
  }
};
const getUserTransactions = async (req, res) => {
  try {
    // Tìm tất cả giao dịch của user đang đăng nhập, xếp mới nhất lên đầu
    const trans = await Transaction.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(trans);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// NHỚ XUẤT NÓ RA Ở DÒNG CUỐI CÙNG NHÉ:
module.exports = {
  createTransaction,
  getTransaction,
  simulateBankWebhook,
  sepayWebhook,
  getUserTransactions,
};
