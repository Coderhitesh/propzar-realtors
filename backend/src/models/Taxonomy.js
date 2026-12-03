const mongoose = require('mongoose');
const { seoSchema, imageSchema, toJSON } = require('./_shared');

const { Schema } = mongoose;

const propertyCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    segment: { type: String, enum: ['residential', 'commercial', 'both'], default: 'residential' },
    description: { type: String, trim: true, maxlength: 600 },
    image: imageSchema,
    showOnHome: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON }
);

const locationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    city: { type: String, trim: true, default: 'Gurugram' },
    state: { type: String, trim: true, default: 'Haryana' },
    tagline: { type: String, trim: true, maxlength: 160 },
    summary: { type: String, trim: true, maxlength: 600 },
    description: { type: String, default: '' }, // sanitised HTML
    image: imageSchema,
    highlights: [{ type: String, trim: true }],
    faqs: [{ question: String, answer: String, _id: false }],
    showOnHome: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true, toJSON }
);

const blogCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 400 },
    sortOrder: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true, toJSON }
);

module.exports = {
  PropertyCategory: mongoose.model('PropertyCategory', propertyCategorySchema),
  Location: mongoose.model('Location', locationSchema),
  BlogCategory: mongoose.model('BlogCategory', blogCategorySchema),
};
