const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Material = require('../models/Material');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const {
  verifyCoursePermission,
  recalculateEnrollmentProgress,
} = require('../utils/courseHelpers');

/**
 * POST /api/courses/:courseId/enroll
 */
const enrollInCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Không tìm thấy khóa học');
  }
  if (course.status !== 'open') {
    throw new ApiError(400, 'Khóa học này hiện đã đóng ghi danh');
  }

  const existing = await Enrollment.findOne({
    student: req.user._id,
    course: course._id,
  });
  if (existing && existing.status !== 'dropped') {
    throw new ApiError(409, 'Bạn đã ghi danh vào khóa học này rồi');
  }

  const currentCount = await Enrollment.countDocuments({
    course: course._id,
    status: { $ne: 'dropped' },
  });
  if (currentCount >= course.maxStudents) {
    throw new ApiError(400, 'Lớp học đã đạt sĩ số tối đa');
  }

  let enrollment;
  if (existing) {
    existing.status = 'active';
    existing.enrolledAt = new Date();
    enrollment = await existing.save();
  } else {
    enrollment = await Enrollment.create({
      student: req.user._id,
      course: course._id,
    });
  }

  await recalculateEnrollmentProgress(course._id, req.user._id);
  const refreshed = await Enrollment.findById(enrollment._id).lean();

  res.status(201).json({
    success: true,
    message: `Ghi danh thành công vào lớp ${course.title}`,
    data: refreshed,
  });
});

/**
 * DELETE /api/courses/:courseId/enroll
 */
const unenrollFromCourse = asyncHandler(async (req, res) => {
  const deleted = await Enrollment.findOneAndDelete({
    student: req.user._id,
    course: req.params.courseId,
  });
  if (!deleted) {
    throw new ApiError(404, 'Bạn chưa ghi danh khóa học này');
  }

  res.json({
    success: true,
    message: 'Đã hủy ghi danh khóa học',
  });
});

/**
 * GET /api/enrollments/my
 */
const getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({
    student: req.user._id,
    status: { $ne: 'dropped' },
  })
    .populate({
      path: 'course',
      populate: [
        { path: 'teacher', select: 'fullName email studentCode' },
        { path: 'category', select: 'name slug' },
      ],
    })
    .sort({ enrolledAt: -1 })
    .lean();

  const validEnrollments = enrollments.filter((e) => Boolean(e.course));
  const courseIds = validEnrollments.map((e) => e.course._id);

  const [materialCounts, assignmentCounts, mySubmissions] = await Promise.all([
    Material.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]),
    Assignment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]),
    Submission.find({
      course: { $in: courseIds },
      student: req.user._id,
    })
      .populate('assignment', 'maxScore')
      .lean(),
  ]);

  const matMap = new Map(materialCounts.map((r) => [r._id.toString(), r.count]));
  const assignMap = new Map(assignmentCounts.map((r) => [r._id.toString(), r.count]));

  const data = validEnrollments.map((enrollment) => {
    const cid = enrollment.course._id.toString();
    const courseSubs = mySubmissions.filter(
      (s) => s.course.toString() === cid
    );
    const gradedSubs = courseSubs.filter(
      (s) => s.status === 'graded' && s.score !== null
    );
    const averageScore =
      gradedSubs.length > 0
        ? Number(
            (
              gradedSubs.reduce((sum, s) => sum + s.score, 0) /
              gradedSubs.length
            ).toFixed(2)
          )
        : null;

    return {
      ...enrollment,
      materialCount: matMap.get(cid) || 0,
      assignmentCount: assignMap.get(cid) || 0,
      submittedCount: courseSubs.length,
      gradedCount: gradedSubs.length,
      averageScore,
    };
  });

  res.json({ success: true, data });
});

/**
 * GET /api/courses/:courseId/students
 */
const getCourseStudents = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await verifyCoursePermission(courseId, req.user, { requireManage: true });

  const [enrollments, submissions] = await Promise.all([
    Enrollment.find({ course: courseId, status: { $ne: 'dropped' } })
      .populate('student', 'fullName email studentCode isActive')
      .sort({ enrolledAt: -1 })
      .lean(),
    Submission.find({ course: courseId }).lean(),
  ]);

  const students = enrollments
    .filter((e) => Boolean(e.student))
    .map((e) => {
      const sid = e.student._id.toString();
      const studentSubs = submissions.filter(
        (s) => s.student.toString() === sid
      );
      const gradedSubs = studentSubs.filter(
        (s) => s.status === 'graded' && s.score !== null
      );
      const averageScore =
        gradedSubs.length > 0
          ? Number(
              (
                gradedSubs.reduce((sum, s) => sum + s.score, 0) /
                gradedSubs.length
              ).toFixed(2)
            )
          : null;

      return {
        enrollmentId: e._id,
        student: e.student,
        enrolledAt: e.enrolledAt,
        progressPercent: e.progressPercent,
        status: e.status,
        completedMaterialsCount: (e.completedMaterials || []).length,
        submittedCount: studentSubs.length,
        gradedCount: gradedSubs.length,
        averageScore,
      };
    });

  res.json({ success: true, data: students });
});

/**
 * PATCH /api/enrollments/course/:courseId/materials/:materialId/complete
 */
const toggleMaterialComplete = asyncHandler(async (req, res) => {
  const { courseId, materialId } = req.params;
  const { enrollment } = await verifyCoursePermission(courseId, req.user);

  if (!enrollment) {
    throw new ApiError(400, 'Chỉ sinh viên đã ghi danh mới có thể đánh dấu hoàn thành');
  }

  const material = await Material.findOne({ _id: materialId, course: courseId });
  if (!material) {
    throw new ApiError(404, 'Không tìm thấy tài liệu trong khóa học này');
  }

  const targetId = material._id.toString();
  const alreadyDone = enrollment.completedMaterials.some(
    (id) => id.toString() === targetId
  );

  const desiredState =
    req.body.completed !== undefined ? Boolean(req.body.completed) : !alreadyDone;

  if (desiredState && !alreadyDone) {
    enrollment.completedMaterials.push(material._id);
  } else if (!desiredState && alreadyDone) {
    enrollment.completedMaterials = enrollment.completedMaterials.filter(
      (id) => id.toString() !== targetId
    );
  }

  await enrollment.save();
  await recalculateEnrollmentProgress(courseId, req.user._id);
  const updated = await Enrollment.findById(enrollment._id).lean();

  res.json({
    success: true,
    message: desiredState
      ? 'Đã đánh dấu hoàn thành bài học'
      : 'Đã bỏ đánh dấu hoàn thành bài học',
    data: updated,
  });
});

module.exports = {
  enrollInCourse,
  unenrollFromCourse,
  getMyEnrollments,
  getCourseStudents,
  toggleMaterialComplete,
};
