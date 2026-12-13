const express = require('express');
const {
  updateAssignment,
  deleteAssignment,
} = require('../controllers/assignmentController');
const {
  submitAssignment,
  getAssignmentSubmissions,
} = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  uploadMaterialFile,
  uploadSubmissionFile,
} = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);
router.put(
  '/:id',
  authorize('teacher', 'admin'),
  uploadMaterialFile.single('attachment'),
  updateAssignment
);
router.delete('/:id', authorize('teacher', 'admin'), deleteAssignment);

router.post(
  '/:assignmentId/submit',
  authorize('student'),
  uploadSubmissionFile.single('file'),
  submitAssignment
);
router.get(
  '/:assignmentId/submissions',
  authorize('teacher', 'admin'),
  getAssignmentSubmissions
);

module.exports = router;
