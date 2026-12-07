const mongoose = require('mongoose');
const { seoSchema, imageSchema, toJSON } = require('./_shared');

const { Schema } = mongoose;

const STATUSES = ['available', 'new-launch', 'under-construction', 'ready-to-move', 'limited-availability', 'sold-out'];
const SEGMENTS = ['residential', 'commercial'];
// Mirrors the 'Projects' menu: Luxury, Affordable, Commercial, Gated Plots, Builder Floors
const PROJECT_TYPES = ['luxury', 'affordable', 'commercial', 'plots', 'builder-floors'];

const propertySchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    projectName: { type: String, trim: true, maxlength: 120 },
    developer: { type: String, trim: true, maxlength: 120 },
    segment: { type: String, enum: SEGMENTS, required: true, index: true },
    projectType: { type: String, enum: [...PROJECT_TYPES, ''], default: '', index: true },
    category: { type: Schema.Types.ObjectId, ref: 'PropertyCategory', index: true },
    location: { type: Schema.Types.ObjectId, ref: 'Location', index: true },
    locality: { type: String, trim: true, maxlength: 160 },
    address: { type: String, trim: true, maxlength: 300 },
    shortDescription: { type: String, trim: true, maxlength: 400 },
    description: { type: String, default: '' }, // sanitised HTML

    // Pricing – only shown when provided by admin
    price: {
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
      display: { type: String, trim: true, maxlength: 80 },
      onRequest: { type: Boolean, default: false },
    },

    configurations: [{ type: String, trim: true }],
    area: {
      min: Number,
      max: Number,
      unit: { type: String, default: 'sq.ft.', trim: true },
    },
    specifications: [{ label: { type: String, trim: true }, value: { type: String, trim: true }, _id: false }],
    amenities: [{ type: String, trim: true }],
    highlights: [{ type: String, trim: true }],
    priceList: [{ type: { type: String, trim: true }, size: { type: String, trim: true }, price: { type: String, trim: true }, _id: false }],
    banks: [{ type: String, trim: true }], // 'Loans approved by'

    images: [imageSchema],
    floorPlans: [{ title: String, url: String, alt: String, _id: false }],
    brochureUrl: { type: String, trim: true },
    videoUrl: { type: String, trim: true },

    projectDetails: {
      reraNumber: { type: String, trim: true }, // only enter if officially issued
      totalLandArea: { type: String, trim: true },
      towers: { type: String, trim: true },
      units: { type: String, trim: true },
      floors: { type: String, trim: true },
      launchDate: { type: String, trim: true },
      possession: { type: String, trim: true },
    },

    locationInfo: { type: String, default: '' }, // sanitised HTML
    nearby: [{ name: { type: String, trim: true }, distance: { type: String, trim: true }, _id: false }],
    mapEmbedUrl: { type: String, trim: true },
    geo: { lat: Number, lng: Number },

    status: { type: String, enum: STATUSES, default: 'available', index: true },
    isLuxury: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false, index: true }, // created by `npm run seed:demo`
    importBatch: { type: String, trim: true, index: true }, // created by `npm run seed:projects`

    seo: { type: seoSchema, default: () => ({}) },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON }
);

propertySchema.index({ title: 'text', projectName: 'text', locality: 'text', developer: 'text', shortDescription: 'text' });
propertySchema.index({ published: 1, featured: 1, sortOrder: -1, createdAt: -1 });
propertySchema.index({ 'price.min': 1 });

propertySchema.virtual('coverImage').get(function cover() {
  return this.images && this.images[0] ? this.images[0] : null;
});

propertySchema.statics.STATUSES = STATUSES;
propertySchema.statics.SEGMENTS = SEGMENTS;
propertySchema.statics.PROJECT_TYPES = PROJECT_TYPES;
propertySchema.index({ published: 1, projectType: 1, location: 1 });

module.exports = mongoose.model('Property', propertySchema);
