const { Property, Blog, Location, LandingPage, BlogCategory, PropertyCategory } = require('../models');

/** Everything the sitemap needs in one round-trip */
exports.sitemapData = async (_req, res) => {
  const [properties, blogs, locations, landing, blogCategories] = await Promise.all([
    Property.find({ published: true, 'seo.noindex': { $ne: true } }).select('slug updatedAt images').lean(),
    Blog.find({ status: 'published', publishedAt: { $lte: new Date() }, 'seo.noindex': { $ne: true } }).select('slug updatedAt').lean(),
    Location.find({ published: true }).select('slug updatedAt').lean(),
    LandingPage.find({ published: true, 'seo.noindex': { $ne: true } }).select('slug updatedAt').lean(),
    BlogCategory.find().select('slug updatedAt').lean(),
  ]);
  res.json({ success: true, data: { properties, blogs, locations, landing, blogCategories } });
};

/** Homepage aggregate – fewer round trips for the most important page */
exports.home = async (_req, res) => {
  const fields = 'title slug projectName developer segment projectType category location locality shortDescription price configurations area images status isLuxury featured';
  const populate = [
    { path: 'category', select: 'name slug' },
    { path: 'location', select: 'name slug' },
  ];
  let featured = await Property.find({ published: true, featured: true }).select(fields).populate(populate).sort({ sortOrder: -1, updatedAt: -1 }).limit(6).lean();
  if (featured.length < 3) {
    const extra = await Property.find({ published: true, _id: { $nin: featured.map((f) => f._id) } })
      .select(fields)
      .populate(populate)
      .sort({ createdAt: -1 })
      .limit(6 - featured.length)
      .lean();
    featured = featured.concat(extra);
  }
  const latestBlogs = await Blog.find({ status: 'published', publishedAt: { $lte: new Date() } })
    .select('title slug excerpt featuredImage category publishedAt readingTime')
    .populate('category', 'name slug')
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();
  const [listings, locations, types] = await Promise.all([
    Property.countDocuments({ published: true }),
    Location.countDocuments({ published: true }),
    PropertyCategory.countDocuments({ published: true }),
  ]);
  res.json({ success: true, data: { featured, latestBlogs, stats: { listings, locations, types } } });
};
