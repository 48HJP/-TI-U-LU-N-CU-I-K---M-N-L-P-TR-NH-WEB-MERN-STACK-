const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Material = require('../models/Material');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { ApiError } = require('../middleware/errorMiddleware');

/**
 * Verify course existence and user permission (teacher owner, admin, or enrolled student).
 */
async function verifyCoursePermission(courseId, user, { requireManage = false } = {}) {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Không tìm thấy khóa học');
  }

  const isAdmin = user.role === 'admin';
  const isOwnerTeacher =
    user.role === 'teacher' && course.teacher.toString() === user._id.toString();

  if (requireManage) {
    if (!isAdmin && !isOwnerTeacher) {
      throw new ApiError(403, 'Chỉ giảng viên phụ trách hoặc quản trị viên mới có quyền chỉnh sửa khóa học này');
    }
    return { course, enrollment: null, isManager: true };
  }

  if (isAdmin || isOwnerTeacher) {
    return { course, enrollment: null, isManager: true };
  }

  const enrollment = await Enrollment.findOne({
    course: course._id,
    student: user._id,
    status: { $ne: 'dropped' },
  });

  if (!enrollment) {
    throw new ApiError(403, 'Bạn cần ghi danh vào khóa học để truy cập nội dung này');
  }

  return { course, enrollment, isManager: false };
}

/**
 * Recalculate learning progress percentage for one student or all enrolled students in a course.
 */
async function recalculateEnrollmentProgress(courseId, studentId = null) {
  const [materialIds, totalAssignments] = await Promise.all([
    Material.find({ course: courseId }).distinct('_id'),
    Assignment.countDocuments({ course: courseId }),
  ]);

  const validMaterialIdSet = new Set(materialIds.map((id) => id.toString()));
  const totalItems = materialIds.length + totalAssignments;

  const filter = { course: courseId, status: { $ne: 'dropped' } };
  if (studentId) {
    filter.student = studentId;
  }

  const enrollments = await Enrollment.find(filter);
  if (enrollments.length === 0) return;

  await Promise.all(
    enrollments.map(async (enrollment) => {
      const cleanedMaterials = enrollment.completedMaterials.filter((mId) =>
        validMaterialIdSet.has(mId.toString())
      );

      const submittedCount = await Submission.countDocuments({
        course: courseId,
        student: enrollment.student,
      });

      const completedCount = cleanedMaterials.length + submittedCount;
      const progressPercent =
        totalItems === 0
          ? 0
          : Math.min(100, Math.round((completedCount / totalItems) * 100));

      enrollment.completedMaterials = cleanedMaterials;
      enrollment.progressPercent = progressPercent;
      enrollment.status = progressPercent === 100 ? 'completed' : 'active';
      await enrollment.save();
    })
  );
}

module.exports = {
  verifyCoursePermission,
  recalculateEnrollmentProgress,
};
