const { WebsiteSettings, SEOSettings } = require('../models');
const { cleanRichText, cleanMapEmbed } = require('../utils/sanitize');
const revalidate = require('../services/revalidate');
const logActivity = require('../services/activity');

const shapeSeo = (seo) => {
  const o = seo.toObject ? seo.toObject() : seo;
  return { ...o, pages: o.pages instanceof Map ? Object.fromEntries(o.pages) : o.pages || {} };
};

/** Public: everything the website needs to render (no secrets live here) */
exports.publicSettings = async (_req, res) => {
  const [site, seo] = await Promise.all([WebsiteSettings.get(), SEOSettings.get()]);
  res.json({ success: true, data: { site: site.toObject(), seo: shapeSeo(seo) } });
};

exports.getWebsite = async (_req, res) => {
  const site = await WebsiteSettings.get();
  res.json({ success: true, data: site });
};

/** Deep-merge helper for nested sub-documents */
const merge = (doc, patch) => {
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && doc.get(k) && typeof doc.get(k) === 'object' && !Array.isArray(doc.get(k))) {
      for (const [k2, v2] of Object.entries(v)) doc.set(`${k}.${k2}`, v2);
    } else {
      doc.set(k, v);
    }
  }
};

exports.updateWebsite = async (req, res) => {
  const site = await WebsiteSettings.get();
  const b = req.body;
  if (b.about?.body !== undefined) b.about.body = cleanRichText(b.about.body);
  if (b.director?.message !== undefined) b.director.message = cleanRichText(b.director.message);
  if (b.region?.body !== undefined) b.region.body = cleanRichText(b.region.body);
  if (b.legal?.privacyHtml !== undefined) b.legal.privacyHtml = cleanRichText(b.legal.privacyHtml);
  if (b.legal?.termsHtml !== undefined) b.legal.termsHtml = cleanRichText(b.legal.termsHtml);
  if (b.contact?.mapEmbedUrl !== undefined) b.contact.mapEmbedUrl = cleanMapEmbed(b.contact.mapEmbedUrl);
  merge(site, b);
  await site.save();
  logActivity(req.admin, 'updated', 'Website settings', { name: Object.keys(b).join(', ') });
  revalidate(['settings']);
  res.json({ success: true, data: site, message: 'Website settings saved' });
};

exports.getSeo = async (_req, res) => {
  const seo = await SEOSettings.get();
  res.json({ success: true, data: shapeSeo(seo) });
};

exports.updateSeo = async (req, res) => {
  const seo = await SEOSettings.get();
  const { pages, ...rest } = req.body;
  merge(seo, rest);
  if (pages) for (const [key, val] of Object.entries(pages)) seo.pages.set(key, val);
  await seo.save();
  logActivity(req.admin, 'updated', 'SEO settings', { name: 'SEO' });
  revalidate(['settings']);
  res.json({ success: true, data: shapeSeo(seo), message: 'SEO settings saved' });
};
