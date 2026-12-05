/** Project types – mirror the backend `Property.projectType` enum */
export const PROJECT_TYPES = [
  {
    key: 'luxury',
    label: 'Luxury Projects',
    short: 'Luxury',
    title: 'Luxury Residential Projects in Gurugram',
    intro: 'Premium high-rise apartments and penthouses across Dwarka Expressway, Golf Course Extension Road, New Gurgaon and Delhi NCR.',
  },
  {
    key: 'affordable',
    label: 'Affordable Housing',
    short: 'Affordable',
    title: 'Affordable Housing Projects in Gurugram',
    intro: 'Haryana Affordable Housing Policy projects and compact homes for first-time buyers across New Gurgaon and Dwarka Expressway.',
  },
  {
    key: 'plots',
    label: 'Gated Plots',
    short: 'Plots',
    title: 'Plots for Sale in Gurugram',
    intro: 'Residential plots in licensed, gated townships – build your own home on Dwarka Expressway, SPR and South Gurugram.',
  },
  {
    key: 'builder-floors',
    label: 'Builder Floors',
    short: 'Builder Floors',
    title: 'Builder Floors in Gurugram',
    intro: 'Low-rise independent floors with a private, community feel – developer projects and resale options on request.',
  },
  {
    key: 'commercial',
    label: 'Commercial Projects',
    short: 'Commercial',
    title: 'Commercial Projects in Gurugram & Delhi NCR',
    intro: 'Retail shops, food courts, SCO plots and office spaces in high-street and mixed-use developments.',
  },
];
export const PROJECT_TYPE = Object.fromEntries(PROJECT_TYPES.map((t) => [t.key, t]));
export const projectHref = (type, location) => `/projects/${type}${location ? `/${location}` : ''}`;

export const CALCULATORS = [
  { slug: 'emi-calculator', label: 'EMI Calculator', text: 'Monthly instalment, total interest and payment split for any home loan.' },
  { slug: 'loan-eligibility-calculator', label: 'Eligibility Calculator', text: 'How much you can borrow based on income, existing EMIs and age.' },
  { slug: 'amortization-schedule', label: 'Amortization Schedule', text: 'Month-by-month and year-by-year principal, interest and balance.' },
  { slug: 'stamp-duty-calculator', label: 'Stamp Duty Calculator', text: 'Haryana stamp duty and registration fee for male, female and joint buyers.' },
  { slug: 'balance-transfer-calculator', label: 'Balance Transfer Calculator', text: 'Savings from moving your home loan to a lower interest rate.' },
  { slug: 'area-converter', label: 'Area Converter', text: 'Convert between sq.ft., sq.yd., sq.m., acres, hectares, bigha and more.' },
];

export const GUIDES = [
  { href: '/home-loan', label: 'Home Loan' },
  { href: '/calculators', label: 'Property Calculators' },
  { href: '/nri-guide', label: 'NRI Guide' },
  { href: '/legal-and-tax', label: 'Legal & Tax' },
  { href: '/stamp-duty-and-registration', label: 'Stamp Duty & Registration' },
  { href: '/rera-guide', label: 'All about RERA' },
  { href: '/south-of-gurgaon', label: 'About South of Gurgaon' },
  { href: '/gurgaon-sector-guide', label: 'Gurgaon Sector Guide' },
  { href: '/faqs', label: 'FAQs' },
];

export const MENU = [
  { href: '/', label: 'Home' },
  {
    label: 'About Us',
    href: '/about',
    children: [
      { href: '/about', label: 'Company Overview' },
      { href: '/services', label: 'Our Services' },
      { href: '/awards', label: 'Awards & Recognition' },
      { href: '/director-message', label: 'Director’s Message' },
      { href: '/developers', label: 'Our Partners' },
    ],
  },
  {
    label: 'Projects',
    href: '/properties',
    children: [...PROJECT_TYPES.map((t) => ({ href: projectHref(t.key), label: t.label })), { href: '/properties', label: 'All Properties' }],
  },
  { label: 'Buyer Guide', href: '/home-loan', children: GUIDES },
  { href: '/careers', label: 'Careers' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact Us' },
];
