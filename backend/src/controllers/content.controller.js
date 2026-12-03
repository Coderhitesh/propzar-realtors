/**
 * Blogs, taxonomy, testimonials, landing pages, redirects – public + admin handlers
 */
const { Blog, BlogCategory, PropertyCategory, Location, Testimonial, LandingPage, Redirect, Property } = require('../models');
const crudFactory = require('./crudFactory');
const ApiError = require('../utils/ApiError');
const { paginate, pageMeta, escapeRegex, isObjectId, qs, uniqueSlug, readingTime } = require('../utils/helpers');
const { cleanRichText } = require('../utils/sanitize');

const slugPrep = (Model, source = 'name') => async (b, _req, existing) => {
  // eslint-disable-next-line no-param-reassign
  b.slug = await uniqueSlug(Model, b.slug || b[source], existing?._id);
  return b;
};

const blockIfUsed = (field, label) => async (id) => {
  const n = await Property.countDocuments({ [field]: id });
  if (n) throw ApiError.conflict(`This ${label} is used by ${n} propert${n === 1 ? 'y' : 'ies'}. Reassign them first.`);
};

/* =============================== BLOGS =============================== */
const BLOG_LIST_FIELDS = 'title slug excerpt featuredImage category tags authorName publishedAt readingTime featured updatedAt';

exports.blogPublicList = async (req, res) => {
  const { page, limit, skip } = paginate(req.query, { defaultLimit: 9, maxLimit: 30 });
  const where = { status: 'published', publishedAt: { $lte: new Date() } };
  const q = qs(req.query.q);
  if (q) where.title = new RegExp(escapeRegex(q), 'i');
  const cat = qs(req.query.category);
  if (cat) {
    const c = isObjectId(cat) ? { _id: cat } : await BlogCategory.findOne({ slug: cat }).select('_id').lean();
    where.category = c ? c._id : '000000000000000000000000';
  }
  const tag = qs(req.query.tag);
  if (tag) where.tags = tag.toLowerCase();
  if (qs(req.query.exclude) && isObjectId(qs(req.query.exclude))) where._id = { $ne: qs(req.query.exclude) };

  const [items, total] = await Promise.all([
    Blog.find(where).select(BLOG_LIST_FIELDS).populate('category', 'name slug').sort({ featured: -1, publishedAt: -1 }).skip(skip).limit(limit).lean(),
    Blog.countDocuments(where),
  ]);
  res.json({ success: true, data: items, meta: pageMeta(total, page, limit) });
};

exports.blogPublicGet = async (req, res) => {
  const doc = await Blog.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase(), status: 'published', publishedAt: { $lte: new Date() } },
    { $inc: { views: 1 } },
    { new: true }
  )
    .select('-createdBy -views')
    .populate('category', 'name slug')
    .lean();
  if (!doc) throw ApiError.notFound('Article not found');
  const related = await Blog.find({
    _id: { $ne: doc._id },
    status: 'published',
    publishedAt: { $lte: new Date() },
    $or: [{ category: doc.category?._id }, { tags: { $in: doc.tags || [] } }],
  })
    .select(BLOG_LIST_FIELDS)
    .populate('category', 'name slug')
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();
  res.json({ success: true, data: { ...doc, related } });
};

const blogCrud = crudFactory({
  Model: Blog,
  entity: 'Blog post',
  tags: ['blogs'],
  searchFields: ['title', 'slug', 'tags'],
  populate: { path: 'category', select: 'name slug' },
  defaultSort: { updatedAt: -1 },
  select: '-content',
  filters: { status: (v) => ({ status: v }), category: (v) => (isObjectId(v) ? { category: v } : {}) },
  prepare: async (b, req, existing) => {
    if (b.content !== undefined) {
      b.content = cleanRichText(b.content);
      b.readingTime = readingTime(b.content);
    }
    b.slug = await uniqueSlug(Blog, b.slug || b.title, existing?._id);
    if (b.tags) b.tags = [...new Set(b.tags.map((t) => t.toLowerCase().trim()).filter(Boolean))];
    if (b.status === 'published' && !b.publishedAt && !existing?.publishedAt) b.publishedAt = new Date();
    if (!existing) b.createdBy = req.admin._id;
    return b;
  },
});
exports.blogAdmin = { ...blogCrud, toggle: blogCrud.toggle(['featured']) };

/* ======================== BLOG CATEGORIES ======================== */
exports.blogCategoryPublic = async (_req, res) => {
  const [cats, counts] = await Promise.all([
    BlogCategory.find().sort({ sortOrder: 1, name: 1 }).lean(),
    Blog.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, data: cats.map((c) => ({ ...c, count: map[String(c._id)] || 0 })) });
};

exports.blogCategoryAdmin = crudFactory({
  Model: BlogCategory,
  entity: 'Blog category',
  tags: ['blogs'],
  searchFields: ['name'],
  defaultSort: { sortOrder: 1, name: 1 },
  prepare: slugPrep(BlogCategory),
  beforeDelete: async (id) => {
    const n = await Blog.countDocuments({ category: id });
    if (n) throw ApiError.conflict(`${n} post(s) use this category. Reassign them first.`);
  },
});

