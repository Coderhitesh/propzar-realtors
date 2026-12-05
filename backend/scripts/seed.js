/* eslint-disable no-console */
/**
 * Seeds the database with:
 *  – the first super admin (from SEED_ADMIN_* env vars)
 *  – verified business information (website + SEO settings)
 *  – property categories, locations, blog categories
 *  – SEO landing pages with unique copy
 *
 * It deliberately does NOT create properties, testimonials, blog posts, ratings or prices –
 * those must be real and are added from the admin panel.
 *
 * Safe to re-run: existing records are left untouched (upsert on slug / key).
 */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../src/config/env');
const { Admin, PropertyCategory, Location, BlogCategory, WebsiteSettings, SEOSettings, LandingPage } = require('../src/models');
const { LANDING_PAGES } = require('./data/branding');
const { applyBranding } = require('./rebrand');

const upsert = (Model, filter, doc) => Model.updateOne(filter, { $setOnInsert: doc }, { upsert: true });

const ADDRESS = 'LGF-11B, Signum Plaza-2, Signature Global Park 2&3, Sector-36 Sohna, Dhunela, Sohna, Gurugram, Haryana – 122103, India';

async function run() {
  await mongoose.connect(env.mongoUri);
  console.log('Connected to', env.mongoUri.replace(/\/\/.*@/, '//***@'));

  /* ---------------- super admin ---------------- */
  const email = (process.env.SEED_ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    if (!(await Admin.exists({ email }))) {
      await Admin.create({ name: process.env.SEED_ADMIN_NAME || 'Administrator', email, password, role: 'superadmin' });
      console.log(`✔ Super admin created: ${email}`);
    } else console.log(`• Admin ${email} already exists`);
  } else console.warn('! SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set – no admin created');

  /* ---------------- property categories ---------------- */
  const categories = [
    { name: 'Apartments', slug: 'apartments', segment: 'residential', description: 'Group housing apartments and condominiums in gated communities.' },
    { name: 'Independent Floors', slug: 'independent-floors', segment: 'residential', description: 'Low-rise builder floors with a private, independent feel.' },
    { name: 'Plots', slug: 'plots', segment: 'both', description: 'Residential and commercial plots for those who prefer to build their own.' },
    { name: 'Villas', slug: 'villas', segment: 'residential', description: 'Independent villas and premium homes with private outdoor space.' },
    { name: 'Shops & Retail', slug: 'shops-retail', segment: 'commercial', description: 'High-street shops, retail spaces and SCO units.' },
    { name: 'Office Spaces', slug: 'office-spaces', segment: 'commercial', description: 'Office spaces for businesses, studios and professionals.' },
  ];
  for (const [i, c] of categories.entries()) await upsert(PropertyCategory, { slug: c.slug }, { ...c, sortOrder: i, showOnHome: true, published: true });
  console.log('✔ Property categories');

  /* ---------------- locations ---------------- */
  const locations = [
    {
      name: 'Sohna',
      slug: 'sohna',
      tagline: 'Where the Aravallis meet Gurugram’s next growth chapter',
      summary:
        'Sohna sits at the southern edge of Gurugram along the Aravalli foothills. It has a growing mix of group housing, independent floors, plotted developments and neighbourhood commercial projects.',
      highlights: ['Aravalli foothills setting', 'Road links to Gurugram via Sohna Road', 'Residential, plotted and commercial projects', 'Propzar office located in Sector 36, Sohna'],
      faqs: [
        { question: 'What kind of properties are available in Sohna?', answer: 'Sohna has apartments in gated communities, independent floors, residential plots and commercial units such as shops and SCO plots. Our current listings show what is available right now.' },
        { question: 'Can Propzar arrange a site visit in Sohna?', answer: 'Yes. Share your requirement and preferred time and our consultant will plan site visits to shortlisted projects with you.' },
      ],
    },
    {
      name: 'South of Gurugram',
      slug: 'south-of-gurugram',
      tagline: 'The corridor connecting Gurugram to Sohna',
      summary:
        'South of Gurugram covers the sectors and growth corridor between Gurugram and Sohna, home to newer residential and commercial developments.',
      highlights: ['Newer sectors and developments', 'Mix of residential and commercial projects', 'Between Gurugram city and Sohna'],
      faqs: [{ question: 'Which areas do you cover in South of Gurugram?', answer: 'We focus on the sectors along the Gurugram–Sohna corridor. Tell us your preferred sector and we will share relevant options.' }],
    },
    {
      name: 'Sohna Road',
      slug: 'sohna-road',
      tagline: 'An established residential and commercial stretch',
      summary: 'Sohna Road is a well-known corridor in Gurugram with residential societies, offices and retail destinations along its length.',
      highlights: ['Established residential societies', 'Offices and retail along the corridor', 'Connects central Gurugram towards Sohna'],
      faqs: [],
    },
  ];
  for (const [i, l] of locations.entries()) await upsert(Location, { slug: l.slug }, { ...l, city: 'Gurugram', state: 'Haryana', sortOrder: i, published: true, showOnHome: true });
  console.log('✔ Locations');

  /* ---------------- blog categories ---------------- */
  const blogCats = [
    { name: 'Buyer Guides', slug: 'buyer-guides', description: 'Step-by-step help for first-time and experienced property buyers.' },
    { name: 'Gurugram Market', slug: 'gurugram-market', description: 'Market updates and neighbourhood insights from Gurugram and Delhi NCR.' },
    { name: 'Commercial Property', slug: 'commercial-property', description: 'Guides for shops, offices and commercial investments.' },
    { name: 'Home Loans & Documentation', slug: 'home-loans-documentation', description: 'Understanding loans, paperwork and the buying process.' },
  ];
  for (const [i, c] of blogCats.entries()) await upsert(BlogCategory, { slug: c.slug }, { ...c, sortOrder: i });
  console.log('✔ Blog categories');

  /* ---------------- website settings ---------------- */
  if (!(await WebsiteSettings.exists({ key: 'main' }))) {
    await WebsiteSettings.create({
      key: 'main',
      siteName: 'Propzar Realtors',
      tagline: 'Property consultants in Sohna, South of Gurugram',
      establishedYear: 2022,
      contact: {
        person: 'Altaf Ahmed',
        phone: '+91 7027995005',
        whatsapp: '917027995005',
        whatsappMessage: 'Hello Propzar Realtors, I would like to know more about properties in Sohna.',
        email: 'info@propzarrealtors.com',
        address: ADDRESS,
        streetAddress: 'LGF-11B, Signum Plaza-2, Signature Global Park 2&3, Sector-36 Sohna, Dhunela',
        locality: 'Sohna',
        city: 'Gurugram',
        region: 'Haryana',
        postalCode: '122103',
        country: 'IN',
        // Replace with the exact embed link from Google Maps → Share → Embed a map for pin-perfect accuracy
        mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent('Signum Plaza 2, Signature Global Park, Sector 36, Sohna, Gurugram, Haryana 122103')}&output=embed`,
        directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Propzar Realtors, Signum Plaza-2, Sector 36, Sohna, Gurugram 122103')}`,
        googleBusinessUrl: 'https://share.google/gZdBaSVdFrDvlYVVr',
      },
      businessHours: { mode: 'hidden', note: 'Please call ahead to schedule a meeting or site visit.', schedule: [] },
      social: {},
      hero: {
        eyebrow: 'Property consultants · Sohna, South of Gurugram',
        heading: 'Find the right address in Sohna, with people who know it.',
        description:
          'Propzar Realtors helps you discover residential and commercial properties across Sohna and South of Gurugram — with honest guidance, curated options and site visits planned around you.',
        images: [],
        primaryCta: { label: 'Explore properties', href: '/properties' },
        secondaryCta: { label: 'Talk to a consultant', href: '/contact' },
      },
      about: {
        eyebrow: 'About Propzar Realtors',
        heading: 'A Sohna-based property consultancy, built on clear advice.',
        intro:
          'Propzar Realtors was established in 2022 in Sohna, Gurugram. We work with home buyers and investors who want local insight and a straightforward process when choosing property in Sohna and South of Gurugram.',
        body:
          '<p>From our office at Signum Plaza-2 in Sector 36, Sohna, we help clients understand their options, compare projects and plan site visits. We believe a property decision deserves patience, clear information and a consultant who listens before suggesting anything.</p>',
        philosophy: 'Listen first, recommend second. Every client’s budget, timeline and priorities are different — our shortlists reflect that.',
        mission: 'To make property buying in Sohna and South of Gurugram clearer and more comfortable through local knowledge and transparent communication.',
        vision: 'To be the property consultant people in Sohna recommend to their family and friends.',
        values: [
          { title: 'Clarity', text: 'We share what we know, say what we don’t, and help you ask the right questions.' },
          { title: 'Respect for your time', text: 'Focused shortlists and planned site visits instead of endless calls.' },
          { title: 'Local focus', text: 'We concentrate on Sohna and South of Gurugram so our guidance stays relevant.' },
          { title: 'Long-term relationships', text: 'We want you to come back to us for your next property decision too.' },
        ],
        journey: [{ year: '2022', title: 'Propzar Realtors established', text: 'Started our consultancy in Sohna, Gurugram.' }],
      },
      whyChoose: {
        heading: 'Why clients choose Propzar Realtors',
        intro: 'A consultant who knows the neighbourhood makes the search simpler.',
        items: [
          { title: 'Personalised consultation', text: 'We start with your budget, purpose and timeline, then shortlist accordingly.' },
          { title: 'Local market knowledge', text: 'Based in Sohna, we focus on Sohna and South of Gurugram.' },
          { title: 'Transparent communication', text: 'Clear information about each option, and honest answers to your questions.' },
          { title: 'Property search assistance', text: 'Residential or commercial — we help you compare projects side by side.' },
          { title: 'End-to-end buying support', text: 'From the first call to site visits and the enquiry and booking process.' },
        ],
      },
      process: {
        heading: 'How we help you',
        intro: 'A simple, guided path from first conversation to the right property.',
        steps: [
          { title: 'Understand your requirement', text: 'Budget, location preference, property type and timeline.' },
          { title: 'Discover suitable properties', text: 'A focused shortlist from current options that fit your brief.' },
          { title: 'Arrange site visits', text: 'Visits planned at times that suit you.' },
          { title: 'Assist with selection', text: 'Compare layouts, locations and payment plans with you.' },
          { title: 'Support the buying process', text: 'Help coordinating the enquiry, booking and next steps.' },
        ],
      },
      services: {
        heading: 'Our services',
        intro: 'Consultation-led support for buying residential and commercial property in Sohna and South of Gurugram.',
        items: [
          { title: 'Residential Property Consultation', summary: 'Apartments, independent floors, villas and residential plots matched to your family’s needs.', points: ['Requirement discussion', 'Curated shortlists', 'Project comparisons'] },
          { title: 'Commercial Property Consultation', summary: 'Shops, SCO units, office spaces and commercial plots for business use or investment.', points: ['Use-case focused options', 'Location and frontage guidance', 'Developer project information'] },
          { title: 'Property Buying Assistance', summary: 'Support through the steps between choosing a property and completing your booking.', points: ['Coordination with developers', 'Clarity on payment plans', 'Document checklist guidance'] },
          { title: 'Property Investment Consultation', summary: 'Discuss investment goals and explore options that fit your horizon and budget.', points: ['Goal-based shortlisting', 'Market information as available', 'No guaranteed-return claims — just honest discussion'] },
          { title: 'Site Visit Assistance', summary: 'Planned visits to shortlisted projects so you can evaluate them in person.', points: ['Scheduling around you', 'Multiple projects in one trip', 'Post-visit discussion'] },
        ],
      },
      homepage: {
        featuredHeading: 'Featured properties',
        featuredIntro: 'Selected residential and commercial opportunities in Sohna and South of Gurugram.',
        categoriesHeading: 'Explore by property type',
        locationsHeading: 'Explore locations',
        testimonialsHeading: 'What our clients say',
        insightsHeading: 'Real estate insights',
        showTestimonials: true,
        showInsights: true,
      },
      cta: {
        heading: 'Looking for property in Sohna?',
        text: 'Tell us what you’re looking for. A Propzar consultant will call you back with options that fit.',
        primaryLabel: 'Send an enquiry',
        secondaryLabel: 'Call now',
      },
      footer: {
        about: 'Propzar Realtors is a property consultancy based in Sohna, Gurugram, helping clients find residential and commercial property in Sohna and South of Gurugram since 2022.',
        copyright: '© {year} Propzar Realtors. All rights reserved.',
      },
      legal: {
        disclaimer:
          'Property information on this website is provided for general guidance and is based on details shared by developers and owners. Prices, availability, specifications and approvals are subject to change. Please verify all details, including RERA registration where applicable, before making a decision.',
        privacyHtml:
          '<h2>Privacy Policy</h2><p><em>Draft – please review with your legal adviser before publishing.</em></p><p>Propzar Realtors (“we”, “us”) collects the information you share through our enquiry forms — such as your name, phone number, email address and message — only to respond to your property enquiry.</p><h3>How we use your information</h3><ul><li>To contact you about your enquiry and share relevant property options.</li><li>To arrange site visits you request.</li><li>To improve our website and services.</li></ul><h3>Sharing</h3><p>We do not sell your personal information. We may share your requirement with a developer or property owner only to progress an enquiry you have made.</p><h3>Your choices</h3><p>You can ask us to update or delete your information at any time by emailing info@propzarrealtors.com.</p><h3>Contact</h3><p>Propzar Realtors, LGF-11B, Signum Plaza-2, Sector-36 Sohna, Gurugram, Haryana – 122103. Email: info@propzarrealtors.com</p>',
        termsHtml:
          '<h2>Terms &amp; Conditions</h2><p><em>Draft – please review with your legal adviser before publishing.</em></p><p>By using this website you agree to these terms.</p><h3>Information on this website</h3><p>Property details, images, prices and specifications are indicative and provided by developers or owners. They may change without notice and do not constitute an offer or contract. Please verify all details independently before making any decision.</p><h3>No guarantees</h3><p>We do not guarantee returns, appreciation or approvals for any property.</p><h3>Intellectual property</h3><p>Website content and branding belong to Propzar Realtors unless stated otherwise.</p><h3>Contact</h3><p>For questions about these terms, email info@propzarrealtors.com.</p>',
      },
      analytics: {},
    });
    console.log('✔ Website settings');
  } else console.log('• Website settings already exist');

  /* ---------------- SEO settings ---------------- */
  if (!(await SEOSettings.exists({ key: 'main' }))) {
    await SEOSettings.create({
      key: 'main',
      siteUrl: process.env.SITE_URL || 'https://www.propzarrealtors.com',
      siteTitle: 'Propzar Realtors – Property Dealers in Sohna, Gurugram',
      titleTemplate: '%s | Propzar Realtors',
      defaultDescription:
        'Propzar Realtors – property dealers and real estate consultants in Sohna, Gurugram. Explore residential and commercial properties in Sohna and South of Gurugram.',
      defaultKeywords: 'property dealers in sohna, real estate consultant in sohna, properties in sohna, south of gurugram property',
      robots: { index: true, follow: true, disallow: ['/admin', '/api'] },
      pages: {
        home: {
          title: 'Property Dealers in Sohna | Propzar Realtors, Gurugram',
          description: 'Looking for trusted property dealers in Sohna? Propzar Realtors helps you find residential and commercial properties in Sohna and South of Gurugram. Call +91 7027995005.',
        },
        about: { title: 'About Us – Real Estate Consultant in Sohna', description: 'Propzar Realtors is a Sohna-based real estate consultancy established in 2022, helping buyers and investors across South of Gurugram.' },
        properties: { title: 'Properties for Sale in Sohna & South Gurugram', description: 'Browse apartments, independent floors, plots and commercial properties for sale in Sohna and South of Gurugram.' },
        services: { title: 'Real Estate Services in Sohna', description: 'Residential and commercial property consultation, buying assistance, investment consultation and site visits in Sohna.' },
        contact: { title: 'Contact Propzar Realtors – Sohna, Gurugram', description: 'Visit Propzar Realtors at Signum Plaza-2, Sector 36, Sohna or call +91 7027995005 to discuss your property requirement.' },
        blog: { title: 'Real Estate Insights – Sohna & South Gurugram', description: 'Buyer guides and property insights for Sohna and South of Gurugram from Propzar Realtors.' },
        locations: { title: 'Locations We Cover – Sohna & South Gurugram', description: 'Explore properties by location across Sohna, Sohna Road and South of Gurugram.' },
      },
    });
    console.log('✔ SEO settings');
  } else console.log('• SEO settings already exist');

  /* ---------------- landing pages ---------------- */
  // Gurugram keyword pages (see scripts/data/branding.js)
  const landing = LANDING_PAGES;
  for (const [i, p] of landing.entries()) await upsert(LandingPage, { slug: p.slug }, { ...p, sortOrder: i, published: true });
  console.log('✔ Landing pages');

  /* ---------------- Gurugram & Delhi NCR positioning (hero, copy, SEO, location order) ---------------- */
  await applyBranding({ keepDemo: true });

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
