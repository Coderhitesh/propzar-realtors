const { Property, PropertyCategory, Location } = require('../models');
const crudFactory = require('./crudFactory');
const ApiError = require('../utils/ApiError');
const { paginate, pageMeta, escapeRegex, isObjectId, qs, uniqueSlug, slugify } = require('../utils/helpers');
const { cleanRichText, cleanMapEmbed } = require('../utils/sanitize');

const POPULATE = [
  { path: 'category', select: 'name slug segment' },
  { path: 'location', select: 'name slug city' },
];

const PUBLIC_FIELDS =
  'title slug projectName developer segment projectType category location locality shortDescription price configurations area images status isLuxury featured projectDetails.possession updatedAt createdAt';

/* ----------------------------- shared filter builder ----------------------------- */
async function resolveRef(Model, value) {
  if (!value) return null;
  if (isObjectId(value)) return value;
  const doc = await Model.findOne({ slug: value }).select('_id').lean();
  return doc ? doc._id : '000000000000000000000000'; // unknown slug → no results
}

/** developer=godrej-properties → exact developer name (names are free text, slugs are derived) */
async function resolveDeveloper(value) {
  if (!value) return null;
  const names = await Property.distinct('developer', { published: true });
  return names.find((n) => slugify(n) === value.toLowerCase()) || '__none__';
}

async function buildPublicFilter(query) {
  const where = { published: true };
  const q = qs(query.q);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    where.$or = [{ title: rx }, { projectName: rx }, { locality: rx }, { developer: rx }];
  }
  const segment = qs(query.segment);
  if (['residential', 'commercial'].includes(segment)) where.segment = segment;

  const [category, location] = await Promise.all([
    resolveRef(PropertyCategory, qs(query.type) || qs(query.category)),
    resolveRef(Location, qs(query.location)),
  ]);
  if (category) where.category = category;
  if (location) where.location = location;

  const projectType = qs(query.projectType);
  if (Property.PROJECT_TYPES.includes(projectType)) where.projectType = projectType;

  const developer = await resolveDeveloper(qs(query.developer));
  if (developer) where.developer = developer;

  // city=New Delhi,Faridabad → every location in those cities
  const city = qs(query.city);
  if (city) {
    const cities = city.split(',').map((c) => c.trim()).filter(Boolean).slice(0, 10);
    const locs = await Location.find({ city: { $in: cities.map((c) => new RegExp(`^${escapeRegex(c)}$`, 'i')) } }).select('_id').lean();
    where.location = where.location ? where.location : { $in: locs.map((l) => l._id) };
  }

  const status = qs(query.status);
  if (Property.STATUSES.includes(status)) where.status = status;
  if (qs(query.luxury) === '1' || qs(query.luxury) === 'true') where.isLuxury = true;
  if (qs(query.featured) === '1' || qs(query.featured) === 'true') where.featured = true;

  // Budget in INR. Only priced listings can match a budget filter.
  const minBudget = Number(qs(query.minPrice)) || 0;
  const maxBudget = Number(qs(query.maxPrice)) || 0;
  if (minBudget || maxBudget) {
    where['price.min'] = { $exists: true, $ne: null };
    if (maxBudget) where['price.min'].$lte = maxBudget;
    if (minBudget) where.$and = [{ $or: [{ 'price.max': { $gte: minBudget } }, { 'price.max': null, 'price.min': { $gte: minBudget } }] }];
  }
  return where;
}

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  'price-asc': { 'price.min': 1 },
  'price-desc': { 'price.min': -1 },
  featured: { featured: -1, sortOrder: -1, createdAt: -1 },
};

/* ----------------------------------- public ----------------------------------- */
exports.publicList = async (req, res) => {
  const { page, limit, skip } = paginate(req.query, { defaultLimit: 12, maxLimit: 48 });
  const where = await buildPublicFilter(req.query);
  const sort = SORTS[qs(req.query.sort)] || SORTS.featured;
  const [items, total] = await Promise.all([
    Property.find(where).select(PUBLIC_FIELDS).populate(POPULATE).sort(sort).skip(skip).limit(limit).lean(),
    Property.countDocuments(where),
  ]);
  res.json({ success: true, data: items, meta: pageMeta(total, page, limit) });
};

exports.publicGet = async (req, res) => {
  const doc = await Property.findOneAndUpdate(
    { slug: String(req.params.slug).toLowerCase(), published: true },
    { $inc: { views: 1 } },
    { new: true }
  )
    .select('-createdBy -updatedBy -views')
    .populate(POPULATE)
    .lean();
  if (!doc) throw ApiError.notFound('Property not found');
  res.json({ success: true, data: doc });
};

exports.similar = async (req, res) => {
  const base = await Property.findOne({ slug: String(req.params.slug).toLowerCase(), published: true }).select('segment category location').lean();
  if (!base) return res.json({ success: true, data: [] });
  const items = await Property.find({
    _id: { $ne: base._id },
    published: true,
    $or: [{ category: base.category }, { location: base.location }, { segment: base.segment }],
  })
    .select(PUBLIC_FIELDS)
    .populate(POPULATE)
    .sort({ featured: -1, createdAt: -1 })
    .limit(Math.min(8, Number(req.query.limit) || 3))
    .lean();
  return res.json({ success: true, data: items });
};

