export const API_URL = (process.env.API_URL || 'https://api.propzaarrealtors.com').replace(/\/$/, '');
export const MEDIA_URL = (process.env.NEXT_PUBLIC_MEDIA_URL || process.env.API_URL || 'https://api.propzaarrealtors.com').replace(/\/$/, '');
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/**
 * Verified business details supplied by the owner.
 * Used ONLY as a fallback when the API is unreachable; the admin panel is the source of truth.
 */
export const FALLBACK_SITE = {
  siteName: 'Propzar Realtors',
  establishedYear: 2022,
  contact: {
    person: 'Altaf Ahmed',
    phone: '+91 7027995005',
    whatsapp: '917027995005',
    email: 'info@propzarrealtors.com',
    address: 'LGF-11B, Signum Plaza-2, Signature Global Park 2&3, Sector-36 Sohna, Dhunela, Sohna, Gurugram, Haryana – 122103, India',
    streetAddress: 'LGF-11B, Signum Plaza-2, Signature Global Park 2&3, Sector-36 Sohna, Dhunela',
    locality: 'Sohna',
    city: 'Gurugram',
    region: 'Haryana',
    postalCode: '122103',
    country: 'IN',
    googleBusinessUrl: 'https://share.google/gZdBaSVdFrDvlYVVr',
  },
  businessHours: { mode: 'hidden' },
  social: {},
  hero: {},
  about: {},
  whyChoose: {},
  process: {},
  services: {},
  homepage: {},
  cta: {},
  footer: {},
  legal: {},
  analytics: {},
};

export const FALLBACK_SEO = {
  siteUrl: SITE_URL,
  siteTitle: 'Propzar Realtors – Real Estate Consultants in Gurugram',
  titleTemplate: '%s | Propzar Realtors',
  defaultDescription: 'Real estate consultants in Gurugram & Delhi NCR – luxury, affordable, commercial and plotted projects.',
  robots: { index: true, follow: true, disallow: ['/admin', '/api'] },
  pages: {},
};

export const BUDGETS = [
  { value: '0-5000000', label: 'Under ₹50 Lakh' },
  { value: '5000000-10000000', label: '₹50 Lakh – ₹1 Cr' },
  { value: '10000000-20000000', label: '₹1 Cr – ₹2 Cr' },
  { value: '20000000-50000000', label: '₹2 Cr – ₹5 Cr' },
  { value: '50000000-0', label: 'Above ₹5 Cr' },
];

export const STATUS_LABELS = {
  available: 'Available',
  'new-launch': 'New Launch',
  'under-construction': 'Under Construction',
  'ready-to-move': 'Ready to Move',
  'limited-availability': 'Limited Availability',
  'sold-out': 'Sold Out',
};

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];
