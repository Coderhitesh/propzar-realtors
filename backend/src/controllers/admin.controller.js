const { Admin, RefreshToken, Property, Enquiry, Blog, Testimonial, Activity, Location } = require('../models');
const { PERMISSIONS, ROLES } = require('../config/roles');
const ApiError = require('../utils/ApiError');
const { isObjectId } = require('../utils/helpers');
const logActivity = require('../services/activity');

/* ============================== DASHBOARD ============================== */
exports.dashboard = async (_req, res) => {
  const since = new Date(Date.now() - 30 * 86400000);
  const [
    totalProperties,
    activeProperties,
    featuredProperties,
    totalEnquiries,
    newEnquiries,
    totalBlogs,
    publishedBlogs,
    testimonials,
    locations,
    recentEnquiries,
    recentActivity,
    enquiryTrend,
    statusCounts,
    topProperties,
  ] = await Promise.all([
    Property.countDocuments(),
    Property.countDocuments({ published: true }),
    Property.countDocuments({ featured: true, published: true }),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'new' }),
    Blog.countDocuments(),
    Blog.countDocuments({ status: 'published' }),
    Testimonial.countDocuments({ published: true }),
    Location.countDocuments({ published: true }),
    Enquiry.find().sort({ createdAt: -1 }).limit(8).select('name phone propertyTitle status createdAt source').lean(),
    Activity.find().sort({ createdAt: -1 }).limit(12).lean(),
    Enquiry.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Property.find({ published: true }).sort({ views: -1 }).limit(5).select('title slug views').lean(),
  ]);

  res.json({
    success: true,
    data: {
      stats: { totalProperties, activeProperties, featuredProperties, totalEnquiries, newEnquiries, totalBlogs, publishedBlogs, testimonials, locations },
      recentEnquiries,
      recentActivity,
      enquiryTrend,
      statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
      topProperties,
    },
  });
};

exports.activity = async (req, res) => {
  const limit = Math.min(200, Number(req.query.limit) || 50);
  const items = await Activity.find().sort({ createdAt: -1 }).limit(limit).lean();
  res.json({ success: true, data: items });
};

/* ============================ ADMIN USERS ============================ */
exports.roles = (_req, res) => res.json({ success: true, data: { roles: ROLES, permissions: PERMISSIONS } });

exports.listUsers = async (_req, res) => {
  const users = await Admin.find().sort({ createdAt: 1 }).lean();
  res.json({ success: true, data: users });
};

exports.createUser = async (req, res) => {
  const exists = await Admin.exists({ email: req.body.email });
  if (exists) throw ApiError.conflict('An admin with this email already exists', { email: 'Already registered' });
  const user = await Admin.create(req.body);
  logActivity(req.admin, 'created', 'Admin user', user);
  const out = user.toObject();
  delete out.password;
  res.status(201).json({ success: true, data: out, message: 'Admin user created' });
};

const superadminCount = () => Admin.countDocuments({ role: 'superadmin', active: true });

exports.updateUser = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  const user = await Admin.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  const { password, ...rest } = req.body;

  const demoting = user.role === 'superadmin' && ((rest.role && rest.role !== 'superadmin') || rest.active === false);
  if (demoting && (await superadminCount()) <= 1) throw ApiError.badRequest('At least one active super admin is required');

  user.set(rest);
  if (password) user.password = password;
  await user.save();
  if (password || rest.active === false) await RefreshToken.updateMany({ admin: user._id, revokedAt: null }, { revokedAt: new Date() });
  logActivity(req.admin, 'updated', 'Admin user', user);
  const out = user.toObject();
  delete out.password;
  res.json({ success: true, data: out, message: 'Admin user updated' });
};

exports.deleteUser = async (req, res) => {
  if (!isObjectId(req.params.id)) throw ApiError.badRequest('Invalid id');
  if (req.params.id === req.admin.id) throw ApiError.badRequest('You cannot delete your own account');
  const user = await Admin.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (user.role === 'superadmin' && (await superadminCount()) <= 1) throw ApiError.badRequest('Cannot delete the last super admin');
  await user.deleteOne();
  await RefreshToken.deleteMany({ admin: user._id });
  logActivity(req.admin, 'deleted', 'Admin user', user);
  res.json({ success: true, message: 'Admin user deleted' });
};
