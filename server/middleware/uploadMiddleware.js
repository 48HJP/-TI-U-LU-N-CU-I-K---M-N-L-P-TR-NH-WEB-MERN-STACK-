const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { ApiError } = require('./errorMiddleware');

const MATERIAL_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.txt',
  '.zip',
]);

const SUBMISSION_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
  '.zip',
  '.rar',
  '.png',
  '.jpg',
  '.jpeg',
]);

function decodeOriginalName(rawName) {
  try {
    return Buffer.from(rawName, 'latin1').toString('utf8');
  } catch (_err) {
    return rawName;
  }
}

function sanitizeFilename(name) {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 60);
  return `${base || 'file'}_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`;
}

function createUploader(subFolder, allowedExtensions) {
  const uploadDir = path.join(__dirname, '..', 'uploads', subFolder);
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const decoded = decodeOriginalName(file.originalname);
      file.decodedOriginalName = decoded;
      cb(null, sanitizeFilename(decoded));
    },
  });

  const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(ext)) {
      return cb(
        new ApiError(
          400,
          `Định dạng tệp "${ext}" không được hỗ trợ. Hỗ trợ: ${Array.from(allowedExtensions).join(', ')}`
        )
      );
    }
    return cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 15 * 1024 * 1024 },
  });
}

const uploadMaterialFile = createUploader('materials', MATERIAL_EXTENSIONS);
const uploadSubmissionFile = createUploader('submissions', SUBMISSION_EXTENSIONS);

module.exports = {
  uploadMaterialFile,
  uploadSubmissionFile,
};
