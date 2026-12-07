/* eslint-disable no-console */
/**
 * MARKET PROJECTS – imports developer projects (Gurugram, Sohna, Delhi NCR) from scripts/data/market-projects.txt
 *
 *   npm run seed:projects            → upserts every project + the micro-market locations they need
 *   npm run seed:projects -- --draft → imports them unpublished (review in admin, then publish)
 *   npm run seed:projects -- --dry   → parse & validate the data file only (no database)
 *   npm run seed:projects:remove     → deletes every property created by this script (importBatch: "market-2026-12")
 *
 * Only factual fields are imported (project, developer, sector, configurations, sizes, indicative price, status).
 * No photos, descriptions, RERA numbers or ratings are copied – add real images / brochures from the admin panel.
 * Re-running is safe: existing slugs are updated only for fields this script owns (admin edits to images, description,
 * SEO, featured flag etc. are preserved).
 *
 * Run `npm run seed` first (categories must exist).
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const env = require('../src/config/env');
const { Property, PropertyCategory, Location } = require('../src/models');
const { slugify } = require('../src/utils/helpers');

const BATCH = 'market-2026-12';
const { LOCATION_ORDER } = require('./data/branding');
const DATA = path.join(__dirname, 'data', 'market-projects.txt');
const DETAILS = path.join(__dirname, 'data', 'project-details.json');
const AUTO_MARKER = 'Speak with a Propzar consultant for the latest price list';

/* ------------------------------------------------------------------ locations ------------------------------------------------------------------ */
const LOCATIONS = [
  {
    slug: 'sohna',
    name: 'Sohna',
    city: 'Gurugram',
    tagline: 'Where the Aravallis meet Gurugram’s next growth chapter',
    summary: 'Sohna sits at the southern edge of Gurugram along the Aravalli foothills, with group housing, plotted townships, independent floors and neighbourhood retail.',
  },
  {
    slug: 'sohna-road',
    name: 'Sohna Road',
    city: 'Gurugram',
    tagline: 'An established residential and commercial stretch',
    summary: 'Sohna Road (Sectors 33, 47–50 and around) is a mature Gurugram corridor with residential societies, offices and retail along its length.',
  },
  {
    slug: 'dwarka-expressway',
    name: 'Dwarka Expressway',
    city: 'Gurugram',
    tagline: 'Gurugram’s fastest-growing residential corridor',
    summary: 'The Dwarka Expressway (Northern Peripheral Road) links Dwarka in Delhi with NH-48 in Gurugram. Sectors such as 36A, 37C/D, 99A–113 and 88A/B host large group-housing and plotted projects.',
  },
  {
    slug: 'new-gurgaon',
    name: 'New Gurgaon',
    city: 'Gurugram',
    tagline: 'Planned sectors along NH-48 and the KMP corridor',
    summary: 'New Gurgaon covers Sectors 76–95 along NH-48, popular for affordable and mid-segment housing with newer social infrastructure.',
  },
  {
    slug: 'golf-course-extension-road',
    name: 'Golf Course Extension Road',
    city: 'Gurugram',
    tagline: 'Premium high-rise living south of Golf Course Road',
    summary: 'Golf Course Extension Road (Sectors 58–67) is known for premium high-rises, golf-facing residences and large-format retail.',
  },
  {
    slug: 'southern-peripheral-road',
    name: 'Southern Peripheral Road',
    city: 'Gurugram',
    tagline: 'The link between Golf Course Extension and NH-48',
    summary: 'The Southern Peripheral Road (SPR) connects Golf Course Extension Road with NH-48, with plotted developments, villas and commercial projects in Sectors 68–75.',
  },
  {
    slug: 'golf-course-road',
    name: 'Golf Course Road',
    city: 'Gurugram',
    tagline: 'Gurugram’s established luxury address',
    summary: 'Golf Course Road and the adjoining sectors (42, 43, 53–57) and Gwal Pahari are home to some of the city’s most established luxury residences.',
  },
  {
    slug: 'central-gurugram',
    name: 'Central Gurugram',
    city: 'Gurugram',
    tagline: 'Old Gurugram, MG Road and the NH-48 belt',
    summary: 'Central Gurugram covers the older sectors around MG Road and NH-48, with established markets, offices and residential pockets.',
  },
  { slug: 'new-delhi', name: 'New Delhi', city: 'New Delhi', state: 'Delhi', tagline: 'Landmark commercial and residential addresses in the capital', summary: 'Selected residential and high-street commercial projects across New Delhi.' },
  { slug: 'faridabad', name: 'Faridabad', city: 'Faridabad', tagline: 'Neighbouring NCR city with mixed-use projects', summary: 'Selected residential and commercial projects in Faridabad.' },
  { slug: 'ghaziabad', name: 'Ghaziabad', city: 'Ghaziabad', state: 'Uttar Pradesh', tagline: 'Transit-linked commercial projects east of Delhi', summary: 'Selected commercial projects in Ghaziabad.' },
];

