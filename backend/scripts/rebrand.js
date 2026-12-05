/* eslint-disable no-console */
/**
 * REBRAND – moves an existing database from "Sohna-only" positioning to Gurugram & Delhi NCR.
 *
 *   npm run rebrand             → updates copy that still mentions Sohna (or villas), hero slider, SEO, locations order,
 *                                 swaps the old Sohna landing pages for Gurugram ones and removes demo listings
 *   npm run rebrand -- --force  → overwrite the copy fields even if you already edited them in the admin
 *   npm run rebrand -- --keep-demo → keep the demo properties created by `npm run seed:demo`
 *
 * Never touches the office address, phone, email, real properties (except the villa project), testimonials or blogs.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../src/config/env');
const { WebsiteSettings, SEOSettings, Location, LandingPage, BlogCategory, Property, PropertyCategory } = require('../src/models');
const B = require('./data/branding');

const OLD = /sohna|villa/i;
const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const stale = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || OLD.test(JSON.stringify(v));

async function applyBranding({ force = false, keepDemo = false, log = console.log } = {}) {
  /* ---------- website settings ---------- */
  const site = await WebsiteSettings.findOne({ key: 'main' });
  if (site) {
    const plain = site.toObject();
    let n = 0;
    for (const [path, value] of Object.entries(B.WEBSITE)) {
      if (force || stale(get(plain, path))) {
        site.set(path, value);
        n += 1;
      }
    }
    if (force || stale(plain.hero?.slides)) {
      site.set('hero.slides', B.HERO_SLIDES);
      n += 1;
    }
    await site.save();
    log(`✔ Website copy: ${n} fields updated`);
  }

  /* ---------- SEO ---------- */
  const seo = await SEOSettings.findOne({ key: 'main' });
  if (seo) {
    const plain = seo.toObject();
    let n = 0;
    for (const [path, value] of Object.entries(B.SEO)) {
      if (force || stale(get(plain, path))) {
        seo.set(path, value);
        n += 1;
      }
    }
    await seo.save();
    log(`✔ SEO: ${n} fields updated`);
  }

  /* ---------- locations: Gurugram corridors first ---------- */
  for (const [i, slug] of B.LOCATION_ORDER.entries()) await Location.updateOne({ slug }, { $set: { sortOrder: i } });
  await Location.updateOne({ slug: 'south-of-gurugram' }, { $set: { published: false, showOnHome: false } });
  await Location.updateOne({ slug: 'sohna' }, { $pull: { highlights: { $regex: /propzar office/i } } });
  log('✔ Locations re-ordered (South of Gurugram placeholder hidden)');

  /* ---------- landing pages ---------- */
  const hidden = await LandingPage.updateMany({ slug: { $in: B.OLD_LANDING_SLUGS } }, { $set: { published: false } });
  for (const [i, p] of B.LANDING_PAGES.entries()) {
    await LandingPage.updateOne({ slug: p.slug }, { $setOnInsert: { ...p, sortOrder: i, published: true } }, { upsert: true });
  }
  log(`✔ Landing pages: ${hidden.modifiedCount} Sohna pages unpublished, Gurugram pages added`);

  /* ---------- blog category ---------- */
  if (!(await BlogCategory.exists({ slug: 'gurugram-market' }))) {
    await BlogCategory.updateOne(
      { slug: 'sohna-market' },
      { $set: { slug: 'gurugram-market', name: 'Gurugram Market', description: 'Market updates and neighbourhood insights from Gurugram and Delhi NCR.' } }
    );
  }

  /* ---------- villas & demo listings ---------- */
  const villaCat = await PropertyCategory.findOne({ slug: 'villas' }).select('_id').lean();
  if (villaCat) {
    const v = await Property.deleteMany({ importBatch: { $exists: true, $ne: null }, category: villaCat._id });
    await PropertyCategory.updateOne({ _id: villaCat._id }, { $set: { showOnHome: false } });
    if (v.deletedCount) log(`✔ Removed ${v.deletedCount} imported villa project(s)`);
  }
  if (!keepDemo) {
    const d = await Property.deleteMany({ isDemo: true });
    if (d.deletedCount) log(`✔ Removed ${d.deletedCount} demo properties (illustrative Sohna listings)`);
  }
}

module.exports = { applyBranding };

if (require.main === module) {
  (async () => {
    await mongoose.connect(env.mongoUri);
    await applyBranding({ force: process.argv.includes('--force'), keepDemo: process.argv.includes('--keep-demo') });
    await mongoose.disconnect();
    console.log('Done. Revalidate the site (or wait ~5 min) to see the changes.');
  })().catch(async (e) => {
    console.error('✖ Rebrand failed:', e);
    await mongoose.disconnect();
    process.exit(1);
  });
}
