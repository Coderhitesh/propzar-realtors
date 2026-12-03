const rateLimit = require('express-rate-limit');

/** Strip Mongo operator keys ($gt, $where…) and dotted keys from request bodies & params */
const scrub = (value, depth = 0) => {
  if (depth > 12) return undefined;
  if (Array.isArray(value)) return value.map((v) => scrub(v, depth + 1));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = scrub(v, depth + 1);
    }
    return out;
  }
  return value;
};

const sanitizeInput = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') req.body = scrub(req.body);
  if (req.params) {
    for (const k of Object.keys(req.params)) {
      if (typeof req.params[k] !== 'string') delete req.params[k];
    }
  }
  next();
};

const json429 = (message) => (req, res) => res.status(429).json({ success: false, message });

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: json429('Too many requests, please slow down.'),
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: json429('Too many login attempts. Try again in 15 minutes.'),
});

const enquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: json429('You have sent several enquiries in a short time. Please call us directly or try again later.'),
});

module.exports = { sanitizeInput, globalLimiter, loginLimiter, enquiryLimiter, scrub };
