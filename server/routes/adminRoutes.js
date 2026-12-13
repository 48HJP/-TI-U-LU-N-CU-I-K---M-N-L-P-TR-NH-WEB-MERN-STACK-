const express = require('express');
const {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  updateUserRole,
  getAllCoursesAdmin,
  updateCourseStatusAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.patch('/users/:id/role', updateUserRole);
router.get('/courses', getAllCoursesAdmin);
router.patch('/courses/:id/status', updateCourseStatusAdmin);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
