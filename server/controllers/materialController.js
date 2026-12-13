const Material = require('../models/Material');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const {
  verifyCoursePermission,
  recalculateEnrollmentProgress,
} = require('../utils/courseHelpers');

function validateMaterialPayload(type, body, file, existingMaterial = null) {
  if (type === 'pdf') {
    if (!file && !(existingMaterial && existingMaterial.fileUrl) && !body.fileUrl) {
      throw new ApiError(400, 'Vui lòng tải lên tệp PDF/tài liệu cho mục này');
    }
  } else if (type === 'video') {
    const url = body.videoUrl ?? existingMaterial?.videoUrl ?? '';
    if (!url || !/^https?:\/\/.+/i.test(url.trim())) {
      throw new ApiError(400, 'Vui lòng nhập đường dẫn Video hợp lệ (http/https)');
    }
  } else if (type === 'reading') {
    const content = body.content ?? existingMaterial?.content ?? '';
    if (!String(content).trim()) {
      throw new ApiError(400, 'Vui lòng nhập nội dung bài đọc');
    }
  }
}

/**
 * GET /api/courses/:courseId/materials
 */
const getCourseMaterials = asyncHandler(async (req, res) => {
  await verifyCoursePermission(req.params.courseId, req.user);
  const materials = await Material.find({ course: req.params.courseId })
    .populate('createdBy', 'fullName')
    .sort({ order: 1, createdAt: 1 })
    .lean();

  res.json({ success: true, data: materials });
});

/**
 * POST /api/courses/:courseId/materials
 */
const createMaterial = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await verifyCoursePermission(courseId, req.user, { requireManage: true });

  const { title, description, type, videoUrl, content, order } = req.body;
  if (!title || !type) {
    throw new ApiError(400, 'Vui lòng nhập tiêu đề và loại tài liệu');
  }

  validateMaterialPayload(type, req.body, req.file);

  const count = await Material.countDocuments({ course: courseId });
  const material = await Material.create({
    course: courseId,
    title: title.trim(),
    description: description ? description.trim() : '',
    type,
    fileUrl: req.file
      ? `/uploads/materials/${req.file.filename}`
      : req.body.fileUrl || '',
    fileName: req.file
      ? req.file.decodedOriginalName || req.file.originalname
      : req.body.fileName || '',
    videoUrl: type === 'video' ? videoUrl.trim() : '',
    content: type === 'reading' ? content.trim() : '',
    order: order ? Number(order) : count + 1,
    createdBy: req.user._id,
  });

  await recalculateEnrollmentProgress(courseId);

  res.status(201).json({
    success: true,
    message: 'Đăng tải tài liệu thành công',
    data: material,
  });
});

/**
 * PUT /api/materials/:id
 */
const updateMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) {
    throw new ApiError(404, 'Không tìm thấy tài liệu');
  }

  await verifyCoursePermission(material.course, req.user, {
    requireManage: true,
  });

  const nextType = req.body.type || material.type;
  validateMaterialPayload(nextType, req.body, req.file, material);

  if (req.body.title !== undefined) material.title = req.body.title.trim();
  if (req.body.description !== undefined) {
    material.description = req.body.description.trim();
  }
  if (req.body.order !== undefined) material.order = Number(req.body.order);
  material.type = nextType;

  if (req.file) {
    material.fileUrl = `/uploads/materials/${req.file.filename}`;
    material.fileName = req.file.decodedOriginalName || req.file.originalname;
  }
  if (nextType === 'video' && req.body.videoUrl !== undefined) {
    material.videoUrl = req.body.videoUrl.trim();
  }
  if (nextType === 'reading' && req.body.content !== undefined) {
    material.content = req.body.content.trim();
  }

  await material.save();

  res.json({
    success: true,
    message: 'Cập nhật tài liệu thành công',
    data: material,
  });
});

/**
 * DELETE /api/materials/:id
 */
const deleteMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) {
    throw new ApiError(404, 'Không tìm thấy tài liệu');
  }

  await verifyCoursePermission(material.course, req.user, {
    requireManage: true,
  });

  const courseId = material.course;
  await Material.deleteOne({ _id: material._id });
  await recalculateEnrollmentProgress(courseId);

  res.json({
    success: true,
    message: 'Đã xóa tài liệu khỏi khóa học',
  });
});

module.exports = {
  getCourseMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
};
