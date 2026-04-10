const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 1. Hàm Đăng Ký
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body; // Thêm email ở đây

    // Kiểm tra xem tài khoản HOẶC email đã tồn tại chưa
    const userExists = await User.findOne({ $or: [{ username }, { email }] });
    if (userExists)
      return res
        .status(400)
        .json({ message: "Tên tài khoản hoặc Email đã được sử dụng!" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Lưu vào Database kèm email
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "Đăng ký tài khoản thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 2. Hàm Đăng Nhập
// 2. Hàm Đăng Nhập (CÓ GẮN DEBUG)
const login = async (req, res) => {
  try {
    console.log("========== DEBUG LOGIN ==========");
    console.log("1. Dữ liệu Web gửi lên:", req.body);

    const { username, password } = req.body;

    // Ép Node.js in ra toàn bộ User đang có trong Database để kiểm tra
    const allUsers = await User.find({});
    console.log(`2. Hiện đang có ${allUsers.length} tài khoản trong Database.`);
    if (allUsers.length > 0) {
      console.log(
        "   Tên tài khoản đầu tiên trong DB là:",
        allUsers[0].username,
      );
      console.log("   Email đầu tiên trong DB là:", allUsers[0].email);
    }

    const user = await User.findOne({
      $or: [{ username: username }, { email: username }],
    });

    if (!user) {
      console.log("3. KẾT LUẬN: KHÔNG TÌM THẤY!");
      console.log("=================================");
      return res
        .status(400)
        .json({ message: "Tài khoản hoặc Email không tồn tại!" });
    }

    console.log("3. KẾT LUẬN: ĐÃ TÌM THẤY TÀI KHOẢN!");
    console.log("=================================");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Sai mật khẩu!" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({
      message: "Đăng nhập thành công!",
      token: token,
      username: user.username,
      role: user.role, // [MỚI] Trả thêm role về cho Frontend
    });
  } catch (error) {
    console.error("LỖI RỒI:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// 3. Đổi mật khẩu (Dùng mật khẩu cũ)
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    // 1. Tìm người dùng đang đăng nhập
    const user = await User.findById(req.user.id);
    if (!user)
      return res.status(404).json({ message: "Không tìm thấy người dùng" });

    // 2. Kiểm tra mật khẩu cũ
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Mật khẩu cũ không chính xác!" });

    // 3. Băm mật khẩu mới và lưu lại
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({
      message:
        "Đổi mật khẩu thành công! Vui lòng dùng mật khẩu mới cho lần đăng nhập sau.",
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// NHỚ XUẤT HÀM RA NHÉ!
// Lấy thông tin Ví tiền và Hạn sử dụng của User đang đăng nhập
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "balance expireAt role username email",
    );
    if (!user)
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// ... code cũ

// [MỚI] API Quên mật khẩu
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    // Tìm User theo email
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "Email này không tồn tại trong hệ thống!" });
    }

    // Mã hóa mật khẩu mới và đè vào dữ liệu cũ
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Lấy lại mật khẩu thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Nhớ ném nó vào danh sách Export nhé:
module.exports = { register, login, changePassword, getMe, resetPassword };
