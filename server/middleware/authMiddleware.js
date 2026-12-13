const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');
const { ApiError, asyncHandler } = require('./errorMiddleware');

async function resolveUserFromAuthHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  if (!token) return null;
  const decoded = verifyToken(token);
  const user = await User.findById(decoded.id).select('-password');
  return user;
}

/**
 * Require valid JWT and active account.
 */
const protect = asyncHandler(async (req, _res, next) => {
  const user = await resolveUserFromAuthHeader(req.headers.authorization);
  if (!user) {
    throw new ApiError(401, 'Vui lòng đăng nhập để tiếp tục');
  }
  if (!user.isActive) {
    throw new ApiError(
      403,
      'Tài khoản của bạn đã bị khóa bởi quản trị viên. Vui lòng liên hệ hỗ trợ.'
    );
  }
  req.user = user;
  next();
});

/**
 * Attach req.user when a valid active token is present, otherwise continue anonymously.
 */
const optionalProtect = asyncHandler(async (req, _res, next) => {
  try {
    const user = await resolveUserFromAuthHeader(req.headers.authorization);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch (_err) {
    // Public endpoint treats malformed/expired optional tokens as anonymous.
  }
  next();
});

/**
 * Restrict access to specified roles.
 */
function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'Bạn không có quyền thực hiện thao tác này')
      );
    }
    return next();
  };
}

module.exports = { protect, optionalProtect, authorize };