/** Facets for the search UI (only values that exist in published inventory) */
exports.facets = async (_req, res) => {
  const [categories, locations, priceRange] = await Promise.all([
    Property.aggregate([{ $match: { published: true, category: { $ne: null } } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    Property.aggregate([{ $match: { published: true, location: { $ne: null } } }, { $group: { _id: '$location', count: { $sum: 1 } } }]),
    Property.aggregate([
      { $match: { published: true, 'price.min': { $gt: 0 } } },
      { $group: { _id: null, min: { $min: '$price.min' }, max: { $max: { $ifNull: ['$price.max', '$price.min'] } } } },
    ]),
  ]);
  res.json({
    success: true,
    data: {
      categories: Object.fromEntries(categories.map((c) => [String(c._id), c.count])),
      locations: Object.fromEntries(locations.map((l) => [String(l._id), l.count])),
      price: priceRange[0] ? { min: priceRange[0].min, max: priceRange[0].max } : null,
    },
  });
};

/* ----------------------------------- admin ----------------------------------- */
const prepare = async (body, req, existing) => {
  const b = body;
  if (b.description !== undefined) b.description = cleanRichText(b.description);
  if (b.locationInfo !== undefined) b.locationInfo = cleanRichText(b.locationInfo);
  if (b.mapEmbedUrl !== undefined) b.mapEmbedUrl = cleanMapEmbed(b.mapEmbedUrl);
  if (!b.slug) {
    const loc = b.location ? await Location.findById(b.location).select('name').lean() : null;
    b.slug = await uniqueSlug(Property, [b.title, loc?.name].filter(Boolean).join(' '), existing?._id);
  } else {
    b.slug = await uniqueSlug(Property, b.slug, existing?._id);
  }
  if (b.price && b.price.min && b.price.max && b.price.max < b.price.min) {
    throw ApiError.badRequest('Maximum price must be greater than minimum price', { 'price.max': 'Must be ≥ minimum' });
  }
  if (b.amenities) b.amenities = [...new Set(b.amenities.filter(Boolean))];
  if (b.configurations) b.configurations = [...new Set(b.configurations.filter(Boolean))];
  if (existing) b.updatedBy = req.admin._id;
  else b.createdBy = req.admin._id;
  return b;
};

const crud = crudFactory({
  Model: Property,
  entity: 'Property',
  tags: ['properties'],
  searchFields: ['title', 'projectName', 'locality', 'developer', 'slug'],
  populate: POPULATE,
  defaultSort: { updatedAt: -1 },
  select: '-description -locationInfo',
  filters: {
    segment: (v) => ({ segment: v }),
    status: (v) => ({ status: v }),
    category: (v) => (isObjectId(v) ? { category: v } : {}),
    location: (v) => (isObjectId(v) ? { location: v } : {}),
    published: (v) => ({ published: v === 'true' }),
    featured: (v) => ({ featured: v === 'true' }),
  },
  prepare,
});

exports.adminList = crud.list;
exports.adminGet = crud.get;
exports.create = crud.create;
exports.update = crud.update;
exports.remove = crud.remove;
exports.toggle = crud.toggle(['published', 'featured', 'isLuxury']);

exports.duplicate = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const src = await Property.findById(req.params.id).lean();
  if (!src) throw ApiError.notFound('Property not found');
  delete src._id;
  delete src.createdAt;
  delete src.updatedAt;
  src.title = `${src.title} (Copy)`;
  src.slug = await uniqueSlug(Property, `${src.slug}-copy`);
  src.published = false;
  src.featured = false;
  src.views = 0;
  src.createdBy = req.admin._id;
  const doc = await Property.create(src);
  res.status(201).json({ success: true, data: doc, message: 'Property duplicated as draft' });
};

/**
 * Aggregate counts for navigation blocks: project type × location ("Best neighbourhoods"),
 * developer directory and totals. Only published inventory is counted.
 */
exports.explore = async (_req, res) => {
  const [byTypeLoc, byType, developers, total] = await Promise.all([
    Property.aggregate([
      { $match: { published: true, projectType: { $ne: '' }, location: { $ne: null } } },
      { $group: { _id: { t: '$projectType', l: '$location' }, count: { $sum: 1 } } },
    ]),
    Property.aggregate([{ $match: { published: true } }, { $group: { _id: '$projectType', count: { $sum: 1 } } }]),
    Property.aggregate([
      { $match: { published: true, developer: { $nin: [null, ''] } } },
      { $group: { _id: '$developer', count: { $sum: 1 }, types: { $addToSet: '$projectType' } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Property.countDocuments({ published: true }),
  ]);
  const locs = await Location.find({ _id: { $in: byTypeLoc.map((r) => r._id.l) } })
    .select('name slug city image sortOrder')
    .lean();
  const locMap = Object.fromEntries(locs.map((l) => [String(l._id), l]));
  const matrix = {};
  for (const r of byTypeLoc) {
    const l = locMap[String(r._id.l)];
    if (!l) continue;
    (matrix[r._id.t] ||= []).push({ name: l.name, slug: l.slug, city: l.city, image: l.image, count: r.count, sortOrder: l.sortOrder });
  }
  for (const k of Object.keys(matrix)) matrix[k].sort((a, b) => b.count - a.count || a.sortOrder - b.sortOrder);
  res.json({
    success: true,
    data: {
      total,
      types: Object.fromEntries(byType.map((t) => [t._id || 'other', t.count])),
      matrix,
      developers: developers.map((d) => ({ name: d._id, slug: slugify(d._id), count: d.count, types: d.types.filter(Boolean) })),
    },
  });
};

exports.buildPublicFilter = buildPublicFilter;