/* ======================== PROPERTY CATEGORIES ======================== */
exports.categoryPublic = async (_req, res) => {
  const [cats, counts] = await Promise.all([
    PropertyCategory.find({ published: true }).sort({ sortOrder: 1, name: 1 }).lean(),
    Property.aggregate([{ $match: { published: true } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, data: cats.map((c) => ({ ...c, count: map[String(c._id)] || 0 })) });
};

exports.categoryAdmin = crudFactory({
  Model: PropertyCategory,
  entity: 'Property category',
  tags: ['categories', 'properties'],
  searchFields: ['name', 'slug'],
  defaultSort: { sortOrder: 1, name: 1 },
  prepare: slugPrep(PropertyCategory),
  beforeDelete: blockIfUsed('category', 'category'),
});

/* ============================== LOCATIONS ============================== */
exports.locationPublicList = async (_req, res) => {
  const [locs, counts] = await Promise.all([
    Location.find({ published: true }).select('-description -faqs').sort({ sortOrder: 1, name: 1 }).lean(),
    Property.aggregate([{ $match: { published: true } }, { $group: { _id: '$location', count: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, data: locs.map((l) => ({ ...l, count: map[String(l._id)] || 0 })) });
};

exports.locationPublicGet = async (req, res) => {
  const doc = await Location.findOne({ slug: String(req.params.slug).toLowerCase(), published: true }).lean();
  if (!doc) throw ApiError.notFound('Location not found');
  const count = await Property.countDocuments({ published: true, location: doc._id });
  res.json({ success: true, data: { ...doc, count } });
};

exports.locationAdmin = crudFactory({
  Model: Location,
  entity: 'Location',
  tags: ['locations', 'properties'],
  searchFields: ['name', 'slug', 'city'],
  defaultSort: { sortOrder: 1, name: 1 },
  prepare: async (b, req, existing) => {
    if (b.description !== undefined) b.description = cleanRichText(b.description);
    return slugPrep(Location)(b, req, existing);
  },
  beforeDelete: blockIfUsed('location', 'location'),
});

/* ============================ TESTIMONIALS ============================ */
exports.testimonialPublic = async (_req, res) => {
  const items = await Testimonial.find({ published: true }).sort({ sortOrder: 1, createdAt: -1 }).limit(30).lean();
  res.json({ success: true, data: items });
};

const testimonialCrud = crudFactory({
  Model: Testimonial,
  entity: 'Testimonial',
  tags: ['testimonials'],
  searchFields: ['name', 'content', 'propertyName'],
  defaultSort: { sortOrder: 1, createdAt: -1 },
});
exports.testimonialAdmin = { ...testimonialCrud, toggle: testimonialCrud.toggle(['published']) };

/* ============================ LANDING PAGES ============================ */
exports.landingPublicGet = async (req, res) => {
  const doc = await LandingPage.findOne({ slug: String(req.params.slug).toLowerCase(), published: true })
    .populate('filter.category', 'name slug')
    .populate('filter.location', 'name slug')
    .lean();
  if (!doc) throw ApiError.notFound('Page not found');
  res.json({ success: true, data: doc });
};

exports.landingPublicList = async (_req, res) => {
  const items = await LandingPage.find({ published: true }).select('slug heading eyebrow updatedAt').sort({ sortOrder: 1 }).lean();
  res.json({ success: true, data: items });
};

const RESERVED = ['admin', 'api', 'properties', 'blog', 'about', 'contact', 'services', 'locations', 'privacy-policy', 'terms-and-conditions', 'uploads', '_next'];
exports.landingAdmin = crudFactory({
  Model: LandingPage,
  entity: 'Landing page',
  tags: ['landing'],
  searchFields: ['slug', 'heading'],
  defaultSort: { sortOrder: 1, updatedAt: -1 },
  prepare: async (b, _req, existing) => {
    if (RESERVED.includes(b.slug)) throw ApiError.badRequest('This URL is reserved', { slug: 'Reserved path' });
    if (b.content !== undefined) b.content = cleanRichText(b.content);
    const clash = await LandingPage.exists({ slug: b.slug, ...(existing ? { _id: { $ne: existing._id } } : {}) });
    if (clash) throw ApiError.conflict('A page with this URL already exists', { slug: 'Already in use' });
    return b;
  },
});

/* ============================== REDIRECTS ============================== */
exports.redirectPublic = async (_req, res) => {
  const items = await Redirect.find({ active: true }).select('from to permanent -_id').lean();
  res.json({ success: true, data: items });
};

exports.redirectAdmin = crudFactory({
  Model: Redirect,
  entity: 'Redirect',
  tags: ['redirects'],
  searchFields: ['from', 'to'],
  prepare: async (b) => {
    if (b.from === b.to) throw ApiError.badRequest('Source and destination cannot be the same');
    return b;
  },
});
