const mongoose = require('mongoose');

const { Schema } = mongoose;

/** Per-document SEO overrides */
const seoSchema = new Schema(
  {
    title: { type: String, trim: true, maxlength: 70 },
    description: { type: String, trim: true, maxlength: 170 },
    keywords: { type: String, trim: true, maxlength: 300 },
    canonical: { type: String, trim: true },
    ogImage: { type: String, trim: true },
    noindex: { type: Boolean, default: false },
  },
  { _id: false }
);

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    width: Number,
    height: Number,
  },
  { _id: false }
);

const toJSON = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret.id;
    return ret;
  },
};

module.exports = { seoSchema, imageSchema, toJSON };
