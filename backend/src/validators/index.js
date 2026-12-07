const { z } = require('zod');
const { ROLES } = require('../config/roles');

/* ---------- primitives ---------- */
const s = (max = 200) => z.string().trim().max(max);
const os = (max = 200) => s(max).optional();
const num = z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().finite().min(0).optional());
const coord = z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().min(-180).max(180).optional());
const bool = z.preprocess((v) => (v === 'true' ? true : v === 'false' ? false : v), z.boolean().optional());
const objectId = z.preprocess(
  (v) => (v === '' || v === undefined ? null : v),
  z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid reference').nullable().optional()
);
const url = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v), 'Must be a URL or a site path')
  .optional();
const image = z.object({ url: s(1000), alt: os(200), width: num, height: num }).optional().nullable();
const images = z.array(z.object({ url: s(1000), alt: os(200), width: num, height: num })).max(40).optional();
const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens only')
  .optional()
  .or(z.literal(''));
const seo = z
  .object({ title: os(70), description: os(170), keywords: os(300), canonical: url, ogImage: url, noindex: bool })
  .optional();
const faqs = z.array(z.object({ question: s(300), answer: s(3000) })).max(40).optional();
const titledText = z.array(z.object({ title: os(120), text: os(1000) })).max(20).optional();
const cta = z.object({ label: os(60), href: os(300) }).optional();

/* ---------- auth ---------- */
const login = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email'), password: s(200).min(1, 'Password is required') });
const strongPassword = z
  .string()
  .min(10, 'Use at least 10 characters')
  .max(128)
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[0-9]/, 'Include a number');
const changePassword = z.object({ currentPassword: s(200).min(1), newPassword: strongPassword });
const profile = z.object({ name: s(80).min(2), phone: os(20), avatar: url });

/* ---------- admin users ---------- */
const adminCreate = z.object({
  name: s(80).min(2),
  email: z.string().trim().toLowerCase().email(),
  password: strongPassword,
  role: z.enum(ROLES),
  phone: os(20),
  active: bool,
});
const adminUpdate = adminCreate.partial().extend({ password: strongPassword.optional().or(z.literal('')) });

/* ---------- property ---------- */
const property = z.object({
  title: s(160).min(3, 'Title is required'),
  slug,
  projectName: os(120),
  developer: os(120),
  segment: z.enum(['residential', 'commercial']),
  projectType: z.enum(['', 'luxury', 'affordable', 'commercial', 'plots', 'builder-floors']).optional(),
  category: objectId,
  location: objectId,
  locality: os(160),
  address: os(300),
  shortDescription: os(400),
  description: z.string().max(60000).optional(),
  price: z.object({ min: num, max: num, display: os(80), onRequest: bool }).optional(),
  configurations: z.array(s(40)).max(20).optional(),
  area: z.object({ min: num, max: num, unit: os(20) }).optional(),
  specifications: z.array(z.object({ label: s(60), value: s(200) })).max(40).optional(),
  amenities: z.array(s(80)).max(80).optional(),
  highlights: z.array(s(200)).max(20).optional(),
  priceList: z.array(z.object({ type: s(80), size: os(80), price: os(80) })).max(40).optional(),
  banks: z.array(s(80)).max(30).optional(),
  images,
  floorPlans: z.array(z.object({ title: os(120), url: s(1000), alt: os(200) })).max(30).optional(),
  brochureUrl: url,
  videoUrl: url,
  projectDetails: z
    .object({ reraNumber: os(80), totalLandArea: os(80), towers: os(80), units: os(80), floors: os(80), launchDate: os(80), possession: os(80) })
    .optional(),
  locationInfo: z.string().max(20000).optional(),
  nearby: z.array(z.object({ name: s(120), distance: os(40) })).max(30).optional(),
  mapEmbedUrl: os(2000),
  geo: z.object({ lat: coord, lng: coord }).optional(),
  status: z.enum(['available', 'new-launch', 'under-construction', 'ready-to-move', 'limited-availability', 'sold-out']).optional(),
  isLuxury: bool,
  featured: bool,
  published: bool,
  sortOrder: z.coerce.number().int().optional(),
  seo,
});

/* ---------- taxonomy ---------- */
const propertyCategory = z.object({
  name: s(80).min(2),
  slug,
  segment: z.enum(['residential', 'commercial', 'both']).optional(),
  description: os(600),
  image,
  showOnHome: bool,
  sortOrder: z.coerce.number().int().optional(),
  published: bool,
});
const location = z.object({
  name: s(100).min(2),
  slug,
  city: os(80),
  state: os(80),
  tagline: os(160),
  summary: os(600),
  description: z.string().max(30000).optional(),
  image,
  highlights: z.array(s(200)).max(20).optional(),
  faqs,
  showOnHome: bool,
  sortOrder: z.coerce.number().int().optional(),
  published: bool,
  seo,
});
const blogCategory = z.object({ name: s(80).min(2), slug, description: os(400), sortOrder: z.coerce.number().int().optional(), seo });

