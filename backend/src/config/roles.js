/**
 * Role based permissions.
 * superadmin  – everything, incl. admin user management
 * admin       – all content + enquiries + settings + SEO
 * editor      – content only (properties, blogs, testimonials, media, landing pages)
 */
const PERMISSIONS = {
  dashboard: ['superadmin', 'admin', 'editor'],
  properties: ['superadmin', 'admin', 'editor'],
  taxonomy: ['superadmin', 'admin', 'editor'],
  blogs: ['superadmin', 'admin', 'editor'],
  testimonials: ['superadmin', 'admin', 'editor'],
  media: ['superadmin', 'admin', 'editor'],
  landing: ['superadmin', 'admin', 'editor'],
  enquiries: ['superadmin', 'admin'],
  settings: ['superadmin', 'admin'],
  seo: ['superadmin', 'admin'],
  redirects: ['superadmin', 'admin'],
  users: ['superadmin'],
};

const ROLES = ['superadmin', 'admin', 'editor'];

const can = (role, permission) => (PERMISSIONS[permission] || []).includes(role);

const permissionsFor = (role) => Object.keys(PERMISSIONS).filter((p) => can(role, p));

module.exports = { PERMISSIONS, ROLES, can, permissionsFor };
