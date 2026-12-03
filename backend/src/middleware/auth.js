const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { can } = require('../config/roles');
const { Admin } = require('../models');
const ApiError = require('../utils/ApiError');

/** Verifies the Bearer access token and loads the admin */
const requireAuth = async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(ApiError.unauthorized());

  let payload;
  try {
    payload = jwt.verify(token, env.jwt.accessSecret, { algorithms: ['HS256'], issuer: 'propzar-api', audience: 'propzar-admin' });
  } catch (err) {
    return next(ApiError.unauthorized(err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token'));
  }

  const admin = await Admin.findById(payload.sub).lean();
  if (!admin || !admin.active) return next(ApiError.unauthorized('Account disabled or not found'));
  if (admin.passwordChangedAt && payload.iat * 1000 < admin.passwordChangedAt.getTime() - 1000) {
    return next(ApiError.unauthorized('Session expired, please log in again'));
  }

  req.admin = { _id: admin._id, id: String(admin._id), name: admin.name, email: admin.email, role: admin.role };
  return next();
};

/** Permission gate – see config/roles.js */
const requirePermission = (permission) => (req, _res, next) => {
  if (!req.admin) return next(ApiError.unauthorized());
  if (!can(req.admin.role, permission)) return next(ApiError.forbidden());
  return next();
};

module.exports = { requireAuth, requirePermission };
