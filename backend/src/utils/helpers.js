const crypto = require('crypto');
const mongoose = require('mongoose');

const slugify = (str = '') =>
  String(str)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

const escapeRegex = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isObjectId = (v) => typeof v === 'string' && mongoose.Types.ObjectId.isValid(v) && /^[a-f0-9]{24}$/i.test(v);

const sha256 = (v) => crypto.createHash('sha256').update(String(v)).digest('hex');

const randomToken = (bytes = 48) => crypto.randomBytes(bytes).toString('base64url');

/** Parse pagination params safely */
const paginate = (query, { defaultLimit = 12, maxLimit = 100 } = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
};

const pageMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  pages: Math.max(1, Math.ceil(total / limit)),
  hasNext: page * limit < total,
  hasPrev: page > 1,
});

/** Read a query param as a plain string (never an object/array) */
const qs = (v) => (typeof v === 'string' ? v.trim() : Array.isArray(v) ? String(v[0] || '').trim() : '');

const readingTime = (html = '') => {
  const words = String(html).replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

const uniqueSlug = async (Model, base, excludeId) => {
  const root = slugify(base) || 'item';
  let slug = root;
  let i = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${root}-${i++}`;
  }
  return slug;
};

module.exports = { slugify, escapeRegex, isObjectId, sha256, randomToken, paginate, pageMeta, qs, readingTime, uniqueSlug };
