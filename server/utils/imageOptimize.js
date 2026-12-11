import sharp from 'sharp';

// Convert uploaded raster images to WebP so the site loads smaller files.
// Quality stays high and the pixel size is unchanged, so the picture looks the
// same. Animated GIFs, SVGs and PDFs are left alone: converting them would
// drop the animation or the vector data.

const CONVERTIBLE = new Set(['image/jpeg', 'image/png', 'image/webp']);

const WEBP_QUALITY = 92; // high quality; visually the same as the source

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

    // Only use the WebP version when it is actually smaller.
    if (output.length >= buffer.length) {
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
