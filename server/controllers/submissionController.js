const Assignment = require('../models/Assignment');
const Enrollment = require('../models/Enrollment');
const Submission = require('../models/Submission');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const {
  verifyCoursePermission,
  recalculateEnrollmentProgress,
} = require('../utils/courseHelpers');

/**
 * POST /api/assignments/:assignmentId/submit
 */
const submitAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.assignmentId);
  if (!assignment) {
    throw new ApiError(404, 'Không tìm thấy bài tập');
  }

  await verifyCoursePermission(assignment.course, req.user);

  const textContent = req.body.textContent ? req.body.textContent.trim() : '';
  if (!textContent && !req.file) {
    throw new ApiError(
      400,
      'Vui lòng nhập nội dung bài làm hoặc đính kèm tệp nộp bài'
    );
  }

  const existing = await Submission.findOne({
    assignment: assignment._id,
    student: req.user._id,
  });

  if (existing && existing.status === 'graded') {
    throw new ApiError(
      400,
      'Bài tập này đã được giảng viên chấm điểm, không thể nộp lại'
    );
  }

  const now = new Date();
  const status = now > assignment.dueDate ? 'late' : 'submitted';

  const payload = {
    assignment: assignment._id,
    course: assignment.course,
    student: req.user._id,
    textContent,
    status,
    submittedAt: now,
  };

  if (req.file) {
    payload.fileUrl = `/uploads/submissions/${req.file.filename}`;
    payload.fileName = req.file.decodedOriginalName || req.file.originalname;
  } else if (existing) {
    payload.fileUrl = existing.fileUrl;
    payload.fileName = existing.fileName;
  }

  let submission;
  if (existing) {
    Object.assign(existing, payload);
    submission = await existing.save();
  } else {
    submission = await Submission.create(payload);
  }

  await recalculateEnrollmentProgress(assignment.course, req.user._id);

  res.status(existing ? 200 : 201).json({
    success: true,
    message:
      status === 'late'
        ? 'Đã nộp bài (ghi nhận nộp muộn hạn)'
        : 'Nộp bài tập thành công',
    data: submission,
  });
});

/**
 * GET /api/assignments/:assignmentId/submissions
 */
const getAssignmentSubmissions = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.assignmentId);
  if (!assignment) {
    throw new ApiError(404, 'Không tìm thấy bài tập');
  }

  await verifyCoursePermission(assignment.course, req.user, {
    requireManage: true,
  });

  const [submissions, enrollments] = await Promise.all([
    Submission.find({ assignment: assignment._id })
      .populate('student', 'fullName email studentCode')
      .populate('gradedBy', 'fullName')
      .sort({ submittedAt: -1 })
      .lean(),
    Enrollment.find({
      course: assignment.course,
      status: { $ne: 'dropped' },
    })
      .populate('student', 'fullName email studentCode')
      .lean(),
  ]);

  const submittedStudentIds = new Set(
    submissions.map((s) => s.student?._id?.toString()).filter(Boolean)
  );
  const missingStudents = enrollments
    .map((e) => e.student)
    .filter((st) => st && !submittedStudentIds.has(st._id.toString()));

  res.json({
    success: true,
    data: {
      assignment,
      submissions,
      missingStudents,
    },
  });
});

/**
 * PATCH /api/submissions/:id/grade
 */
const gradeSubmission = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id).populate(
    'assignment'
  );
  if (!submission) {
    throw new ApiError(404, 'Không tìm thấy bài nộp');
  }

  await verifyCoursePermission(submission.course, req.user, {
    requireManage: true,
  });

  const { score, feedback } = req.body;
  const numericScore = Number(score);
  const maxScore = submission.assignment ? submission.assignment.maxScore : 10;

  if (score === undefined || score === '' || Number.isNaN(numericScore)) {
    throw new ApiError(400, 'Vui lòng nhập điểm số hợp lệ');
  }
  if (numericScore < 0 || numericScore > maxScore) {
    throw new ApiError(400, `Điểm phải nằm trong khoảng từ 0 đến ${maxScore}`);
  }

  submission.score = numericScore;
  submission.feedback = feedback ? String(feedback).trim() : '';
  submission.status = 'graded';
  submission.gradedAt = new Date();
  submission.gradedBy = req.user._id;

  await submission.save();

  const populated = await Submission.findById(submission._id)
    .populate('student', 'fullName email studentCode')
    .populate('gradedBy', 'fullName')
    .lean();

  res.json({
    success: true,
    message: 'Chấm điểm bài tập thành công',
    data: populated,
  });
});

/**
 * GET /api/submissions/my
 */
const getMyGrades = asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ student: req.user._id })
    .populate('course', 'title code')
    .populate('assignment', 'title dueDate maxScore')
    .populate('gradedBy', 'fullName')
    .sort({ submittedAt: -1 })
    .lean();

  res.json({ success: true, data: submissions });
});

module.exports = {
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  getMyGrades,
};
