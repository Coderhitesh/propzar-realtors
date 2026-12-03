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
    { name: 'Sohna Market', slug: 'sohna-market', description: 'Neighbourhood insights and updates from Sohna and South Gurugram.' },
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
  const [sohna, southGgn] = await Promise.all([Location.findOne({ slug: 'sohna' }), Location.findOne({ slug: 'south-of-gurugram' })]);
  const plots = await PropertyCategory.findOne({ slug: 'plots' });

  const landing = [
    {
      slug: 'property-dealers-in-sohna',
      eyebrow: 'Sohna, Gurugram',
      heading: 'Property Dealers in Sohna',
      intro:
        'Searching for a property dealer in Sohna you can talk to openly? Propzar Realtors is a Sohna-based real estate consultancy with an office in Sector 36, helping buyers and investors since 2022.',
      content:
        '<h2>A local property consultant, not just a listing</h2><p>Choosing a property dealer is really choosing who you trust with one of your biggest decisions. Our approach is simple: understand your requirement properly, share options that genuinely fit, and be clear about what each project offers.</p><h2>What we help with</h2><ul><li>Apartments, independent floors and villas in Sohna</li><li>Residential and commercial plots</li><li>Shops, SCO units and office spaces</li><li>Site visits planned around your schedule</li></ul><h2>Visit our office</h2><p>Meet us at LGF-11B, Signum Plaza-2, Signature Global Park 2&amp;3, Sector-36 Sohna. Call ahead on +91 7027995005 so a consultant is available for you.</p>',
      highlights: [
        { title: 'Based in Sohna', text: 'Our office is in Sector 36, Sohna.' },
        { title: 'Since 2022', text: 'A focused local consultancy.' },
        { title: 'Residential & commercial', text: 'One team for both.' },
      ],
      faqs: [
        { question: 'Why work with a local property dealer in Sohna?', answer: 'A local consultant can help you compare projects, sectors and connectivity in context, and can arrange site visits easily.' },
        { question: 'Do you charge buyers for consultation?', answer: 'Please speak with our team about the specific property — we explain any applicable charges clearly before you proceed.' },
        { question: 'How do I start?', answer: 'Call +91 7027995005, send a WhatsApp message or fill the enquiry form. Share your budget and preferred property type and we’ll take it from there.' },
      ],
      filter: { segment: '', location: sohna?._id },
      relatedLinks: [
        { label: 'Residential properties in Sohna', href: '/residential-properties-in-sohna' },
        { label: 'Commercial properties in Sohna', href: '/commercial-properties-in-sohna' },
        { label: 'Plots in Sohna', href: '/plots-in-sohna' },
      ],
      seo: {
        title: 'Property Dealers in Sohna – Propzar Realtors',
        description: 'Propzar Realtors – property dealers in Sohna, Gurugram since 2022. Residential & commercial properties, site visits and buying support. Call +91 7027995005.',
      },
    },
    {
      slug: 'properties-in-sohna',
      eyebrow: 'Listings',
      heading: 'Properties in Sohna',
      intro: 'Explore current residential and commercial properties in Sohna — from apartments in gated communities to plots and retail spaces.',
      content:
        '<h2>Living and investing in Sohna</h2><p>Sohna sits at the foothills of the Aravallis, south of Gurugram city. Over recent years it has seen a steady mix of group housing, independent floors and plotted developments alongside neighbourhood commercial projects.</p><h2>Finding the right fit</h2><p>Every listing below can be discussed in detail with our consultants — floor plans, payment plans and site visit timings. If you don’t see exactly what you need, tell us your requirement and we’ll search for you.</p>',
      highlights: [
        { title: 'Apartments & floors', text: 'Homes for families and first-time buyers.' },
        { title: 'Plots', text: 'For those who prefer to build.' },
        { title: 'Commercial', text: 'Shops, SCOs and offices.' },
      ],
      faqs: [
        { question: 'Are the prices shown final?', answer: 'Prices shown are indicative as shared by the developer or owner and may change. Always confirm the latest price with us before deciding.' },
        { question: 'Can I see a property before deciding?', answer: 'Yes, we arrange site visits to the properties you shortlist.' },
      ],
      filter: { segment: '', location: sohna?._id },
      seo: { title: 'Properties in Sohna for Sale', description: 'Browse properties for sale in Sohna, Gurugram – apartments, floors, plots and commercial spaces. Enquire with Propzar Realtors for details and site visits.' },
    },
    {
      slug: 'residential-properties-in-sohna',
      eyebrow: 'Residential',
      heading: 'Residential Properties in Sohna',
      intro: 'Apartments, independent floors, villas and residential plots in Sohna — curated for families, first-time buyers and upgraders.',
      content:
        '<h2>Choosing a home in Sohna</h2><p>Start with how you’ll live: daily commute, schools and healthcare nearby, the size of home you need now and in five years. We help you weigh these against budget and possession timelines.</p><h2>Questions worth asking</h2><ul><li>What is the expected possession date?</li><li>What does the payment plan look like?</li><li>Is the project RERA registered? (Always verify on the HRERA website.)</li></ul>',
      faqs: [
        { question: 'Which residential property types do you deal in?', answer: 'Apartments, independent/builder floors, villas and residential plots in Sohna and South of Gurugram.' },
        { question: 'Can you help first-time buyers?', answer: 'Yes. We walk first-time buyers through each step and help you understand documents and payment plans.' },
      ],
      filter: { segment: 'residential', location: sohna?._id },
      seo: { title: 'Residential Properties in Sohna – Apartments, Floors & Villas', description: 'Find residential properties in Sohna: apartments, independent floors, villas and plots. Personalised shortlists and site visits by Propzar Realtors.' },
    },
    {
      slug: 'commercial-properties-in-sohna',
      eyebrow: 'Commercial',
      heading: 'Commercial Properties in Sohna',
      intro: 'Shops, SCO units, office spaces and commercial plots in Sohna for business owners and investors.',
      content:
        '<h2>Commercial property, chosen for its use</h2><p>The right commercial unit depends on what it needs to do — footfall for retail, visibility for a showroom, or a quiet workspace for an office. We help you match location, frontage and size to the purpose.</p><h2>Before you commit</h2><p>Review the developer’s approvals, expected handover, maintenance charges and permitted use. We help you gather the information needed to compare fairly.</p>',
      faqs: [
        { question: 'Do you deal in SCO plots in Sohna?', answer: 'Where SCO inventory is available we include it in our listings. Contact us for the current options.' },
        { question: 'Do you offer guaranteed rental returns?', answer: 'No. We don’t promise returns. Some developers may offer schemes — we help you understand their terms clearly.' },
      ],
      filter: { segment: 'commercial', location: sohna?._id },
      seo: { title: 'Commercial Properties in Sohna – Shops, SCO & Offices', description: 'Explore commercial properties in Sohna: shops, SCO units, office spaces and commercial plots. Talk to Propzar Realtors for options and site visits.' },
    },
    {
      slug: 'plots-in-sohna',
      eyebrow: 'Plots',
      heading: 'Plots in Sohna',
      intro: 'Residential and commercial plots in Sohna for buyers who want the freedom to build on their own terms.',
      content:
        '<h2>Why buyers look at plots</h2><p>Plots offer flexibility on design and timeline. In plotted developments, also look at the layout plan, road widths, provision for utilities and the developer’s track record.</p><h2>Due diligence checklist</h2><ul><li>Title and ownership documents</li><li>Licence / approvals for the colony</li><li>RERA registration where applicable</li><li>Development status of roads, water and power</li></ul><p>We help you gather these details from the developer for each option you shortlist.</p>',
      faqs: [
        { question: 'Are plots in Sohna residential or commercial?', answer: 'Both are available depending on the project. Filter our listings or tell us which you need.' },
        { question: 'Can I build immediately after buying a plot?', answer: 'This depends on the colony’s development status and approvals. We help you check this for each option.' },
      ],
      filter: { segment: '', location: sohna?._id, category: plots?._id },
      seo: { title: 'Plots in Sohna – Residential & Commercial Plots', description: 'Looking for plots in Sohna? Explore residential and commercial plots with Propzar Realtors. Get layout details, approvals info and site visits.' },
    },
    {
      slug: 'properties-in-south-gurgaon',
      eyebrow: 'South of Gurugram',
      heading: 'Properties in South Gurgaon',
      intro: 'Residential and commercial properties across the South of Gurugram corridor, from the Sohna Road belt to the newer sectors near Sohna.',
      content:
        '<h2>Understanding South of Gurugram</h2><p>South of Gurugram broadly refers to the sectors between Gurugram city and Sohna. It combines established stretches along Sohna Road with newer sectors that have seen fresh residential and commercial launches.</p><h2>How we help</h2><p>We compare options across sectors so you can see the trade-offs between connectivity, price and possession timelines.</p>',
      faqs: [
        { question: 'What is the difference between Sohna Road and Sohna?', answer: 'Sohna Road is the corridor running from central Gurugram towards Sohna, while Sohna is the town and the sectors around it further south.' },
        { question: 'Do you cover sectors outside Sohna?', answer: 'Yes, we cover South of Gurugram broadly. Share your preferred sectors and we’ll suggest relevant properties.' },
      ],
      filter: { segment: '', location: southGgn?._id },
      relatedLinks: [{ label: 'Properties in Sohna', href: '/properties-in-sohna' }],
      seo: { title: 'Properties in South Gurgaon – Real Estate in South of Gurugram', description: 'Explore real estate in South Gurgaon: residential and commercial properties between Sohna Road and Sohna. Expert guidance from Propzar Realtors.' },
    },
  ];
  for (const [i, p] of landing.entries()) await upsert(LandingPage, { slug: p.slug }, { ...p, sortOrder: i, published: true });
  console.log('✔ Landing pages');

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
