const path = require('path');

const bool = (v, d = false) => (v === undefined || v === '' ? d : ['1', 'true', 'yes'].includes(String(v).toLowerCase()));
const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5000,
  trustProxy: process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY : 0,
  corsOrigins: list(process.env.CORS_ORIGINS || 'http://localhost:3000'),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/propzar',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || '',
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshDays: Number(process.env.REFRESH_TOKEN_DAYS) || 14,
  },
  cookieSecure: bool(process.env.COOKIE_SECURE, isProd),
  publicApiUrl: (process.env.PUBLIC_API_URL || 'https://api.propzaarrealtors.com').replace(/\/$/, ''),
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, ''),
  revalidateSecret: process.env.REVALIDATE_SECRET || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: bool(process.env.SMTP_SECURE),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'Propzar Realtors <no-reply@propzarrealtors.com>',
    notifyTo: process.env.ENQUIRY_NOTIFY_TO || 'info@propzarrealtors.com',
  },
  storage: {
    driver: (process.env.STORAGE_DRIVER || 'local').toLowerCase(),
    r2: {
      accountId: process.env.R2_ACCOUNT_ID || '',
      accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
      bucket: process.env.R2_BUCKET || '',
      publicUrl: (process.env.R2_PUBLIC_URL || '').replace(/\/$/, ''),
    },
  },
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  maxUploadBytes: (Number(process.env.MAX_UPLOAD_MB) || 8) * 1024 * 1024,
};

if (!env.jwt.accessSecret || env.jwt.accessSecret.length < 32) {
  if (isProd) {
    throw new Error('JWT_ACCESS_SECRET must be set (min 32 chars) in production');
  }
  env.jwt.accessSecret = env.jwt.accessSecret || 'dev-only-insecure-access-secret-please-change-me';
}

if (env.storage.driver === 'r2') {
  const r = env.storage.r2;
  const missing = ['accountId', 'accessKeyId', 'secretAccessKey', 'bucket', 'publicUrl'].filter((k) => !r[k]);
  if (missing.length) throw new Error(`STORAGE_DRIVER=r2 but missing: ${missing.map((k) => `R2_${k.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}`).join(', ')}`);
}

module.exports = env;
