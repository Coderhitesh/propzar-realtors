/**
 * Storage driver: local disk (default) or Cloudflare R2 (S3-compatible).
 *   put(key, buffer, contentType) → public URL
 *   remove(url)                    → deletes the object if it belongs to us
 */
const fs = require('fs/promises');
const path = require('path');
const env = require('../config/env');
const logger = require('../utils/logger');

let s3 = null;
let S3 = null;

function r2Client() {
  if (!s3) {
    // eslint-disable-next-line global-require
    S3 = require('@aws-sdk/client-s3');
    const { accountId, accessKeyId, secretAccessKey } = env.storage.r2;
    s3 = new S3.S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    });
  }
  return s3;
}

const isR2 = () => env.storage.driver === 'r2';

async function put(key, buffer, contentType = 'image/webp') {
  if (isR2()) {
    await r2Client().send(
      new S3.PutObjectCommand({
        Bucket: env.storage.r2.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    return `${env.storage.r2.publicUrl}/${key}`;
  }
  const full = path.join(env.uploadDir, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, buffer);
  return `/uploads/${key}`;
}

async function remove(url) {
  if (!url) return;
  try {
    if (env.storage.r2.publicUrl && url.startsWith(`${env.storage.r2.publicUrl}/`)) {
      const key = url.slice(env.storage.r2.publicUrl.length + 1);
      await r2Client().send(new S3.DeleteObjectCommand({ Bucket: env.storage.r2.bucket, Key: key }));
      return;
    }
    if (url.startsWith('/uploads/')) {
      const full = path.resolve(env.uploadDir, url.replace(/^\/uploads\//, ''));
      if (!full.startsWith(env.uploadDir)) return; // path traversal guard
      await fs.unlink(full);
    }
  } catch (err) {
    logger.warn({ err: err.message, url }, 'Failed to delete stored file');
  }
}

module.exports = { put, remove, isR2 };
