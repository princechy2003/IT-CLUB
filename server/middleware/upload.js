import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/tiff',
  'image/bmp',
  'image/svg+xml',
  'application/pdf',
];

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED.includes(file.mimetype)) return cb(null, true);
  cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}. Allowed: images and PDF.`));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
});

export const single = (field) => upload.single(field);
export const array = (field, maxCount = 3) => upload.array(field, maxCount);

export default upload;
