const Course = require('../models/Course');
const Category = require('../models/Category');
const Enrollment = require('../models/Enrollment');
const Material = require('../models/Material');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { verifyCoursePermission } = require('../utils/courseHelpers');

async function attachCourseMetrics(courses, user = null) {
  if (courses.length === 0) return [];
  const courseIds = courses.map((c) => c._id);

  const [enrollmentCounts, materialCounts, assignmentCounts, userEnrollments] =
    await Promise.all([
      Enrollment.aggregate([
        { $match: { course: { $in: courseIds }, status: { $ne: 'dropped' } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
      Material.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
      Assignment.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
      user
        ? Enrollment.find({
            course: { $in: courseIds },
            student: user._id,
            status: { $ne: 'dropped' },
          }).lean()
        : Promise.resolve([]),
    ]);

  const toMap = (rows) =>
    new Map(rows.map((r) => [r._id.toString(), r.count]));
  const enrollMap = toMap(enrollmentCounts);
  const materialMap = toMap(materialCounts);
  const assignmentMap = toMap(assignmentCounts);
  const myEnrollMap = new Map(
    userEnrollments.map((e) => [e.course.toString(), e])
  );

  return courses.map((course) => {
    const obj = course.toObject ? course.toObject() : course;
    const key = obj._id.toString();
    const myEnrollment = myEnrollMap.get(key) || null;
    return {
      ...obj,
      enrollmentCount: enrollMap.get(key) || 0,
      materialCount: materialMap.get(key) || 0,
      assignmentCount: assignmentMap.get(key) || 0,
      isEnrolled: Boolean(myEnrollment),
      myProgress: myEnrollment ? myEnrollment.progressPercent : null,
    };
  });
}

/**
 * GET /api/courses/categories
 */
const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ name: 1 }).lean();
  res.json({ success: true, data: categories });
});

/**
 * GET /api/courses
 */
const getCourses = asyncHandler(async (req, res) => {
  const { search, category, status, teacher } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  } else if (!req.user || req.user.role === 'student') {
    filter.status = { $ne: 'archived' };
  }

  if (category) filter.category = category;
  if (teacher) filter.teacher = teacher;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: regex }, { code: regex }, { description: regex }];
  }

  const courses = await Course.find(filter)
    .populate('teacher', 'fullName email studentCode')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  const enriched = await attachCourseMetrics(courses, req.user);
  res.json({ success: true, data: enriched });
});

/**
 * GET /api/courses/teaching
 */
const getMyTeachingCourses = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { teacher: req.user._id };
  const courses = await Course.find(filter)
    .populate('teacher', 'fullName email studentCode')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  const enriched = await attachCourseMetrics(courses, req.user);
  res.json({ success: true, data: enriched });
});

/**
 * GET /api/courses/:id
 */
const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('teacher', 'fullName email studentCode bio')
    .populate('category', 'name slug');

  if (!course) {
    throw new ApiError(404, 'Không tìm thấy khóa học');
  }

  const [enriched] = await attachCourseMetrics([course], req.user);
  let myEnrollment = null;
  if (req.user) {
    myEnrollment = await Enrollment.findOne({
      course: course._id,
      student: req.user._id,
      status: { $ne: 'dropped' },
    }).lean();
  }

  const isManager = Boolean(
    req.user &&
      (req.user.role === 'admin' ||
        (req.user.role === 'teacher' &&
          course.teacher._id.toString() === req.user._id.toString()))
  );

  res.json({
    success: true,
    data: {
      ...enriched,
      myEnrollment,
      isManager,
    },
  });
});

/**
 * POST /api/courses
 */
const createCourse = asyncHandler(async (req, res) => {
  const {
    title,
    code,
    description,
    category,
    semester,
    schedule,
    status,
    coverColor,
    maxStudents,
  } = req.body;

  if (!title || !code || !description || !category) {
    throw new ApiError(
      400,
      'Vui lòng nhập đầy đủ tên khóa học, mã lớp, mô tả và danh mục'
    );
  }

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new ApiError(400, 'Danh mục khóa học không tồn tại');
  }

  const course = await Course.create({
    title: title.trim(),
    code: code.trim().toUpperCase(),
    description: description.trim(),
    category,
    teacher: req.user._id,
    semester: semester || 'HK1 2026-2027',
    schedule: schedule || 'Thứ 2 - Thứ 4 (18:00 - 20:00)',
    status: status || 'open',
    coverColor: coverColor || 'indigo',
    maxStudents: maxStudents ? Number(maxStudents) : 60,
  });

  const populated = await Course.findById(course._id)
    .populate('teacher', 'fullName email studentCode')
    .populate('category', 'name slug');

  const [enriched] = await attachCourseMetrics([populated], req.user);
  res.status(201).json({
    success: true,
    message: 'Tạo khóa học mới thành công',
    data: enriched,
  });
});

/**
 * PUT /api/courses/:id
 */
const updateCourse = asyncHandler(async (req, res) => {
  const { course } = await verifyCoursePermission(req.params.id, req.user, {
    requireManage: true,
  });

  const editableFields = [
    'title',
    'code',
    'description',
    'category',
    'semester',
    'schedule',
    'status',
    'coverColor',
    'maxStudents',
  ];

  if (req.body.category) {
    const cat = await Category.findById(req.body.category);
    if (!cat) {
      throw new ApiError(400, 'Danh mục khóa học không tồn tại');
    }
  }

  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      course[field] =
        field === 'code'
          ? String(req.body[field]).trim().toUpperCase()
          : req.body[field];
    }
  });

  await course.save();

  const updated = await Course.findById(course._id)
    .populate('teacher', 'fullName email studentCode')
    .populate('category', 'name slug');
  const [enriched] = await attachCourseMetrics([updated], req.user);

  res.json({
    success: true,
    message: 'Cập nhật khóa học thành công',
    data: enriched,
  });
});

/**
 * DELETE /api/courses/:id
 */
const deleteCourse = asyncHandler(async (req, res) => {
  const { course } = await verifyCoursePermission(req.params.id, req.user, {
    requireManage: true,
  });

  await Promise.all([
    Material.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
    Assignment.deleteMany({ course: course._id }),
    Submission.deleteMany({ course: course._id }),
    Course.deleteOne({ _id: course._id }),
  ]);

  res.json({
    success: true,
    message: 'Đã xóa khóa học và toàn bộ dữ liệu liên quan',
  });
});

module.exports = {
  listCategories,
  getCourses,
  getMyTeachingCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