/* ---------- blog ---------- */
const blog = z.object({
  title: s(180).min(3),
  slug,
  excerpt: os(400),
  content: z.string().max(200000).optional(),
  featuredImage: image,
  category: objectId,
  tags: z.array(s(40)).max(20).optional(),
  authorName: os(80),
  authorBio: os(400),
  status: z.enum(['draft', 'published']).optional(),
  publishedAt: z.coerce.date().optional().nullable(),
  featured: bool,
  seo,
});

/* ---------- testimonial ---------- */
const testimonial = z.object({
  name: s(80).min(2),
  designation: os(120),
  content: s(1200).min(10),
  photo: image,
  propertyName: os(120),
  source: os(60),
  published: bool,
  sortOrder: z.coerce.number().int().optional(),
});

/* ---------- landing page ---------- */
const landingPage = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug').max(120),
  eyebrow: os(80),
  heading: s(140).min(3),
  intro: os(600),
  content: z.string().max(60000).optional(),
  highlights: titledText,
  faqs,
  heroImage: image,
  filter: z
    .object({ segment: z.enum(['', 'residential', 'commercial']).optional(), category: objectId, location: objectId })
    .optional(),
  relatedLinks: z.array(z.object({ label: s(80), href: s(300) })).max(20).optional(),
  published: bool,
  sortOrder: z.coerce.number().int().optional(),
  seo,
});

/* ---------- redirect ---------- */
const redirect = z.object({
  from: z.string().trim().regex(/^\/[^\s?#]*$/, 'Must start with / and contain no spaces or query string').max(300),
  to: z.string().trim().max(1000).refine((v) => v.startsWith('/') || /^https?:\/\//.test(v), 'Must be a path or full URL'),
  permanent: bool,
  active: bool,
  note: os(200),
});

/* ---------- enquiry (public) ---------- */
const enquiry = z.object({
  name: s(100).min(2, 'Please enter your name'),
  phone: z.preprocess(
    (v) => (typeof v === 'number' ? String(v) : v),
    z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s()-]/g, '').replace(/^0([6-9]\d{9})$/, '$1'))
      .refine((v) => /^(\+?91)?[6-9]\d{9}$/.test(v) || /^\+\d{8,15}$/.test(v), 'Please enter a valid phone number')
  ),
  email: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? '' : v),
    z.string().trim().toLowerCase().email('Please enter a valid email').max(160).optional().or(z.literal(''))
  ),
  message: os(2000),
  budget: os(60),
  property: objectId,
  source: os(160),
  pageUrl: os(1000),
  utm: z.object({ source: os(100), medium: os(100), campaign: os(100) }).optional().nullable(),
  // spam traps (handled silently in enquiry.controller so autofill/bots never trigger 400)
  website: os(200),
  startedAt: z.coerce.number().optional(),
  consent: bool,
});

const enquiryUpdate = z.object({
  status: z.enum(['new', 'contacted', 'follow-up', 'interested', 'converted', 'closed']).optional(),
  followUpAt: z.coerce.date().optional().nullable(),
  note: os(2000),
});

