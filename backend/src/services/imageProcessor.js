const sharp = require('sharp');
const ApiError = require('../utils/ApiError');
const { slugify, randomToken } = require('../utils/helpers');
const storage = require('./storage');

sharp.cache(false);

/**
 * Decode, validate, resize and convert an uploaded image to WebP, then store it
 * (local disk or Cloudflare R2 depending on STORAGE_DRIVER).
 * Decoding with sharp guarantees the bytes are a real image; re-encoding strips EXIF/GPS data.
 */
async function processImage(file, { maxWidth = 2400, quality = 80 } = {}) {
  let meta;
  try {
    meta = await sharp(file.buffer, { failOn: 'error' }).metadata();
  } catch {
    throw ApiError.badRequest(`"${file.originalname}" is not a valid image`);
  }
  if (!meta.width || !meta.height) throw ApiError.badRequest('Unreadable image dimensions');
  if (meta.width * meta.height > 60_000_000) throw ApiError.badRequest('Image resolution too large');

  const { data, info } = await sharp(file.buffer)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  const now = new Date();
  const base = slugify(file.originalname.replace(/\.[^.]+$/, '')).slice(0, 60) || 'image';
  const filename = `${base}-${randomToken(6).toLowerCase().replace(/[^a-z0-9]/g, '')}.webp`;
  const key = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${filename}`;

  const url = await storage.put(key, data, 'image/webp');

  return {
    url,
    filename,
    originalName: file.originalname,
    mime: 'image/webp',
    size: info.size,
    width: info.width,
    height: info.height,
  };
}

const removeFile = (url) => storage.remove(url);

module.exports = { processImage, removeFile };
