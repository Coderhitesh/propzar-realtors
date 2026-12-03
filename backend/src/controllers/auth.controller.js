const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { permissionsFor } = require('../config/roles');
const { Admin, RefreshToken } = require('../models');
const ApiError = require('../utils/ApiError');
const { sha256, randomToken } = require('../utils/helpers');
const logActivity = require('../services/activity');

const COOKIE = 'pz_rt';
const cookiePath = '/api/v1/auth';

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: 'strict',
  path: cookiePath,
  maxAge: env.jwt.refreshDays * 24 * 60 * 60 * 1000,
});

const publicAdmin = (a) => ({
  _id: a._id,
  name: a.name,
  email: a.email,
  role: a.role,
  phone: a.phone,
  avatar: a.avatar,
  lastLoginAt: a.lastLoginAt,
  permissions: permissionsFor(a.role),
});

const signAccess = (admin) =>
  jwt.sign({ sub: String(admin._id), role: admin.role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpires,
    algorithm: 'HS256',
    issuer: 'propzar-api',
    audience: 'propzar-admin',
  });

async function issueRefresh(admin, req, family = crypto.randomUUID()) {
  const token = randomToken(48);
  await RefreshToken.create({
    admin: admin._id,
    tokenHash: sha256(token),
    family,
    expiresAt: new Date(Date.now() + env.jwt.refreshDays * 86400000),
    ip: req.ip,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
  });
  return token;
}

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password +failedLogins +lockUntil');
  if (!admin || !admin.active) throw ApiError.unauthorized('Invalid email or password');
  if (admin.isLocked()) throw new ApiError(423, `Account temporarily locked. Try again after ${LOCK_MINUTES} minutes.`);

  const ok = await admin.comparePassword(password);
  if (!ok) {
    admin.failedLogins = (admin.failedLogins || 0) + 1;
    if (admin.failedLogins >= MAX_FAILED) {
      admin.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60000);
      admin.failedLogins = 0;
    }
    await admin.save({ validateBeforeSave: false });
    throw ApiError.unauthorized('Invalid email or password');
  }

  admin.failedLogins = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  const refresh = await issueRefresh(admin, req);
  res.cookie(COOKIE, refresh, cookieOptions());
  logActivity(admin, 'logged in', 'Auth', { name: admin.email });
  res.json({ success: true, data: { accessToken: signAccess(admin), admin: publicAdmin(admin) } });
};

/** Refresh token rotation with reuse detection */
exports.refresh = async (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (!token) throw ApiError.unauthorized('No session');

  const stored = await RefreshToken.findOne({ tokenHash: sha256(token) });
  if (!stored) {
    res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
    throw ApiError.unauthorized('Session not found');
  }

  if (stored.revokedAt) {
    // A rotated token was presented again → possible theft. Kill the whole family.
    await RefreshToken.updateMany({ family: stored.family, revokedAt: null }, { revokedAt: new Date() });
    res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
    throw ApiError.unauthorized('Session revoked, please log in again');
  }
  if (stored.expiresAt < new Date()) throw ApiError.unauthorized('Session expired');

  const admin = await Admin.findById(stored.admin);
  if (!admin || !admin.active) throw ApiError.unauthorized('Account disabled');

  const next = await issueRefresh(admin, req, stored.family);
  stored.revokedAt = new Date();
  stored.replacedByHash = sha256(next);
  await stored.save();

  res.cookie(COOKIE, next, cookieOptions());
  res.json({ success: true, data: { accessToken: signAccess(admin), admin: publicAdmin(admin) } });
};

exports.logout = async (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (token) {
    const stored = await RefreshToken.findOne({ tokenHash: sha256(token) });
    if (stored) await RefreshToken.updateMany({ family: stored.family, revokedAt: null }, { revokedAt: new Date() });
  }
  res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ success: true, message: 'Logged out' });
};

exports.me = async (req, res) => {
  const admin = await Admin.findById(req.admin._id).lean();
  res.json({ success: true, data: publicAdmin(admin) });
};

exports.updateProfile = async (req, res) => {
  const admin = await Admin.findByIdAndUpdate(req.admin._id, req.body, { new: true, runValidators: true }).lean();
  res.json({ success: true, data: publicAdmin(admin), message: 'Profile updated' });
};

exports.changePassword = async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('+password');
  const ok = await admin.comparePassword(req.body.currentPassword);
  if (!ok) throw ApiError.badRequest('Current password is incorrect', { currentPassword: 'Incorrect password' });
  admin.password = req.body.newPassword;
  await admin.save();
  // Sign out all other sessions
  await RefreshToken.updateMany({ admin: admin._id, revokedAt: null }, { revokedAt: new Date() });
  const refresh = await issueRefresh(admin, req);
  res.cookie(COOKIE, refresh, cookieOptions());
  logActivity(admin, 'changed password', 'Auth', { name: admin.email });
  res.json({ success: true, message: 'Password updated', data: { accessToken: signAccess(admin), admin: publicAdmin(admin) } });
};
