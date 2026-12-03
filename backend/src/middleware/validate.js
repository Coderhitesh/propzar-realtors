const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/** Validate req.body with a zod schema; replaces body with the parsed (stripped) output */
const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body || {});
  if (!result.success) {
    const errors = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'body';
      if (!errors[key]) errors[key] = issue.message;
    }
    logger.warn({ method: req.method, url: req.originalUrl, errors }, 'Validation failed');
    return next(ApiError.badRequest('Please check the highlighted fields', errors));
  }
  req.body = result.data;
  return next();
};

module.exports = validate;
