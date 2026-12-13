const User = require('../models/User');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');

function buildSlug(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * GET /api/admin/stats
 */
const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalTeachers,
    totalStudents,
    lockedUsers,
    totalCourses,
    openCourses,
    totalCategories,
    totalEnrollments,
    totalAssignments,
    totalSubmissions,
    pendingSubmissions,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ isActive: false }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'open' }),
    Category.countDocuments(),
    Enrollment.countDocuments({ status: { $ne: 'dropped' } }),
    Assignment.countDocuments(),
    Submission.countDocuments(),
    Submission.countDocuments({ status: { $ne: 'graded' } }),
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalTeachers,
      totalStudents,
      lockedUsers,
      totalCourses,
      openCourses,
      totalCategories,
      totalEnrollments,
      totalAssignments,
      totalSubmissions,
      pendingSubmissions,
    },
  });
});

/**
 * GET /api/admin/users
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { search, role, isActive } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (isActive === 'true') filter.isActive = true;
  if (isActive === 'false') filter.isActive = false;

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { fullName: regex },
      { email: regex },
      { studentCode: regex },
    ];
  }

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: users });
});

/**
 * PATCH /api/admin/users/:id/toggle-status
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'Không thể tự khóa tài khoản quản trị đang đăng nhập');
  }

  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: user.isActive
      ? `Đã mở khóa tài khoản ${user.fullName}`
      : `Đã khóa tài khoản ${user.fullName}`,
    data: user,
  });
});

/**
 * PATCH /api/admin/users/:id/role
 */
const updateUserRole = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'Không thể tự thay đổi vai trò của chính mình');
  }

  const { role } = req.body;
  if (!['admin', 'teacher', 'student'].includes(role)) {
    throw new ApiError(400, 'Vai trò không hợp lệ');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng');
  }

  res.json({
    success: true,
    message: `Đã cập nhật vai trò cho ${user.fullName}`,
    data: user,
  });
});

/**
 * GET /api/admin/courses
 */
const getAllCoursesAdmin = asyncHandler(async (req, res) => {
  const { search, category, status } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: regex }, { code: regex }];
  }

  const courses = await Course.find(filter)
    .populate('teacher', 'fullName email studentCode')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .lean();

  const courseIds = courses.map((c) => c._id);
  const enrollAgg = await Enrollment.aggregate([
    { $match: { course: { $in: courseIds }, status: { $ne: 'dropped' } } },
    { $group: { _id: '$course', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(enrollAgg.map((e) => [e._id.toString(), e.count]));

  res.json({
    success: true,
    data: courses.map((c) => ({
      ...c,
      enrollmentCount: countMap.get(c._id.toString()) || 0,
    })),
  });
});

/**
 * PATCH /api/admin/courses/:id/status
 */
const updateCourseStatusAdmin = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['open', 'closed', 'archived'].includes(status)) {
    throw new ApiError(400, 'Trạng thái khóa học không hợp lệ');
  }

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  )
    .populate('teacher', 'fullName email')
    .populate('category', 'name slug');

  if (!course) {
    throw new ApiError(404, 'Không tìm thấy khóa học');
  }

  res.json({
    success: true,
    message: 'Đã cập nhật trạng thái khóa học',
    data: course,
  });
});

/**
 * POST /api/admin/categories
 */
const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Vui lòng nhập tên danh mục');
  }

  const slug = buildSlug(name);
  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description ? description.trim() : '',
  });

  res.status(201).json({
    success: true,
    message: 'Tạo danh mục khóa học thành công',
    data: category,
  });
});

/**
 * PUT /api/admin/categories/:id
 */
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Không tìm thấy danh mục');
  }

  if (req.body.name !== undefined) {
    category.name = req.body.name.trim();
    category.slug = buildSlug(req.body.name);
  }
  if (req.body.description !== undefined) {
    category.description = req.body.description.trim();
  }

  await category.save();
  res.json({
    success: true,
    message: 'Cập nhật danh mục thành công',
    data: category,
  });
});

/**
 * DELETE /api/admin/categories/:id
 */
const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Course.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    throw new ApiError(
      400,
      `Không thể xóa danh mục vì vẫn còn ${inUse} khóa học đang sử dụng`
    );
  }

  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Không tìm thấy danh mục');
  }

  res.json({
    success: true,
    message: 'Đã xóa danh mục khóa học',
  });
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  updateUserRole,
  getAllCoursesAdmin,
  updateCourseStatusAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
};
