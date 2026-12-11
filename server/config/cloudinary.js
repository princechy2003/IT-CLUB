import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { optimizeImage } from '../utils/imageOptimize.js';

const isConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
} else {
  console.warn('[uploads] Cloudinary not configured — saving uploads to server/uploads/ instead');
}

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/tiff': '.tiff',
  'image/bmp': '.bmp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'application/pdf': '.pdf',
};

const extensionFor = (mimetype, originalname) =>
  EXTENSIONS[mimetype] || path.extname(originalname || '') || '.bin';

/**
 * Persist an in-memory multer buffer.
 * Uses Cloudinary when credentials exist, otherwise writes to server/uploads
 * and returns a URL served by the API — so local/XAMPP development works with
 * no third-party account.
 */
export const uploadBuffer = async (buffer, folder = 'kitc/misc', meta = {}) => {
  const safeFolder = String(folder).replace(/^kitc\/?/, '').replace(/[^a-z0-9/_-]/gi, '') || 'misc';

  // Convert raster images to a smaller WebP copy at the same quality.
  const optimized = await optimizeImage(buffer, meta.mimetype);
  const savedBuffer = optimized.buffer;
  const savedMimetype = optimized.mimetype;

  if (!isConfigured) {
    const dir = path.join(UPLOAD_ROOT, safeFolder);
    await fs.mkdir(dir, { recursive: true });
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extensionFor(
      savedMimetype,
      meta.originalname
    )}`;
    await fs.writeFile(path.join(dir, filename), savedBuffer);

    const base = (process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, '');
    return { url: `${base}/uploads/${safeFolder}/${filename}`, publicId: `local_${filename}` };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `kitc/${safeFolder}`, resource_type: 'auto' },
      (error, result) => {
        if (error || !result) return reject(error || new Error('Cloudinary upload failed'));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(savedBuffer);
  });
};

export const destroyAsset = async (publicId) => {
  if (!isConfigured || !publicId || publicId.startsWith('local_')) return;
  await cloudinary.uploader.destroy(publicId).catch(() => null);
};

export const uploadsConfigured = isConfigured;

export default cloudinary;
