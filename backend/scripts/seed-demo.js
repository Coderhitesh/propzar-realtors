/* eslint-disable no-console */
/**
 * DEMO CONTENT – for designing / testing the site before real inventory is ready.
 *
 *   npm run seed:demo          → adds 10 sample properties + images for hero slider, categories, locations, about
 *   npm run seed:demo:remove   → deletes every property created by this script (isDemo: true)
 *
 * Images are free Unsplash photos (unsplash.com/license) loaded from images.unsplash.com.
 * Prices / sizes are ILLUSTRATIVE. Replace with real project data before going live.
 * Run `npm run seed` first (categories & locations must exist).
 */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../src/config/env');
const { Property, PropertyCategory, Location, WebsiteSettings } = require('../src/models');

const U = (id, w = 1800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const img = (id, alt) => ({ url: U(id), alt });

const IMG = {
  houseA: 'photo-1600596542815-ffad4c1539a9',
  houseB: 'photo-1600585154340-be6161a56a0c',
  luxPool: 'photo-1512917774080-9991f1c4c750',
  villa: 'photo-1613490493576-7fde63acd811',
  houseC: 'photo-1580587771525-78b9dba3b914',
  housePool: 'photo-1564013799919-ab600027ffc6',
  luxEvening: 'photo-1600047509807-ba8f99d2cdde',
  luxNight: 'photo-1613977257363-707ba9348227',
  aptA: 'photo-1545324418-cc1a3fa10c00',
  aptB: 'photo-1460317442991-0ec209397118',
  aptC: 'photo-1574362848149-11496d93a7c7',
  intA: 'photo-1600607687939-ce8a6c25118c',
  intKitchen: 'photo-1600566753190-17f0baa2a6c3',
  intLiving: 'photo-1502672260266-1c1ef2d93688',
  intLiving2: 'photo-1522708323590-d24dbb6b0267',
  intC: 'photo-1560448204-e02f11c3d0e2',
  officeTower: 'photo-1486406146926-c627a92ad1ab',
  officeInt: 'photo-1497366216548-37526070297c',
  officeInt2: 'photo-1497366811353-6870744d04b2',
  retail: 'photo-1441986300917-64674bd600d8',
  field: 'photo-1500382017468-9049fed747ef',
  hills: 'photo-1464822759023-fed622ff2c3b',
  hills2: 'photo-1506905925346-21bda4d32df4',
};

const AMEN = ['Clubhouse', 'Swimming pool', 'Gymnasium', 'Power backup', '24x7 security', 'CCTV surveillance', 'Covered parking', 'Lift', 'Children’s play area', 'Landscaped gardens', 'Jogging track', 'Gated community'];

async function run() {
  await mongoose.connect(env.mongoUri);

  if (process.argv.includes('--remove')) {
    const r = await Property.deleteMany({ isDemo: true });
    console.log(`✔ Removed ${r.deletedCount} demo properties`);
    return mongoose.disconnect();
  }

  const cat = Object.fromEntries((await PropertyCategory.find().lean()).map((c) => [c.slug, c._id]));
  const loc = Object.fromEntries((await Location.find().lean()).map((l) => [l.slug, l._id]));
  if (!cat.apartments || !loc.sohna) throw new Error('Run `npm run seed` first – categories/locations missing.');

  const p = (o) => ({
    published: true,
    isDemo: true,
    status: 'available',
    amenities: AMEN.slice(0, 8),
    specifications: [
      { label: 'Flooring', value: 'Vitrified tiles in living & bedrooms' },
      { label: 'Kitchen', value: 'Modular kitchen with granite counter' },
      { label: 'Windows', value: 'UPVC windows with double glazing' },
    ],
    nearby: [
      { name: 'Sohna Road', distance: '5 min' },
      { name: 'Sohna–Gurugram Elevated Road', distance: '8 min' },
      { name: 'Schools & healthcare', distance: 'Within 3 km' },
    ],
    ...o,
  });

  const items = [
    p({
      title: 'Premium 3 BHK Apartments in Sector 36, Sohna',
      slug: 'premium-3-bhk-apartments-sector-36-sohna',
      projectName: 'Skyline Residences',
      segment: 'residential',
      category: cat.apartments,
      location: loc.sohna,
      locality: 'Sector 36',
      shortDescription: 'Spacious 3 BHK homes in a gated community with clubhouse, pool and landscaped greens, minutes from Sohna Road.',
      description: '<p>Thoughtfully planned 3 BHK apartments with large balconies, cross ventilation and views of the Aravalli foothills.</p><h3>Highlights</h3><ul><li>Low-density towers with 3 apartments per floor</li><li>40,000 sq.ft. clubhouse</li><li>Over 70% open green area</li></ul>',
      price: { min: 14500000, max: 18500000 },
      configurations: ['3 BHK', '3 BHK + Study'],
      area: { min: 1650, max: 2100, unit: 'sq.ft.' },
      images: [img(IMG.aptA, 'Apartment towers'), img(IMG.intLiving, 'Living room'), img(IMG.intKitchen, 'Modular kitchen'), img(IMG.intA, 'Interior'), img(IMG.housePool, 'Pool')],
      status: 'new-launch',
      featured: true,
      projectDetails: { totalLandArea: '12 acres', towers: '8', units: '640', possession: 'Dec 2029' },
      sortOrder: 10,
    }),
    p({
      title: 'Luxury 4 BHK Villas near Damdama, Sohna',
      slug: 'luxury-4-bhk-villas-sohna',
      projectName: 'Aravalli Greens Villas',
      segment: 'residential',
      category: cat.villas,
      location: loc.sohna,
      locality: 'Sohna–Damdama Road',
      shortDescription: 'Independent 4 BHK villas with private garden, terrace and home-automation, set against the Aravalli hills.',
      description: '<p>Contemporary villas designed for privacy and open living, each with a private garden and terrace.</p>',
      price: { min: 42500000 },
      configurations: ['4 BHK'],
      area: { min: 3800, unit: 'sq.ft.' },
      images: [img(IMG.villa, 'Villa exterior'), img(IMG.luxPool, 'Private pool'), img(IMG.intC, 'Villa interior'), img(IMG.luxEvening, 'Evening view')],
      isLuxury: true,
      featured: true,
      status: 'limited-availability',
      sortOrder: 9,
    }),
    p({
      title: '2 BHK Affordable Homes in Sector 33, Sohna',
      slug: '2-bhk-affordable-homes-sector-33-sohna',
      projectName: 'Greenwood Homes',
      segment: 'residential',
      category: cat.apartments,
      location: loc.sohna,
      locality: 'Sector 33',
      shortDescription: 'Compact, well-planned 2 BHK apartments for first-time buyers with all essential amenities.',
      price: { min: 6200000, max: 7400000 },
      configurations: ['2 BHK'],
      area: { min: 980, max: 1150, unit: 'sq.ft.' },
      images: [img(IMG.aptB, 'Residential towers'), img(IMG.intLiving2, 'Living area'), img(IMG.intA, 'Bedroom')],
      status: 'under-construction',
      featured: true,
      projectDetails: { possession: 'Mar 2028' },
      sortOrder: 8,
    }),
    p({
      title: 'Independent Builder Floors in Sector 35, Sohna',
      slug: 'independent-builder-floors-sector-35-sohna',
      projectName: 'Sohna Floors',
      segment: 'residential',
      category: cat['independent-floors'],
      location: loc.sohna,
      locality: 'Sector 35',
      shortDescription: 'Low-rise 3 BHK independent floors with stilt parking and a private, community feel.',
      price: { min: 11000000 },
      configurations: ['3 BHK'],
      area: { min: 1450, unit: 'sq.ft.' },
      images: [img(IMG.houseC, 'Builder floor exterior'), img(IMG.intLiving, 'Living room'), img(IMG.intKitchen, 'Kitchen')],
      status: 'ready-to-move',
      featured: true,
      sortOrder: 7,
    }),
    p({
      title: 'Residential Plots in Sohna – 150 to 300 sq.yd.',
      slug: 'residential-plots-sohna',
      projectName: 'Hillside Plots',
      segment: 'residential',
      category: cat.plots,
      location: loc.sohna,
      locality: 'Sector 5, Sohna',
      shortDescription: 'Plots in a planned township with wide internal roads, parks and underground utilities.',
      price: { min: 9000000, max: 18000000 },
      configurations: ['Plot'],
      area: { min: 150, max: 300, unit: 'sq.yd.' },
      images: [img(IMG.field, 'Open plot land'), img(IMG.hills, 'Aravalli views')],
      amenities: ['Gated community', '24x7 security', 'Landscaped gardens', 'Wide internal roads'],
      specifications: [{ label: 'Road width', value: '12 m internal roads' }],
      sortOrder: 6,
    }),
    p({
      title: 'Ultra-Luxury Penthouse with Aravalli Views',
      slug: 'ultra-luxury-penthouse-south-of-gurugram',
      projectName: 'The Crest',
      segment: 'residential',
      category: cat.apartments,
      location: loc['south-of-gurugram'],
      locality: 'Sector 69',
      shortDescription: 'Duplex penthouse with private sky deck, double-height living and panoramic Aravalli views.',
      price: { onRequest: true },
      configurations: ['Penthouse', '5 BHK'],
      area: { min: 6200, unit: 'sq.ft.' },
      images: [img(IMG.luxNight, 'Penthouse terrace at night'), img(IMG.intC, 'Double height living'), img(IMG.luxPool, 'Sky deck pool')],
      isLuxury: true,
      featured: true,
      sortOrder: 5,
    }),
    p({
      title: 'High-Street Retail Shops on Sohna Road',
      slug: 'high-street-retail-shops-sohna-road',
      projectName: 'Central Arcade',
      segment: 'commercial',
      category: cat['shops-retail'],
      location: loc['sohna-road'],
      locality: 'Sohna Road',
      shortDescription: 'Ground and first-floor retail units with wide frontage on a busy residential catchment.',
      price: { min: 8500000, max: 22000000 },
      configurations: ['Shop'],
      area: { min: 250, max: 900, unit: 'sq.ft.' },
      images: [img(IMG.retail, 'Retail storefront'), img(IMG.officeTower, 'Commercial building')],
      amenities: ['Power backup', '24x7 security', 'Visitor parking', 'Lift', 'CCTV surveillance'],
      specifications: [{ label: 'Frontage', value: 'Up to 30 ft' }],
      featured: true,
      sortOrder: 4,
    }),
    p({
      title: 'Ready Office Spaces in South of Gurugram',
      slug: 'ready-office-spaces-south-of-gurugram',
      projectName: 'Business Square',
      segment: 'commercial',
      category: cat['office-spaces'],
      location: loc['south-of-gurugram'],
      locality: 'Sector 67',
      shortDescription: 'Fitted and bare-shell office spaces with modern lobby, high-speed lifts and ample parking.',
      price: { min: 5500000 },
      configurations: ['Office'],
      area: { min: 500, max: 5000, unit: 'sq.ft.' },
      images: [img(IMG.officeInt, 'Office interior'), img(IMG.officeTower, 'Office tower'), img(IMG.officeInt2, 'Workspace')],
      amenities: ['Power backup', 'Lift', 'Covered parking', '24x7 security', 'Wi-Fi connectivity'],
      status: 'ready-to-move',
      sortOrder: 3,
    }),
    p({
      title: 'SCO Plots in Sohna',
      slug: 'sco-plots-sohna',
      projectName: 'Sohna Business Boulevard',
      segment: 'commercial',
      category: cat.plots,
      location: loc.sohna,
      locality: 'Sector 36',
      shortDescription: 'Shop-cum-office plots allowing ground + 3 floors along a planned commercial boulevard.',
      price: { display: 'Price on request' },
      configurations: ['SCO'],
      area: { min: 100, max: 200, unit: 'sq.yd.' },
      images: [img(IMG.officeTower, 'Commercial boulevard'), img(IMG.field, 'Plot site')],
      amenities: ['Wide internal roads', 'Visitor parking', '24x7 security'],
      sortOrder: 2,
    }),
    p({
      title: 'Modern 3 BHK Homes on Sohna Road',
      slug: 'modern-3-bhk-homes-sohna-road',
      projectName: 'Urban Nest',
      segment: 'residential',
      category: cat.apartments,
      location: loc['sohna-road'],
      locality: 'Sector 48',
      shortDescription: 'Well-connected 3 BHK apartments in an established neighbourhood with schools, malls and hospitals nearby.',
      price: { min: 19500000 },
      configurations: ['3 BHK'],
      area: { min: 1850, unit: 'sq.ft.' },
      images: [img(IMG.aptC, 'Apartment building'), img(IMG.intLiving2, 'Living room'), img(IMG.intKitchen, 'Kitchen')],
      status: 'ready-to-move',
      sortOrder: 1,
    }),
  ];

  let created = 0;
  for (const it of items) {
    // eslint-disable-next-line no-await-in-loop
    const r = await Property.updateOne({ slug: it.slug }, { $setOnInsert: it }, { upsert: true });
    if (r.upsertedCount) created++;
  }
  console.log(`✔ ${created} demo properties added (${items.length - created} already existed)`);

  /* ---------- category & location images (only if empty) ---------- */
  const catImg = {
    apartments: img(IMG.aptA, 'Apartments in Sohna'),
    'independent-floors': img(IMG.houseC, 'Independent floors'),
    plots: img(IMG.field, 'Plots in Sohna'),
    villas: img(IMG.villa, 'Villas'),
    'shops-retail': img(IMG.retail, 'Retail shops'),
    'office-spaces': img(IMG.officeInt, 'Office spaces'),
  };
  for (const [slug, image] of Object.entries(catImg)) {
    // eslint-disable-next-line no-await-in-loop
    await PropertyCategory.updateOne({ slug, 'image.url': { $exists: false } }, { image });
  }
  const locImg = { sohna: img(IMG.hills, 'Aravalli hills near Sohna'), 'south-of-gurugram': img(IMG.aptB, 'South of Gurugram skyline'), 'sohna-road': img(IMG.officeTower, 'Sohna Road') };
  for (const [slug, image] of Object.entries(locImg)) {
    // eslint-disable-next-line no-await-in-loop
    await Location.updateOne({ slug, 'image.url': { $exists: false } }, { image });
  }
  console.log('✔ Category & location images (where missing)');

  /* ---------- hero slider + about image (only if empty) ---------- */
  const site = await WebsiteSettings.get();
  if (!site.hero?.slides?.length) {
    site.set('hero.slides', [
      {
        image: img(IMG.luxEvening, 'Premium home in Sohna at dusk'),
        eyebrow: 'Property consultants · Sohna, Gurugram',
        heading: 'Find your dream address in Sohna',
        highlight: 'dream address',
        description: 'Curated residential and commercial properties across Sohna and South of Gurugram, with honest local guidance.',
        ctaLabel: 'Explore properties',
        ctaHref: '/properties',
      },
      {
        image: img(IMG.villa, 'Luxury villa'),
        eyebrow: 'Luxury collection',
        heading: 'Villas & penthouses with Aravalli views',
        highlight: 'Aravalli views',
        description: 'Private gardens, sky decks and open layouts in Sohna’s most scenic pockets.',
        ctaLabel: 'View luxury homes',
        ctaHref: '/properties?luxury=1',
      },
      {
        image: img(IMG.officeTower, 'Commercial building'),
        eyebrow: 'Commercial',
        heading: 'Shops, SCOs & offices that work for you',
        highlight: 'work for you',
        description: 'High-street retail, SCO plots and office spaces on Sohna Road and South of Gurugram.',
        ctaLabel: 'Commercial properties',
        ctaHref: '/commercial-properties-in-sohna',
      },
    ]);
  }
  if (!site.about?.image?.url) site.set('about.image', img(IMG.intA, 'Propzar Realtors consultation'));
  await site.save();
  console.log('✔ Hero slider & about image (where missing)');
  console.log('\n⚠  Demo data uses illustrative prices and Unsplash images. Replace before launch or run: npm run seed:demo:remove');

  return mongoose.disconnect();
}

run().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
