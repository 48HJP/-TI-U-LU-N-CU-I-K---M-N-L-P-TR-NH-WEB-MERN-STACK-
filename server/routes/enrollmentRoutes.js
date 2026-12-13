const express = require('express');
const {
  getMyEnrollments,
  toggleMaterialComplete,
} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('student'));
router.get('/my', getMyEnrollments);
router.patch(
  '/course/:courseId/materials/:materialId/complete',
  toggleMaterialComplete
);

module.exports = router;
