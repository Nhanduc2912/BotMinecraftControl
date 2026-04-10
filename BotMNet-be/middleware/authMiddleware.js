const jwt = require("jsonwebtoken");
const User = require("../models/User"); // Phải nạp model User vào đây

// Chốt chặn 1: Yêu cầu Đăng nhập
const protect = async (req, res, next) => {
  // Thêm chữ async
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // [NÂNG CẤP] Lấy toàn bộ thông tin của người dùng (trừ cục password) gắn vào req
      req.user = await User.findById(decoded.id).select("-password");
      next();
    } catch (error) {
      res
        .status(401)
        .json({ message: "Không có quyền truy cập, token hỏng hoặc hết hạn!" });
    }
  }

  if (!token) {
    res
      .status(401)
      .json({ message: "Không có quyền truy cập, vui lòng đăng nhập!" });
  }
};

// Chốt chặn 2: Yêu cầu Quyền Admin
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next(); // Kính chào sếp, mời sếp đi tiếp
  } else {
    res.status(403).json({ message: "Khu vực cấm! Bạn không có quyền Admin!" });
  }
};

// [MỚI] Chốt chặn 3: Kiểm tra hạn sử dụng (Chỉ áp dụng cho User thường, Admin được miễn phí)
const requireSubscription = (req, res, next) => {
  // Admin thì xài thả ga không cần hạn
  if (req.user && req.user.role === "admin") {
    return next();
  }

  // Nếu chưa từng mua gói
  if (!req.user.expireAt) {
    return res
      .status(403)
      .json({
        message: "Bạn chưa mua gói thuê Bot. Vui lòng nạp tiền và mua gói!",
      });
  }

  // Kiểm tra thời gian thực
  const now = new Date();
  const expireTime = new Date(req.user.expireAt);

  if (now > expireTime) {
    return res
      .status(403)
      .json({
        message: "Gói thuê Bot của bạn đã hết hạn. Vui lòng gia hạn thêm!",
      });
  }

  // Vẫn còn hạn thì cho qua
  next();
};

// Nhớ xuất nó ra
module.exports = { protect, admin, requireSubscription };