/* Sector → micro-market (Gurugram). Anything unmapped falls back to Central Gurugram. */
const SECTOR_MAP = {
  'dwarka-expressway': ['36A', '37', '37C', '37D', '88A', '88B', '99', '99A', '102', '103', '104', '105', '106', '107', '108', '109', '110', '110A', '111', '112', '113', '114'],
  'new-gurgaon': ['76', '77', '78', '79', '79B', '80', '81', '82', '82A', '83', '84', '85', '86', '88', '89', '90', '91', '92', '93', '95', '95A', '95B'],
  'golf-course-extension-road': ['58', '59', '60', '61', '62', '63', '63A', '65', '66', '67', '67A'],
  'southern-peripheral-road': ['68', '69', '70', '70A', '71', '72', '73', '74', '74A', '75', '75A'],
  'golf-course-road': ['27', '28', '42', '43', '53', '54', '55', '56', '57'],
  'sohna-road': ['33', '46', '47', '48', '49', '50'],
};

function locationSlug(locality, city) {
  const c = city.toLowerCase();
  if (c === 'sohna') return 'sohna';
  if (c === 'new delhi') return 'new-delhi';
  if (c === 'faridabad') return 'faridabad';
  if (c === 'ghaziabad') return 'ghaziabad';
  if (/gwal pahari/i.test(locality)) return 'golf-course-road';
  const m = locality.match(/sector\s+(\d+[a-z]?)/i);
  if (m) {
    const sec = m[1].toUpperCase();
    for (const [slug, list] of Object.entries(SECTOR_MAP)) if (list.includes(sec)) return slug;
  }
  return 'central-gurugram';
}

/* ------------------------------------------------------------------ parsing ------------------------------------------------------------------ */
const TYPES = {
  L: { projectType: 'luxury', segment: 'residential', category: 'apartments', noun: 'residential apartments' },
  A: { projectType: 'affordable', segment: 'residential', category: 'apartments', noun: 'affordable housing apartments' },
  B: { projectType: 'builder-floors', segment: 'residential', category: 'independent-floors', noun: 'independent builder floors' },
  C: { projectType: 'commercial', segment: 'commercial', category: 'shops-retail', noun: 'commercial spaces' },
  P: { projectType: 'plots', segment: 'residential', category: 'plots', noun: 'residential plots' },
};

const toRupees = (token) => {
  const m = String(token).trim().match(/^([\d.]+)\s*(cr|l)$/i);
  if (!m) return undefined;
  return Math.round(Number(m[1]) * (m[2].toLowerCase() === 'cr' ? 1e7 : 1e5));
};

function parsePrice(raw) {
  if (!raw || raw === 'OR') return { onRequest: true };
  const [a, b] = raw.split('-');
  const min = toRupees(a);
  const max = b ? toRupees(b) : undefined;
  return { min, ...(max && max > min ? { max } : {}), onRequest: false };
}

function parseUnits(raw) {
  const configs = [];
  const sizes = [];
  for (const part of (raw || '').split(';').map((x) => x.trim()).filter(Boolean)) {
    const [label, size] = part.split('=').map((x) => x.trim());
    if (label && !configs.includes(label)) configs.push(label);
    if (size && Number(size)) sizes.push(Number(size));
  }
  return { configs, sizes };
}

function parseStatus(raw) {
  if (raw === 'RTM') return { status: 'ready-to-move' };
  if (raw && raw.startsWith('UC')) return { status: 'under-construction', possession: raw.slice(3).trim() || undefined };
  return { status: 'available' };
}

