const User = require("../models/User");
const Package = require("../models/Package");
const PromoCode = require("../models/PromoCode");

// 1. Lấy danh sách gói cước để hiển thị lên Web
const getPackages = async (req, res) => {
  try {
    const pkgs = await Package.find().sort({ price: 1 }); // Xếp giá từ thấp lên cao
    res.json(pkgs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Chức năng Mua Gói Cước (Trừ tiền)
const buyPackage = async (req, res) => {
  try {
    const { packageId } = req.body;
    const user = await User.findById(req.user.id);
    const pkg = await Package.findById(packageId);

    if (!pkg)
      return res
        .status(404)
        .json({ message: "Gói cước này không còn tồn tại!" });

    // Kiểm tra xem tiền trong ví có đủ không
    if (user.balance < pkg.price) {
      return res
        .status(400)
        .json({ message: "Số dư không đủ! Vui lòng nạp thêm tiền." });
    }

    // Trừ tiền
    user.balance -= pkg.price;

    // Tính toán thời gian hết hạn (Expire)
    const now = new Date();
    // Nếu người dùng đang còn hạn, ta cộng dồn. Nếu đã hết hạn hoặc chưa từng mua, ta tính từ bây giờ.
    let currentExpire = user.expireAt ? new Date(user.expireAt) : now;
    if (currentExpire < now) currentExpire = now;

    // Cộng thêm số giờ (1 giờ = 60 phút * 60 giây * 1000 mili-giây)
    currentExpire.setTime(
      currentExpire.getTime() + pkg.durationHours * 60 * 60 * 1000,
    );
    user.expireAt = currentExpire;

    await user.save();
    res.status(200).json({
      message: `Giao dịch thành công! Bạn đã mua ${pkg.name}.`,
      balance: user.balance,
      expireAt: user.expireAt,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi giao dịch", error: error.message });
  }
};

// 3. Chức năng Nhập Mã Khuyến Mãi
const applyPromo = async (req, res) => {
  try {
    const { code } = req.body;
    const user = await User.findById(req.user.id);

    // Tìm mã code (Ép viết hoa hết để tránh lỗi gõ thường)
    const promo = await PromoCode.findOne({ code: code.toUpperCase() });

    if (!promo)
      return res.status(404).json({ message: "Mã khuyến mãi không hợp lệ!" });
    if (promo.usedCount >= promo.maxUses)
      return res
        .status(400)
        .json({ message: "Rất tiếc, mã này đã hết lượt sử dụng!" });
    if (promo.usedBy.includes(user._id))
      return res.status(400).json({
        message: "Bạn đã sử dụng mã này rồi. Mỗi người chỉ được 1 lần!",
      });

    // Cộng thời gian
    const now = new Date();
    let currentExpire = user.expireAt ? new Date(user.expireAt) : now;
    if (currentExpire < now) currentExpire = now;

    currentExpire.setTime(
      currentExpire.getTime() + promo.timeToAdd * 60 * 60 * 1000,
    );
    user.expireAt = currentExpire;

    // Cập nhật số liệu của mã Code
    promo.usedCount += 1;
    promo.usedBy.push(user._id); // Lưu lại dấu vân tay người dùng để lần sau cấm nhập nữa

    await user.save();
    await promo.save();

    res.status(200).json({
      message: `Áp dụng mã thành công! Bạn được tặng ${promo.timeToAdd} giờ sử dụng.`,
      expireAt: user.expireAt,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xử lý mã", error: error.message });
  }
};

module.exports = { getPackages, buyPackage, applyPromo };
