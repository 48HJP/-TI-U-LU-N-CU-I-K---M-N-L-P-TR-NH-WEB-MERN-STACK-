const express = require('express');
const {
  updateMaterial,
  deleteMaterial,
} = require('../controllers/materialController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadMaterialFile } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect, authorize('teacher', 'admin'));
router.put('/:id', uploadMaterialFile.single('file'), updateMaterial);
router.delete('/:id', deleteMaterial);

module.exports = router;
