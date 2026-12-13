const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');

function serializeUser(user) {
  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    studentCode: user.studentCode,
    bio: user.bio,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, role, studentCode } = req.body;

  if (!fullName || !email || !password) {
    throw new ApiError(400, 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu');
  }

  const allowedRegisterRoles = ['student', 'teacher'];
  const requestedRole = role ? String(role).toLowerCase() : 'student';
  if (!allowedRegisterRoles.includes(requestedRole)) {
    throw new ApiError(
      400,
      'Chỉ được phép đăng ký với vai trò Sinh viên hoặc Giảng viên'
    );
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new ApiError(409, 'Email này đã được sử dụng');
  }

  const user = await User.create({
    fullName: fullName.trim(),
    email: email.toLowerCase().trim(),
    password,
    role: requestedRole,
    studentCode: studentCode ? String(studentCode).trim() : '',
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: 'Đăng ký tài khoản thành công',
    data: {
      token,
      user: serializeUser(user),
    },
  });
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Vui lòng nhập email và mật khẩu');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+password'
  );
  if (!user) {
    throw new ApiError(401, 'Email hoặc mật khẩu không chính xác');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Email hoặc mật khẩu không chính xác');
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      'Tài khoản của bạn đang bị khóa bởi quản trị viên'
    );
  }

  const token = signToken(user);
  res.json({
    success: true,
    message: 'Đăng nhập thành công',
    data: {
      token,
      user: serializeUser(user),
    },
  });
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: serializeUser(req.user),
  });
});

/**
 * PUT /api/auth/profile
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, studentCode, bio, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng');
  }

  if (fullName !== undefined) user.fullName = String(fullName).trim();
  if (studentCode !== undefined) user.studentCode = String(studentCode).trim();
  if (bio !== undefined) user.bio = String(bio).trim();

  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, 'Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu mới');
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, 'Mật khẩu hiện tại không đúng');
    }
    if (String(newPassword).length < 6) {
      throw new ApiError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự');
    }
    user.password = newPassword;
  }

  await user.save();

  res.json({
    success: true,
    message: 'Cập nhật hồ sơ thành công',
    data: serializeUser(user),
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  serializeUser,
};
