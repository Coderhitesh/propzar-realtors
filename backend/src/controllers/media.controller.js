const { Media } = require('../models');
const ApiError = require('../utils/ApiError');
const { paginate, pageMeta, escapeRegex, isObjectId, qs } = require('../utils/helpers');
const { cleanText } = require('../utils/sanitize');
const { processImage, removeFile } = require('../services/imageProcessor');

exports.upload = async (req, res) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) throw ApiError.badRequest('No image uploaded');
  const folder = cleanText(req.body.folder || 'general').slice(0, 40) || 'general';
  const alt = cleanText(req.body.alt || '').slice(0, 200);

  const created = [];
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const info = await processImage(file);
    // eslint-disable-next-line no-await-in-loop
    const doc = await Media.create({
      ...info,
      alt: alt || info.originalName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      folder,
      uploadedBy: req.admin._id,
    });
    created.push(doc);
  }
  res.status(201).json({ success: true, data: created, message: `${created.length} image(s) uploaded` });
};

exports.list = async (req, res) => {
  const { page, limit, skip } = paginate(req.query, { defaultLimit: 40, maxLimit: 120 });
  const where = {};
  const q = qs(req.query.q);
  if (q) where.$or = [{ originalName: new RegExp(escapeRegex(q), 'i') }, { alt: new RegExp(escapeRegex(q), 'i') }];
  const folder = qs(req.query.folder);
  if (folder) where.folder = folder;
  const [items, total] = await Promise.all([
    Media.find(where).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Media.countDocuments(where),
  ]);
  res.json({ success: true, data: items, meta: pageMeta(total, page, limit) });
};

exports.update = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const doc = await Media.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!doc) throw ApiError.notFound('Media not found');
  res.json({ success: true, data: doc });
};

exports.remove = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const doc = await Media.findByIdAndDelete(req.params.id);
  if (!doc) throw ApiError.notFound('Media not found');
  await removeFile(doc.url);
  res.json({ success: true, message: 'Image deleted' });
};
