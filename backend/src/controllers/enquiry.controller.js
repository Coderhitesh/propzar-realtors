const { Enquiry, Property } = require('../models');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { paginate, pageMeta, escapeRegex, isObjectId, qs } = require('../utils/helpers');
const { cleanText } = require('../utils/sanitize');
const { sendEnquiryNotification } = require('../services/mailer');
const logActivity = require('../services/activity');

const MIN_FILL_MS = 2500; // humans need a moment to fill a form

/* ------------------------------ public submit ------------------------------ */
exports.submit = async (req, res) => {
  const b = req.body;

  // Spam heuristics – respond with success so bots learn nothing
  const tooFast = b.startedAt && Date.now() - Number(b.startedAt) < MIN_FILL_MS;
  const linkCount = ((b.message || '').match(/https?:\/\//gi) || []).length;
  if (b.website || tooFast || linkCount > 2) {
    logger.warn({ ip: req.ip, tooFast, linkCount }, 'Enquiry flagged as spam');
    return res.status(201).json({ success: true, message: 'Thank you! Our property consultant will contact you shortly.' });
  }

  let propertyTitle;
  let property;
  if (b.property && isObjectId(b.property)) {
    const p = await Property.findById(b.property).select('title projectName').lean();
    if (p) {
      property = p._id;
      propertyTitle = p.projectName && !p.title.includes(p.projectName) ? `${p.title} – ${p.projectName}` : p.title;
    }
  }

  // Basic duplicate guard: same phone + property within 10 minutes
  const dupe = await Enquiry.findOne({
    phone: b.phone,
    property: property || null,
    createdAt: { $gt: new Date(Date.now() - 10 * 60000) },
  }).lean();
  if (dupe) {
    return res.status(201).json({ success: true, message: 'Thank you! We already have your enquiry and will be in touch shortly.' });
  }

  const enquiry = await Enquiry.create({
    name: cleanText(b.name),
    phone: b.phone,
    email: b.email || undefined,
    message: cleanText(b.message),
    budget: cleanText(b.budget),
    property,
    propertyTitle,
    source: cleanText(b.source) || 'website',
    pageUrl: cleanText(b.pageUrl),
    utm: b.utm || undefined,
    statusHistory: [{ status: 'new', by: 'website' }],
    ip: req.ip,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
  });

  // Email in background – never block or fail the visitor's request
  sendEnquiryNotification(enquiry).then((sent) => {
    if (sent) Enquiry.updateOne({ _id: enquiry._id }, { emailNotified: true }).catch(() => {});
  });

  return res.status(201).json({
    success: true,
    message: 'Thank you! Your enquiry has been received. Our property consultant will contact you shortly.',
    data: { id: enquiry._id },
  });
};

/* ---------------------------------- admin ---------------------------------- */
const buildFilter = (query) => {
  const where = {};
  const q = qs(query.q);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    where.$or = [{ name: rx }, { phone: rx }, { email: rx }, { propertyTitle: rx }, { message: rx }];
  }
  const status = qs(query.status);
  if (Enquiry.LEAD_STATUSES.includes(status)) where.status = status;
  const source = qs(query.source);
  if (source) where.source = source;
  const property = qs(query.property);
  if (isObjectId(property)) where.property = property;
  const from = qs(query.from);
  const to = qs(query.to);
  if (from || to) {
    where.createdAt = {};
    if (from && !Number.isNaN(Date.parse(from))) where.createdAt.$gte = new Date(from);
    if (to && !Number.isNaN(Date.parse(to))) where.createdAt.$lte = new Date(`${to}T23:59:59.999`);
  }
  return where;
};

exports.list = async (req, res) => {
  const { page, limit, skip } = paginate(req.query, { defaultLimit: 25, maxLimit: 200 });
  const where = buildFilter(req.query);
  const [items, total, counts] = await Promise.all([
    Enquiry.find(where).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('property', 'title slug').lean(),
    Enquiry.countDocuments(where),
    Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  res.json({
    success: true,
    data: items,
    meta: { ...pageMeta(total, page, limit), statusCounts: Object.fromEntries(counts.map((c) => [c._id, c.count])) },
  });
};

exports.get = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const doc = await Enquiry.findById(req.params.id).select('+ip +userAgent').populate('property', 'title slug').lean();
  if (!doc) throw ApiError.notFound('Enquiry not found');
  res.json({ success: true, data: doc });
};

exports.update = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const doc = await Enquiry.findById(req.params.id);
  if (!doc) throw ApiError.notFound('Enquiry not found');
  const { status, note, followUpAt } = req.body;
  if (status && status !== doc.status) {
    doc.status = status;
    doc.statusHistory.push({ status, by: req.admin.name });
  }
  if (followUpAt !== undefined) doc.followUpAt = followUpAt || undefined;
  if (note) doc.notes.push({ text: cleanText(note), by: req.admin._id, byName: req.admin.name });
  await doc.save();
  logActivity(req.admin, status ? `marked ${status}` : 'updated', 'Enquiry', doc);
  await doc.populate('property', 'title slug');
  res.json({ success: true, data: doc, message: 'Enquiry updated' });
};

exports.remove = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const doc = await Enquiry.findByIdAndDelete(req.params.id);
  if (!doc) throw ApiError.notFound('Enquiry not found');
  logActivity(req.admin, 'deleted', 'Enquiry', doc);
  res.json({ success: true, message: 'Enquiry deleted' });
};

const csvCell = (v) => {
  let s = v === undefined || v === null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // CSV formula-injection guard
  return `"${s.replace(/"/g, '""')}"`;
};

exports.exportCsv = async (req, res) => {
  const items = await Enquiry.find(buildFilter(req.query)).sort({ createdAt: -1 }).limit(10000).lean();
  const header = ['Date', 'Name', 'Phone', 'Email', 'Property', 'Budget', 'Message', 'Status', 'Source', 'Page'];
  const lines = items.map((e) =>
    [
      new Date(e.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      e.name,
      e.phone,
      e.email,
      e.propertyTitle,
      e.budget,
      e.message,
      e.status,
      e.source,
      e.pageUrl,
    ]
      .map(csvCell)
      .join(',')
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="propzar-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(`﻿${header.join(',')}\n${lines.join('\n')}`);
};