function readRows() {
  return fs
    .readFileSync(DATA, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((line, i) => {
      const [code, name, developer, locality, city, units, price, status] = line.split('|').map((x) => (x || '').trim());
      if (!TYPES[code]) throw new Error(`Line ${i + 1}: unknown type "${code}"`);
      return { code, name, developer, locality, city, units, price, status };
    });
}

function describe(r, t, configs, area, locName) {
  const place = r.locality === r.city ? r.city : `${r.locality}, ${r.city}`;
  const unitText = configs.length ? configs.join(', ') : t.noun;
  const sizeText = area ? ` Unit sizes range around ${area.min === area.max || !area.max ? area.min : `${area.min}–${area.max}`} ${area.unit}.` : '';
  const short = `${r.name} by ${r.developer} – ${unitText} in ${place}.`;
  const html =
    `<p><strong>${r.name}</strong> is a ${t.noun.replace(/s$/, '')} project by <strong>${r.developer}</strong> located in ${place}${locName && locName !== r.city ? ` (${locName})` : ''}.</p>` +
    `<p>Available options: ${unitText}.${sizeText}</p>` +
    '<p>Prices, payment plans and inventory change frequently. Speak with a Propzar consultant for the latest price list, floor plans, availability and a site visit.</p>';
  return { short: short.slice(0, 400), html };
}

/* ------------------------------------------------------------------ details ------------------------------------------------------------------ */
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const loadDetails = () => (fs.existsSync(DETAILS) ? JSON.parse(fs.readFileSync(DETAILS, 'utf8')) : {});

/** HTML description from the rewritten summary + highlights */
function detailHtml(d) {
  const paras = (d.about || '').split(/\n\n+/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
  return `${paras}<p>Prices, payment plans and inventory change frequently. ${AUTO_MARKER}, floor plans, availability and a site visit.</p>`;
}

/**
 * Merge rich details into an existing / new property.
 * Never overwrites admin edits: arrays only when empty, description only while it is still auto-generated.
 */
function detailPatch(d, current = {}) {
  if (!d) return {};
  const set = {};
  const empty = (v) => !v || (Array.isArray(v) && !v.length);
  if (!current.description || current.description.includes(AUTO_MARKER)) set.description = detailHtml(d);
  for (const k of ['highlights', 'amenities', 'priceList', 'specifications', 'banks', 'nearby']) {
    if (d[k]?.length && empty(current[k])) set[k] = d[k];
  }
  for (const [k, v] of Object.entries(d.projectDetails || {})) {
    if (v && !current.projectDetails?.[k]) set[`projectDetails.${k}`] = v;
  }
  return set;
}

/* ------------------------------------------------------------------ run ------------------------------------------------------------------ */
function dryRun() {
  const rows = readRows();
  const tally = {};
  for (const r of rows) {
    const t = TYPES[r.code];
    const key = `${t.projectType} → ${locationSlug(r.locality, r.city)}`;
    tally[key] = (tally[key] || 0) + 1;
    const p = parsePrice(r.price);
    if (!p.onRequest && !p.min) throw new Error(`Bad price "${r.price}" for ${r.name}`);
  }
  console.table(tally);
  const det = loadDetails();
  const missing = Object.keys(det).filter((n) => !rows.some((r) => r.name === n));
  if (missing.length) throw new Error(`Details for unknown projects: ${missing.join(', ')}`);
  console.log(`${Object.keys(det).length} projects have full details`);
  console.log(`${rows.length} rows OK. Sample:`, JSON.stringify({ ...rows[0], price: parsePrice(rows[0].price), units: parseUnits(rows[0].units) }));
}

async function run() {
  if (process.argv.includes('--dry')) return dryRun();
  await mongoose.connect(env.mongoUri);

  if (process.argv.includes('--remove')) {
    const r = await Property.deleteMany({ importBatch: BATCH });
    console.log(`✔ Removed ${r.deletedCount} imported projects (${BATCH})`);
    return mongoose.disconnect();
  }
  const draft = process.argv.includes('--draft');

  const cats = Object.fromEntries((await PropertyCategory.find().lean()).map((c) => [c.slug, c._id]));
  for (const k of ['apartments', 'independent-floors', 'shops-retail', 'plots']) {
    if (!cats[k]) throw new Error(`Category "${k}" missing – run \`npm run seed\` first.`);
  }

  // locations (never overwrite admin edits)
  for (const [i, l] of LOCATIONS.entries()) {
    await Location.updateOne(
      { slug: l.slug },
      { $setOnInsert: { state: 'Haryana', ...l, sortOrder: LOCATION_ORDER.includes(l.slug) ? LOCATION_ORDER.indexOf(l.slug) : 20 + i, published: true, showOnHome: true, highlights: [], faqs: [] } },
      { upsert: true }
    );
  }
  const locs = Object.fromEntries((await Location.find().lean()).map((l) => [l.slug, l]));
  console.log('✔ Locations ready');

  const rows = readRows();
  const details = loadDetails();
  let enriched = 0;
  const seen = new Set();
  let created = 0;
  let updated = 0;

  for (const [i, r] of rows.entries()) {
    const t = TYPES[r.code];
    const { configs, sizes } = parseUnits(r.units);
    const price = parsePrice(r.price);
    const { status, possession } = parseStatus(r.status);
    const locSlug = locationSlug(r.locality, r.city);
    const loc = locs[locSlug];
    const area = sizes.length ? { min: Math.min(...sizes), max: Math.max(...sizes), unit: r.code === 'P' ? 'sq.yd.' : 'sq.ft.' } : undefined;
    if (area && area.min === area.max) delete area.max;

    let slug = slugify(`${r.name} ${r.locality === r.city ? r.city : `${r.locality} ${r.city}`}`);
    if (seen.has(slug)) slug = `${slug}-${i}`;
    seen.add(slug);

    const { short, html } = describe(r, t, configs, area, loc?.name);
    const owned = {
      title: r.name,
      projectName: r.name,
      developer: r.developer,
      segment: t.segment,
      projectType: t.projectType,
      category: cats[t.category],
      location: loc?._id,
      locality: r.locality === r.city ? '' : r.locality,
      address: [r.locality === r.city ? '' : r.locality, r.city].filter(Boolean).join(', '),
      price,
      configurations: configs,
      area,
      status,
      isLuxury: t.projectType === 'luxury' && (price.min || 0) >= 25000000,
      importBatch: BATCH,
    };

    const d = details[r.name];
    if (d) enriched += 1;
    const existing = await Property.findOne({ slug }).select('_id description highlights amenities priceList specifications banks nearby projectDetails').lean();
    if (existing) {
      const patch = { ...owned, ...detailPatch(d, existing) };
      if (!existing.projectDetails?.possession || possession) patch['projectDetails.possession'] = possession || patch['projectDetails.possession'] || '';
      await Property.updateOne({ _id: existing._id }, { $set: patch });
      updated += 1;
    } else {
      const extra = detailPatch(d, {});
      const pd = { possession: possession || '' };
      for (const [k, v] of Object.entries(extra)) if (k.startsWith('projectDetails.')) pd[k.split('.')[1]] = v;
      if (possession) pd.possession = possession;
      await Property.create({
        ...owned,
        projectDetails: pd,
        slug,
        shortDescription: short,
        description: extra.description || html,
        highlights: extra.highlights || [],
        amenities: extra.amenities || [],
        priceList: extra.priceList || [],
        specifications: extra.specifications || [],
        banks: extra.banks || [],
        nearby: extra.nearby || [],
        published: !draft,
        featured: false,
        sortOrder: 0,
        seo: {
          title: `${r.name} ${r.locality === r.city ? r.city : r.locality}`.slice(0, 70),
          description: `${short} Get price list, floor plans & site visit with Propzar Realtors.`.slice(0, 170),
        },
      });
      created += 1;
    }
  }

  // A sensible default set of featured projects (only if nothing is featured yet)
  if (!(await Property.exists({ featured: true }))) {
    const pick = await Property.aggregate([
      { $match: { importBatch: BATCH, 'price.min': { $gt: 0 } } },
      { $sort: { 'price.min': -1 } },
      { $group: { _id: '$projectType', ids: { $push: '$_id' } } },
    ]);
    const ids = pick.flatMap((g) => g.ids.slice(0, 2));
    await Property.updateMany({ _id: { $in: ids } }, { $set: { featured: true, sortOrder: 5 } });
    console.log(`✔ Marked ${ids.length} projects as featured`);
  }

  console.log(`✔ Projects: ${created} created, ${updated} updated (${rows.length} in data file), ${enriched} with full details${draft ? ' – imported as drafts' : ''}`);
  return mongoose.disconnect();
}

run().catch((err) => {
  console.error('✖ Import failed:', err);
  process.exit(1);
});
