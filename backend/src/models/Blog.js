const mongoose = require('mongoose');
const { seoSchema, imageSchema, toJSON } = require('./_shared');

const { Schema } = mongoose;

const blogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, trim: true, maxlength: 400 },
    content: { type: String, default: '' }, // sanitised HTML
    featuredImage: imageSchema,
    category: { type: Schema.Types.ObjectId, ref: 'BlogCategory', index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    authorName: { type: String, trim: true, default: 'Propzar Realtors' },
    authorBio: { type: String, trim: true, maxlength: 400 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    publishedAt: Date,
    readingTime: { type: Number, default: 1 },
    featured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON }
);

blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });

module.exports = mongoose.model('Blog', blogSchema);
