const mongoose = require('mongoose');
const { imageSchema } = require('./_shared');

const { Schema } = mongoose;

const ctaSchema = new Schema({ label: String, href: String }, { _id: false });
const titledText = new Schema({ title: String, text: String }, { _id: false });

/* ---------------- Website content (singleton) ---------------- */
const websiteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    siteName: { type: String, default: 'Propzar Realtors' },
    tagline: { type: String, default: '' },
    establishedYear: { type: Number, default: 2022 },
    logo: imageSchema,
    logoLight: imageSchema, // white logo for dark backgrounds

    contact: {
      person: { type: String, default: '' },
      phone: { type: String, default: '' },
      whatsapp: { type: String, default: '' }, // digits incl. country code, e.g. 917027995005
      whatsappMessage: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
      streetAddress: { type: String, default: '' },
      locality: { type: String, default: '' },
      city: { type: String, default: '' },
      region: { type: String, default: '' },
      postalCode: { type: String, default: '' },
      country: { type: String, default: 'IN' },
      mapEmbedUrl: { type: String, default: '' },
      directionsUrl: { type: String, default: '' },
      googleBusinessUrl: { type: String, default: '' },
      geo: { lat: Number, lng: Number },
    },

    // Hours are unpublished until the owner confirms them
    businessHours: {
      mode: { type: String, enum: ['hidden', '24x7', 'schedule'], default: 'hidden' },
      note: { type: String, default: '' },
      schedule: [
        {
          day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
          open: String, // "09:00"
          close: String, // "17:00"
          closed: { type: Boolean, default: false },
          _id: false,
        },
      ],
    },

    social: {
      facebook: String,
      instagram: String,
      linkedin: String,
      youtube: String,
      x: String,
    },

    hero: {
      slides: [
        {
          image: imageSchema,
          eyebrow: String,
          heading: String,
          highlight: String, // word(s) rendered in accent italic, must appear in heading
          description: String,
          ctaLabel: String,
          ctaHref: String,
          _id: false,
        },
      ],
      autoplaySeconds: { type: Number, default: 6 },
      eyebrow: String,
      heading: String,
      description: String,
      images: [imageSchema],
      primaryCta: ctaSchema,
      secondaryCta: ctaSchema,
    },

    about: {
      eyebrow: String,
      heading: String,
      intro: String,
      body: String, // sanitised HTML
      image: imageSchema,
      philosophy: String,
      mission: String,
      vision: String,
      values: [titledText],
      journey: [{ year: String, title: String, text: String, _id: false }],
    },

    whyChoose: { heading: String, intro: String, items: [titledText] },
    process: { heading: String, intro: String, steps: [titledText] },
    services: {
      heading: String,
      intro: String,
      items: [{ title: String, summary: String, points: [String], _id: false }],
    },

    homepage: {
      featuredHeading: String,
      featuredIntro: String,
      categoriesHeading: String,
      locationsHeading: String,
      testimonialsHeading: String,
      insightsHeading: String,
      showTestimonials: { type: Boolean, default: true },
      showInsights: { type: Boolean, default: true },
    },

    company: { reraNumber: String, reraLabel: String, registeredName: String, cin: String, gstin: String },
    director: { name: String, designation: String, photo: imageSchema, heading: String, message: String },
    awards: [{ title: String, year: String, issuer: String, image: imageSchema, _id: false }],
    careers: {
      intro: String,
      email: String,
      openings: [{ title: String, location: String, type: String, experience: String, description: String, _id: false }],
    },
    region: { heading: String, intro: String, body: String, stats: [{ value: String, label: String, _id: false }] },
    highlights: [titledText], // homepage service strip
    differentiators: [titledText], // "What makes us different"

    cta: { heading: String, text: String, primaryLabel: String, secondaryLabel: String },
    footer: { about: String, copyright: String },
    legal: { privacyHtml: String, termsHtml: String, disclaimer: String },
    analytics: { gaMeasurementId: String, gtmId: String, googleSiteVerification: String, bingSiteVerification: String },
  },
  { timestamps: true, versionKey: false }
);

/* ---------------- SEO settings (singleton) ---------------- */
const pageSeo = new Schema(
  {
    title: String,
    description: String,
    keywords: String,
    ogImage: String,
    canonical: String,
    noindex: { type: Boolean, default: false },
  },
  { _id: false }
);

const seoSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    siteUrl: { type: String, default: 'https://www.propzarrealtors.com' },
    siteTitle: { type: String, default: 'Propzar Realtors' },
    titleTemplate: { type: String, default: '%s | Propzar Realtors' },
    defaultDescription: { type: String, default: '' },
    defaultKeywords: { type: String, default: '' },
    defaultOgImage: { type: String, default: '' },
    twitterHandle: { type: String, default: '' },
    robots: {
      index: { type: Boolean, default: true },
      follow: { type: Boolean, default: true },
      disallow: { type: [String], default: ['/admin', '/api'] },
    },
    // keys: home, about, properties, services, contact, blog, locations, privacy, terms
    pages: { type: Map, of: pageSeo, default: {} },
  },
  { timestamps: true, versionKey: false }
);

const singleton = (schema) => {
  // eslint-disable-next-line no-param-reassign
  schema.statics.get = async function get() {
    const doc = await this.findOne({ key: 'main' });
    return doc || this.create({ key: 'main' });
  };
};
singleton(websiteSettingsSchema);
singleton(seoSettingsSchema);

module.exports = {
  WebsiteSettings: mongoose.model('WebsiteSettings', websiteSettingsSchema),
  SEOSettings: mongoose.model('SEOSettings', seoSettingsSchema),
};
