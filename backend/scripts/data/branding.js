/**
 * Site-wide positioning: Gurugram & Delhi NCR real estate consultants (not Sohna-only).
 * Used by `npm run seed` (fresh installs) and `npm run rebrand` (existing databases).
 * The office address stays as-is – it is the real registered address.
 */
const U = (id, w = 2000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const img = (id, alt) => ({ url: U(id), alt });

// Free Unsplash photos of high-rise residential and commercial towers (no villas / bungalows).
// Replace with real project renders from developers you work with: Admin → Website content → Hero slider.
const PHOTO = {
  towers: 'photo-1574362848149-11496d93a7c7',
  apartments: 'photo-1545324418-cc1a3fa10c00',
  facade: 'photo-1460317442991-0ec209397118',
  glassTower: 'photo-1486406146926-c627a92ad1ab',
};

const HERO_SLIDES = [
  {
    image: img(PHOTO.towers, 'High-rise residential towers in Gurugram'),
    eyebrow: 'Real estate consultants · Gurugram & Delhi NCR',
    heading: 'Find your dream address in Gurugram',
    highlight: 'dream address',
    description: 'Luxury, affordable and commercial projects from leading developers – Dwarka Expressway, Golf Course Extension Road, New Gurgaon and beyond.',
    ctaLabel: 'Explore projects',
    ctaHref: '/projects/luxury',
  },
  {
    image: img(PHOTO.apartments, 'Modern apartment building with balconies'),
    eyebrow: 'Affordable housing',
    heading: 'Affordable homes on Dwarka Expressway & New Gurgaon',
    highlight: 'Affordable homes',
    description: 'Haryana Affordable Housing Policy projects with fixed carpet areas and easy instalment plans.',
    ctaLabel: 'View affordable projects',
    ctaHref: '/projects/affordable',
  },
  {
    image: img(PHOTO.glassTower, 'Glass commercial tower'),
    eyebrow: 'Commercial',
    heading: 'Retail, SCO & office spaces that work for you',
    highlight: 'work for you',
    description: 'High-street retail, food courts and SCO plots across Gurugram and Delhi NCR.',
    ctaLabel: 'Commercial projects',
    ctaHref: '/projects/commercial',
  },
  {
    image: img(PHOTO.facade, 'Premium high-rise apartments'),
    eyebrow: 'Luxury living',
    heading: 'Premium high-rise living on Golf Course Extension Road',
    highlight: 'high-rise living',
    description: '3 & 4 BHK residences and penthouses from Gurugram’s most trusted developers.',
    ctaLabel: 'View luxury projects',
    ctaHref: '/projects/luxury/golf-course-extension-road',
  },
];

/** Website-settings fields (dot paths) that carry positioning copy */
const WEBSITE = {
  tagline: 'Real estate consultants in Gurugram & Delhi NCR',
  'contact.whatsappMessage': 'Hello Propzar Realtors, I would like to know more about properties in Gurugram.',
  'hero.eyebrow': HERO_SLIDES[0].eyebrow,
  'hero.heading': 'Find your *dream address* in Gurugram',
  'hero.description': HERO_SLIDES[0].description,
  'about.heading': 'A Gurugram property consultancy, built on clear advice.',
  'about.intro':
    'Propzar Realtors was established in 2022 to help home buyers and investors choose residential and commercial property across Gurugram and Delhi NCR – with clear advice and a straightforward process.',
  'about.body':
    '<p>We help clients understand their options across Gurugram’s key corridors – Dwarka Expressway, Golf Course Extension Road, New Gurgaon, the Southern Peripheral Road and Delhi NCR – compare projects from leading developers and plan site visits.</p><p>We believe a property decision deserves patience, clear information and a consultant who listens before suggesting. That is why every shortlist starts with your budget, purpose and timeline – never with what we need to sell.</p>',
  'about.mission': 'To make buying property in Gurugram and Delhi NCR clearer and more comfortable through market knowledge and transparent communication.',
  'about.vision': 'To be the property consultant people recommend to their family and friends.',
  'about.values': [
    { title: 'Clarity', text: 'We share what we know, say what we don’t, and help you ask the right questions.' },
    { title: 'Respect for your time', text: 'Focused shortlists and planned site visits instead of endless calls.' },
    { title: 'Market focus', text: 'We track projects across Gurugram’s growth corridors so our guidance stays relevant.' },
    { title: 'Long-term relationships', text: 'We want you to come back to us for your next property decision too.' },
  ],
  'about.journey': [{ year: '2022', title: 'Propzar Realtors established', text: 'Started our real estate consultancy in Gurugram.' }],
  'whyChoose.items': [
    { title: 'Personalised consultation', text: 'We start with your budget, purpose and timeline, then shortlist accordingly.' },
    { title: 'Market knowledge', text: 'Projects across Dwarka Expressway, Golf Course Extension Road, New Gurgaon, SPR and Delhi NCR.' },
    { title: 'Transparent communication', text: 'Clear information about each option, and honest answers to your questions.' },
    { title: 'Property search assistance', text: 'Residential or commercial – we help you compare projects side by side.' },
    { title: 'End-to-end buying support', text: 'From the first call to site visits, booking and registry.' },
  ],
  'services.intro': 'Consultation-led support for buying residential and commercial property in Gurugram and Delhi NCR.',
  'services.items': [
    { title: 'Residential Property Consultation', summary: 'Luxury apartments, affordable housing, builder floors and residential plots matched to your family’s needs.', points: ['Requirement discussion', 'Curated shortlists', 'Project comparisons'] },
    { title: 'Commercial Property Consultation', summary: 'Retail shops, food courts, SCO plots and office spaces for business use or investment.', points: ['Use-case focused options', 'Location and frontage guidance', 'Developer project information'] },
    { title: 'Property Buying Assistance', summary: 'Support through the steps between choosing a property and completing your booking.', points: ['Coordination with developers', 'Clarity on payment plans', 'Document checklist guidance'] },
    { title: 'Property Investment Consultation', summary: 'Discuss investment goals and explore options that fit your horizon and budget.', points: ['Goal-based shortlisting', 'Market information as available', 'No guaranteed-return claims – just honest information'] },
    { title: 'Site Visit Assistance', summary: 'Planned visits to shortlisted projects so you can evaluate them in person.', points: ['Scheduling around you', 'Multiple projects in one trip', 'Post-visit discussion'] },
  ],
  'homepage.featuredHeading': 'Propzar *featured* projects',
  'homepage.featuredIntro': 'Selected luxury, affordable and commercial projects across Gurugram and Delhi NCR.',
  'homepage.locationsHeading': 'The best *neighbourhoods* in Gurugram',
  'cta.heading': 'Looking for property in *Gurugram*?',
  'footer.about': 'Propzar Realtors is a real estate consultancy helping clients find residential and commercial property across Gurugram and Delhi NCR since 2022.',
};

const SEO = {
  siteTitle: 'Propzar Realtors – Real Estate Consultants in Gurugram',
  defaultDescription:
    'Propzar Realtors – real estate consultants in Gurugram. Luxury, affordable housing, commercial projects, gated plots and builder floors across Gurugram and Delhi NCR.',
  defaultKeywords:
    'property dealers in gurgaon, real estate consultants gurgaon, new projects in gurgaon, affordable housing gurgaon, commercial property gurgaon, plots in gurgaon, dwarka expressway projects',
  'pages.home': {
    title: 'Real Estate Consultants in Gurugram | Propzar Realtors',
    description: 'New launch, luxury, affordable and commercial projects in Gurugram and Delhi NCR – price lists, site visits and home-loan help from Propzar Realtors. Call +91 7027995005.',
  },
  'pages.about': { title: 'About Us – Real Estate Consultants in Gurugram', description: 'Propzar Realtors is a Gurugram real estate consultancy established in 2022, helping buyers and investors across Gurugram and Delhi NCR.' },
  'pages.properties': { title: 'Properties for Sale in Gurugram & Delhi NCR', description: 'Browse luxury apartments, affordable housing, builder floors, plots and commercial projects for sale in Gurugram and Delhi NCR.' },
  'pages.services': { title: 'Real Estate Services in Gurugram', description: 'Residential and commercial property consultation, buying assistance, home loans and site visits in Gurugram.' },
  'pages.contact': { title: 'Contact Propzar Realtors – Gurugram', description: 'Call +91 7027995005 or send your requirement to Propzar Realtors for projects across Gurugram and Delhi NCR.' },
  'pages.blog': { title: 'Real Estate Insights – Gurugram & Delhi NCR', description: 'Buyer guides and property market insights for Gurugram and Delhi NCR from Propzar Realtors.' },
  'pages.locations': { title: 'Locations We Cover – Gurugram & Delhi NCR', description: 'Explore projects by location: Dwarka Expressway, Golf Course Extension Road, New Gurgaon, SPR, Sohna Road and more.' },
};

/** Base locations (fresh installs). Market-project import adds the rest. */
const LOCATION_ORDER = [
  'dwarka-expressway', 'golf-course-extension-road', 'new-gurgaon', 'southern-peripheral-road', 'golf-course-road',
  'sohna-road', 'central-gurugram', 'sohna', 'new-delhi', 'faridabad', 'ghaziabad',
];

/** Landing pages that replace the old Sohna keyword pages */
const LANDING_PAGES = [
  {
    slug: 'property-dealers-in-gurgaon',
    eyebrow: 'Gurugram',
    heading: 'Property Dealers in Gurgaon',
    intro: 'Looking for a property consultant in Gurgaon you can talk to openly? Propzar Realtors helps buyers and investors choose the right project across Gurugram and Delhi NCR.',
    content:
      '<h2>A consultant, not just a listing</h2><p>Choosing a property dealer is really choosing who you trust with one of your biggest decisions. We start with your budget, purpose and timeline, shortlist projects that genuinely fit, and plan site visits around you.</p><h2>What we cover</h2><p>Luxury apartments, affordable housing, builder floors, gated plots and commercial spaces – on Dwarka Expressway, Golf Course Extension Road, New Gurgaon, the Southern Peripheral Road, Sohna Road and in Delhi NCR.</p>',
    highlights: [
      { title: 'All of Gurugram', text: 'Every major corridor, one team.' },
      { title: 'Since 2022', text: 'A focused real estate consultancy.' },
      { title: 'Residential & commercial', text: 'Homes, plots, retail and SCO.' },
    ],
    faqs: [
      { question: 'Do you charge buyers for new projects?', answer: 'For primary developer projects we are paid by the developer. Any charges for resale or rental deals are explained in writing before you proceed.' },
      { question: 'How do I start?', answer: 'Call +91 7027995005, send a WhatsApp message or fill the enquiry form with your budget and preferred property type.' },
    ],
    filter: { segment: '' },
    relatedLinks: [
      { label: 'Luxury projects', href: '/projects/luxury' },
      { label: 'Affordable housing', href: '/projects/affordable' },
      { label: 'Commercial projects', href: '/projects/commercial' },
      { label: 'Plots in Gurgaon', href: '/projects/plots' },
    ],
    seo: { title: 'Property Dealers in Gurgaon – Propzar Realtors', description: 'Property dealers in Gurgaon: luxury, affordable, commercial and plotted projects across Gurugram & Delhi NCR. Site visits and home-loan help. Call +91 7027995005.' },
  },
  {
    slug: 'new-projects-in-gurgaon',
    eyebrow: 'New launches',
    heading: 'New Projects in Gurgaon',
    intro: 'New launch and under-construction residential projects across Gurugram from leading developers – with configurations, sizes and indicative prices.',
    content:
      '<h2>Buying a new project</h2><p>Check the RERA registration, the possession timeline and the developer’s delivery record before booking. We share the current price list, payment plan and floor plans, and arrange visits to the site and sample flat.</p>',
    highlights: [
      { title: 'RERA-first', text: 'We check registration before you book.' },
      { title: 'Price lists', text: 'Latest cost sheets on request.' },
      { title: 'Loan help', text: 'Eligibility and lender introductions.' },
    ],
    faqs: [{ question: 'Are the prices on your site final?', answer: 'No – they are indicative. Developers revise prices frequently; ask us for the current cost sheet.' }],
    filter: { segment: 'residential' },
    relatedLinks: [
      { label: 'Projects on Dwarka Expressway', href: '/projects/luxury/dwarka-expressway' },
      { label: 'Projects on Golf Course Extension Road', href: '/projects/luxury/golf-course-extension-road' },
      { label: 'Projects in New Gurgaon', href: '/projects/luxury/new-gurgaon' },
    ],
    seo: { title: 'New Projects in Gurgaon – New Launch Residential Projects', description: 'New launch residential projects in Gurgaon: configurations, sizes, indicative prices and RERA details. Enquire with Propzar Realtors.' },
  },
];

const OLD_LANDING_SLUGS = ['property-dealers-in-sohna', 'properties-in-sohna', 'residential-properties-in-sohna', 'commercial-properties-in-sohna', 'plots-in-sohna', 'properties-in-south-gurgaon'];

module.exports = { HERO_SLIDES, WEBSITE, SEO, LOCATION_ORDER, LANDING_PAGES, OLD_LANDING_SLUGS, PHOTO, img };
