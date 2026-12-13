const express = require('express');
const {
  gradeSubmission,
  getMyGrades,
} = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/my', authorize('student'), getMyGrades);
router.patch('/:id/grade', authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
