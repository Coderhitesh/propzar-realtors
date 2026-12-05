const { Router } = require('express');
const v = require('../validators');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { requireAuth, requirePermission: perm } = require('../middleware/auth');
const { loginLimiter, enquiryLimiter } = require('../middleware/security');

const auth = require('../controllers/auth.controller');
const property = require('../controllers/property.controller');
const enquiry = require('../controllers/enquiry.controller');
const content = require('../controllers/content.controller');
const settings = require('../controllers/settings.controller');
const media = require('../controllers/media.controller');
const admin = require('../controllers/admin.controller');
const pub = require('../controllers/public.controller');

const router = Router();

/* ------------------------------------------------------------------ */
/*                              PUBLIC                                */
/* ------------------------------------------------------------------ */
router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

router.get('/settings/public', settings.publicSettings);
router.get('/home', pub.home);
router.get('/sitemap-data', pub.sitemapData);

router.get('/properties', property.publicList);
router.get('/properties/facets', property.facets);
router.get('/explore', property.explore);
router.get('/properties/:slug', property.publicGet);
router.get('/properties/:slug/similar', property.similar);

router.get('/categories', content.categoryPublic);
router.get('/locations', content.locationPublicList);
router.get('/locations/:slug', content.locationPublicGet);

router.get('/blogs', content.blogPublicList);
router.get('/blogs/:slug', content.blogPublicGet);
router.get('/blog-categories', content.blogCategoryPublic);

router.get('/testimonials', content.testimonialPublic);
router.get('/landing-pages', content.landingPublicList);
router.get('/landing-pages/:slug', content.landingPublicGet);
router.get('/redirects', content.redirectPublic);

router.post('/enquiries', enquiryLimiter, validate(v.enquiry), enquiry.submit);

/* ------------------------------------------------------------------ */
/*                               AUTH                                 */
/* ------------------------------------------------------------------ */
router.post('/auth/login', loginLimiter, validate(v.login), auth.login);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireAuth, auth.me);
router.patch('/auth/me', requireAuth, validate(v.profile), auth.updateProfile);
router.post('/auth/change-password', requireAuth, loginLimiter, validate(v.changePassword), auth.changePassword);

/* ------------------------------------------------------------------ */
/*                               ADMIN                                */
/* ------------------------------------------------------------------ */
const a = Router();
a.use(requireAuth);

a.get('/dashboard', perm('dashboard'), admin.dashboard);
a.get('/activity', perm('dashboard'), admin.activity);

// generic REST mount helper
const rest = (path, permission, ctrl, schema, extra) => {
  a.get(path, perm(permission), ctrl.list);
  a.post(path, perm(permission), validate(schema), ctrl.create);
  a.get(`${path}/:id`, perm(permission), ctrl.get);
  a.put(`${path}/:id`, perm(permission), validate(schema), ctrl.update);
  a.delete(`${path}/:id`, perm(permission), ctrl.remove);
  if (extra) extra(path);
};

// Properties
a.get('/properties', perm('properties'), property.adminList);
a.post('/properties', perm('properties'), validate(v.property), property.create);
a.get('/properties/:id', perm('properties'), property.adminGet);
a.put('/properties/:id', perm('properties'), validate(v.property), property.update);
a.patch('/properties/:id', perm('properties'), property.toggle);
a.post('/properties/:id/duplicate', perm('properties'), property.duplicate);
a.delete('/properties/:id', perm('properties'), property.remove);

rest('/categories', 'taxonomy', content.categoryAdmin, v.propertyCategory);
rest('/locations', 'taxonomy', content.locationAdmin, v.location);
rest('/blog-categories', 'blogs', content.blogCategoryAdmin, v.blogCategory);
rest('/blogs', 'blogs', content.blogAdmin, v.blog, (p) => a.patch(`${p}/:id`, perm('blogs'), content.blogAdmin.toggle));
rest('/testimonials', 'testimonials', content.testimonialAdmin, v.testimonial, (p) =>
  a.patch(`${p}/:id`, perm('testimonials'), content.testimonialAdmin.toggle)
);
rest('/landing-pages', 'landing', content.landingAdmin, v.landingPage);
rest('/redirects', 'redirects', content.redirectAdmin, v.redirect);

// Enquiries
a.get('/enquiries', perm('enquiries'), enquiry.list);
a.get('/enquiries/export', perm('enquiries'), enquiry.exportCsv);
a.get('/enquiries/:id', perm('enquiries'), enquiry.get);
a.patch('/enquiries/:id', perm('enquiries'), validate(v.enquiryUpdate), enquiry.update);
a.delete('/enquiries/:id', perm('enquiries'), enquiry.remove);

// Media
a.get('/media', perm('media'), media.list);
a.post('/media', perm('media'), upload.array('files', 20), media.upload);
a.patch('/media/:id', perm('media'), validate(v.media), media.update);
a.delete('/media/:id', perm('media'), media.remove);

// Settings & SEO
a.get('/settings/website', perm('settings'), settings.getWebsite);
a.put('/settings/website', perm('settings'), validate(v.websiteSettings), settings.updateWebsite);
a.get('/settings/seo', perm('seo'), settings.getSeo);
a.put('/settings/seo', perm('seo'), validate(v.seoSettings), settings.updateSeo);

// Users & roles
a.get('/roles', perm('dashboard'), admin.roles);
a.get('/users', perm('users'), admin.listUsers);
a.post('/users', perm('users'), validate(v.adminCreate), admin.createUser);
a.put('/users/:id', perm('users'), validate(v.adminUpdate), admin.updateUser);
a.delete('/users/:id', perm('users'), admin.deleteUser);

router.use('/admin', a);

module.exports = router;
