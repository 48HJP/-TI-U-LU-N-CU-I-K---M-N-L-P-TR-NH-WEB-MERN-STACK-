const express = require('express');
const {
  listCategories,
  getCourses,
  getMyTeachingCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const {
  getCourseMaterials,
  createMaterial,
} = require('../controllers/materialController');
const {
  getCourseAssignments,
  createAssignment,
} = require('../controllers/assignmentController');
const {
  enrollInCourse,
  unenrollFromCourse,
  getCourseStudents,
} = require('../controllers/enrollmentController');
const {
  protect,
  optionalProtect,
  authorize,
} = require('../middleware/authMiddleware');
const { uploadMaterialFile } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/categories', listCategories);
router.get(
  '/teaching',
  protect,
  authorize('teacher', 'admin'),
  getMyTeachingCourses
);

router.get('/', optionalProtect, getCourses);
router.post('/', protect, authorize('teacher', 'admin'), createCourse);
router.get('/:id', optionalProtect, getCourseById);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);

router.get('/:courseId/materials', protect, getCourseMaterials);
router.post(
  '/:courseId/materials',
  protect,
  authorize('teacher', 'admin'),
  uploadMaterialFile.single('file'),
  createMaterial
);

router.get('/:courseId/assignments', protect, getCourseAssignments);
router.post(
  '/:courseId/assignments',
  protect,
  authorize('teacher', 'admin'),
  uploadMaterialFile.single('attachment'),
  createAssignment
);

router.post('/:courseId/enroll', protect, authorize('student'), enrollInCourse);
router.delete(
  '/:courseId/enroll',
  protect,
  authorize('student'),
  unenrollFromCourse
);
router.get(
  '/:courseId/students',
  protect,
  authorize('teacher', 'admin'),
  getCourseStudents
);

module.exports = router;
