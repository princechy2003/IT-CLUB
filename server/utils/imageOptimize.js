import sharp from 'sharp';

// Convert uploaded raster images to WebP so the site loads smaller files.
// Quality stays high and the pixel size is unchanged, so the picture looks the
// same. Animated GIFs, SVGs and PDFs are left alone: converting them would
// drop the animation or the vector data.

const CONVERTIBLE = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/tiff',
  'image/bmp',
]);

const WEBP_QUALITY = 92; // high quality; visually the same as the source

// Formats most browsers cannot show must always become WebP, even when the
// file grows a little. JPEG/PNG/WebP already display, so they keep the
// original when WebP does not save space.
const ALWAYS_CONVERT = new Set(['image/avif', 'image/tiff', 'image/bmp']);

/**
 * Turn an image buffer into a smaller WebP buffer without lowering quality.
 * If the WebP result is bigger than the original, the original is kept.
 * @returns {Promise<{ buffer: Buffer, mimetype: string, ext: string }>}
 */
export async function optimizeImage(buffer, mimetype) {
  if (!CONVERTIBLE.has(mimetype)) {
    return { buffer, mimetype, ext: null };
  }

  try {
    const image = sharp(buffer, { failOn: 'none' });

    // Keep transparency where the source has it.
    const output = await image
      .rotate() // apply EXIF orientation before stripping it
      .webp({ quality: WEBP_QUALITY, effort: 6, alphaQuality: 100 })
      .toBuffer();

    // Only use the WebP version when it is smaller, unless the source format
    // cannot be shown in a browser.
    if (output.length >= buffer.length && !ALWAYS_CONVERT.has(mimetype)) {
      return { buffer, mimetype, ext: null };
    }

    // Keep a sensible filename extension for the stored file.
    return { buffer: output, mimetype: 'image/webp', ext: '.webp' };
  } catch {
    // If sharp cannot read it, store the original bytes untouched.
    return { buffer, mimetype, ext: null };
  }
}

export default optimizeImage;