/* ---------- settings ---------- */
const websiteSettings = z
  .object({
    siteName: os(80),
    tagline: os(160),
    establishedYear: z.coerce.number().int().min(1900).max(2100).optional(),
    logo: image,
    logoLight: image,
    contact: z
      .object({
        person: os(80),
        phone: os(30),
        whatsapp: z.string().trim().regex(/^\d{0,15}$/, 'Digits only incl. country code, e.g. 917027995005').optional(),
        whatsappMessage: os(300),
        email: z.string().trim().email().optional().or(z.literal('')),
        address: os(400),
        streetAddress: os(200),
        locality: os(100),
        city: os(100),
        region: os(100),
        postalCode: os(20),
        country: os(10),
        mapEmbedUrl: os(3000),
        directionsUrl: url,
        googleBusinessUrl: url,
        geo: z.object({ lat: coord, lng: coord }).optional(),
      })
      .partial()
      .optional(),
    businessHours: z
      .object({
        mode: z.enum(['hidden', '24x7', 'schedule']),
        note: os(200),
        schedule: z
          .array(
            z.object({
              day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
              open: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().or(z.literal('')),
              close: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().or(z.literal('')),
              closed: bool,
            })
          )
          .max(7)
          .optional(),
      })
      .partial()
      .optional(),
    social: z.object({ facebook: url, instagram: url, linkedin: url, youtube: url, x: url }).partial().optional(),
    hero: z
      .object({
        slides: z
          .array(z.object({ image, eyebrow: os(80), heading: os(160), highlight: os(60), description: os(400), ctaLabel: os(40), ctaHref: os(300) }))
          .max(8)
          .optional(),
        autoplaySeconds: z.coerce.number().min(3).max(20).optional(),
        eyebrow: os(80),
        heading: os(160),
        description: os(500),
        images,
        primaryCta: cta,
        secondaryCta: cta,
      })
      .partial()
      .optional(),
    about: z
      .object({
        eyebrow: os(80),
        heading: os(160),
        intro: os(800),
        body: z.string().max(30000).optional(),
        image,
        philosophy: os(1000),
        mission: os(1000),
        vision: os(1000),
        values: titledText,
        journey: z.array(z.object({ year: os(10), title: os(120), text: os(600) })).max(20).optional(),
      })
      .partial()
      .optional(),
    whyChoose: z.object({ heading: os(160), intro: os(500), items: titledText }).partial().optional(),
    process: z.object({ heading: os(160), intro: os(500), steps: titledText }).partial().optional(),
    services: z
      .object({
        heading: os(160),
        intro: os(600),
        items: z.array(z.object({ title: os(120), summary: os(800), points: z.array(s(200)).max(12).optional() })).max(20).optional(),
      })
      .partial()
      .optional(),
    homepage: z
      .object({
        featuredHeading: os(160),
        featuredIntro: os(400),
        categoriesHeading: os(160),
        locationsHeading: os(160),
        testimonialsHeading: os(160),
        insightsHeading: os(160),
        showTestimonials: bool,
        showInsights: bool,
      })
      .partial()
      .optional(),
    company: z.object({ reraNumber: os(80), reraLabel: os(120), registeredName: os(160), cin: os(40), gstin: os(20) }).partial().optional(),
    director: z.object({ name: os(80), designation: os(120), photo: image, heading: os(160), message: z.string().max(30000).optional() }).partial().optional(),
    awards: z.array(z.object({ title: s(160), year: os(10), issuer: os(160), image })).max(60).optional(),
    careers: z
      .object({
        intro: os(800),
        email: z.string().trim().email().optional().or(z.literal('')),
        openings: z.array(z.object({ title: s(120), location: os(120), type: os(40), experience: os(60), description: os(2000) })).max(30).optional(),
      })
      .partial()
      .optional(),
    region: z
      .object({ heading: os(160), intro: os(800), body: z.string().max(30000).optional(), stats: z.array(z.object({ value: os(30), label: os(120) })).max(8).optional() })
      .partial()
      .optional(),
    highlights: titledText,
    differentiators: titledText,
    cta: z.object({ heading: os(160), text: os(500), primaryLabel: os(60), secondaryLabel: os(60) }).partial().optional(),
    footer: z.object({ about: os(600), copyright: os(200) }).partial().optional(),
    legal: z.object({ privacyHtml: z.string().max(100000).optional(), termsHtml: z.string().max(100000).optional(), disclaimer: os(1500) }).partial().optional(),
    analytics: z
      .object({
        gaMeasurementId: z.string().trim().regex(/^(G-[A-Z0-9]+)?$/, 'Format: G-XXXXXXX').optional(),
        gtmId: z.string().trim().regex(/^(GTM-[A-Z0-9]+)?$/, 'Format: GTM-XXXXXX').optional(),
        googleSiteVerification: os(200),
        bingSiteVerification: os(200),
      })
      .partial()
      .optional(),
  })
  .partial();

const pageSeo = z.object({ title: os(70), description: os(170), keywords: os(300), ogImage: url, canonical: url, noindex: bool });
const seoSettings = z
  .object({
    siteUrl: z.string().trim().url().optional(),
    siteTitle: os(70),
    titleTemplate: z.string().trim().max(80).refine((v) => v.includes('%s'), 'Template must contain %s').optional(),
    defaultDescription: os(170),
    defaultKeywords: os(400),
    defaultOgImage: url,
    twitterHandle: os(40),
    robots: z.object({ index: bool, follow: bool, disallow: z.array(s(200)).max(30).optional() }).partial().optional(),
    pages: z.record(z.string().regex(/^[a-z0-9-]+$/), pageSeo).optional(),
  })
  .partial();

const media = z.object({ alt: os(200), folder: os(40) });

module.exports = {
  login,
  changePassword,
  profile,
  adminCreate,
  adminUpdate,
  property,
  propertyCategory,
  location,
  blogCategory,
  blog,
  testimonial,
  landingPage,
  redirect,
  enquiry,
  enquiryUpdate,
  websiteSettings,
  seoSettings,
  media,
};
