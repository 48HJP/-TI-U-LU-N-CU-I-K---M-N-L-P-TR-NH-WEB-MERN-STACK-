const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const {
  verifyCoursePermission,
  recalculateEnrollmentProgress,
} = require('../utils/courseHelpers');

/**
 * GET /api/courses/:courseId/assignments
 */
const getCourseAssignments = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { isManager } = await verifyCoursePermission(courseId, req.user);

  const assignments = await Assignment.find({ course: courseId })
    .populate('createdBy', 'fullName')
    .sort({ dueDate: 1, createdAt: -1 })
    .lean();

  if (assignments.length === 0) {
    return res.json({ success: true, data: [] });
  }

  const assignmentIds = assignments.map((a) => a._id);

  if (isManager) {
    const submissionStats = await Submission.aggregate([
      { $match: { assignment: { $in: assignmentIds } } },
      {
        $group: {
          _id: '$assignment',
          submissionCount: { $sum: 1 },
          gradedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] },
          },
        },
      },
    ]);
    const statMap = new Map(
      submissionStats.map((s) => [s._id.toString(), s])
    );

    return res.json({
      success: true,
      data: assignments.map((a) => {
        const stats = statMap.get(a._id.toString());
        return {
          ...a,
          submissionCount: stats ? stats.submissionCount : 0,
          gradedCount: stats ? stats.gradedCount : 0,
        };
      }),
    });
  }

  const mySubs = await Submission.find({
    assignment: { $in: assignmentIds },
    student: req.user._id,
  }).lean();
  const subMap = new Map(mySubs.map((s) => [s.assignment.toString(), s]));

  return res.json({
    success: true,
    data: assignments.map((a) => ({
      ...a,
      mySubmission: subMap.get(a._id.toString()) || null,
    })),
  });
});

/**
 * POST /api/courses/:courseId/assignments
 */
const createAssignment = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await verifyCoursePermission(courseId, req.user, { requireManage: true });

  const { title, description, dueDate, maxScore } = req.body;
  if (!title || !description || !dueDate) {
    throw new ApiError(
      400,
      'Vui lòng nhập đầy đủ tiêu đề, mô tả và hạn nộp bài tập'
    );
  }

  const assignment = await Assignment.create({
    course: courseId,
    title: title.trim(),
    description: description.trim(),
    dueDate: new Date(dueDate),
    maxScore: maxScore ? Number(maxScore) : 10,
    attachmentUrl: req.file ? `/uploads/materials/${req.file.filename}` : '',
    attachmentName: req.file
      ? req.file.decodedOriginalName || req.file.originalname
      : '',
    createdBy: req.user._id,
  });

  await recalculateEnrollmentProgress(courseId);

  res.status(201).json({
    success: true,
    message: 'Tạo bài tập thành công',
    data: assignment,
  });
});

/**
 * PUT /api/assignments/:id
 */
const updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    throw new ApiError(404, 'Không tìm thấy bài tập');
  }

  await verifyCoursePermission(assignment.course, req.user, {
    requireManage: true,
  });

  if (req.body.title !== undefined) assignment.title = req.body.title.trim();
  if (req.body.description !== undefined) {
    assignment.description = req.body.description.trim();
  }
  if (req.body.dueDate !== undefined) {
    assignment.dueDate = new Date(req.body.dueDate);
  }
  if (req.body.maxScore !== undefined) {
    assignment.maxScore = Number(req.body.maxScore);
  }
  if (req.file) {
    assignment.attachmentUrl = `/uploads/materials/${req.file.filename}`;
    assignment.attachmentName =
      req.file.decodedOriginalName || req.file.originalname;
  }

  await assignment.save();

  res.json({
    success: true,
    message: 'Cập nhật bài tập thành công',
    data: assignment,
  });
});

/**
 * DELETE /api/assignments/:id
 */
const deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    throw new ApiError(404, 'Không tìm thấy bài tập');
  }

  await verifyCoursePermission(assignment.course, req.user, {
    requireManage: true,
  });

  const courseId = assignment.course;
  await Promise.all([
    Submission.deleteMany({ assignment: assignment._id }),
    Assignment.deleteOne({ _id: assignment._id }),
  ]);
  await recalculateEnrollmentProgress(courseId);

  res.json({
    success: true,
    message: 'Đã xóa bài tập',
  });
});

module.exports = {
  getCourseAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
};
