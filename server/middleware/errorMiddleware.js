/**
 * Custom operational HTTP error with status code.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Wraps async Express handlers to forward rejected promises to errorHandler.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function notFound(req, res, next) {
  next(new ApiError(404, `Không tìm thấy đường dẫn API: ${req.originalUrl}`));
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ nội bộ';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Định dạng mã định danh (${err.path}) không hợp lệ`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join('. ');
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'dữ liệu';
    const fieldLabelMap = {
      email: 'Email',
      code: 'Mã khóa học',
      slug: 'Slug danh mục',
      name: 'Tên danh mục',
    };
    const label = fieldLabelMap[duplicateField] || duplicateField;
    message = `${label} đã tồn tại trong hệ thống`;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token xác thực không hợp lệ';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Dung lượng tệp vượt quá giới hạn cho phép (tối đa 15MB)';
    } else {
      message = `Lỗi tải tệp lên: ${err.message}`;
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode === 500
      ? { stack: err.stack }
      : {}),
  });
}

module.exports = { ApiError, asyncHandler, notFound, errorHandler };
