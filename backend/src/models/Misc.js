const mongoose = require('mongoose');
const { seoSchema, imageSchema, toJSON } = require('./_shared');

const { Schema } = mongoose;

/* ---------------- Testimonials (real client feedback only) ---------------- */
const testimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    designation: { type: String, trim: true, maxlength: 120 }, // e.g. "Home buyer, Sohna"
    content: { type: String, required: true, trim: true, maxlength: 1200 },
    photo: imageSchema,
    propertyName: { type: String, trim: true, maxlength: 120 },
    source: { type: String, trim: true, maxlength: 60 }, // e.g. "Google review", "Direct feedback"
    published: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON }
);

/* ---------------- Media library ---------------- */
const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
    originalName: String,
    mime: String,
    size: Number,
    width: Number,
    height: Number,
    alt: { type: String, trim: true, default: '' },
    folder: { type: String, trim: true, default: 'general', index: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON }
);

/* ---------------- SEO landing pages (e.g. /property-dealers-in-sohna) ---------------- */
const landingPageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    eyebrow: { type: String, trim: true, maxlength: 80 },
    heading: { type: String, required: true, trim: true, maxlength: 140 },
    intro: { type: String, trim: true, maxlength: 600 },
    content: { type: String, default: '' }, // sanitised HTML
    highlights: [{ title: String, text: String, _id: false }],
    faqs: [{ question: String, answer: String, _id: false }],
    heroImage: imageSchema,
    filter: {
      segment: { type: String, enum: ['', 'residential', 'commercial'], default: '' },
      category: { type: Schema.Types.ObjectId, ref: 'PropertyCategory' },
      location: { type: Schema.Types.ObjectId, ref: 'Location' },
    },
    relatedLinks: [{ label: String, href: String, _id: false }],
    published: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true, toJSON }
);

/* ---------------- Redirect manager ---------------- */
const redirectSchema = new Schema(
  {
    from: { type: String, required: true, unique: true, trim: true },
    to: { type: String, required: true, trim: true },
    permanent: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
    note: { type: String, trim: true },
  },
  { timestamps: true, toJSON }
);

/* ---------------- Activity log ---------------- */
const activitySchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: 'Admin' },
    actorName: String,
    action: { type: String, required: true }, // created | updated | deleted | login ...
    entity: { type: String, required: true },
    entityId: String,
    label: String,
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON }
);
activitySchema.index({ createdAt: -1 });
activitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 });

module.exports = {
  Testimonial: mongoose.model('Testimonial', testimonialSchema),
  Media: mongoose.model('Media', mediaSchema),
  LandingPage: mongoose.model('LandingPage', landingPageSchema),
  Redirect: mongoose.model('Redirect', redirectSchema),
  Activity: mongoose.model('Activity', activitySchema),
  seoSchema,
};
