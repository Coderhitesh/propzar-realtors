const mongoose = require('mongoose');
const { toJSON } = require('./_shared');

const { Schema } = mongoose;

const LEAD_STATUSES = ['new', 'contacted', 'follow-up', 'interested', 'converted', 'closed'];

const enquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, trim: true, maxlength: 2000 },
    budget: { type: String, trim: true, maxlength: 60 },
    property: { type: Schema.Types.ObjectId, ref: 'Property' },
    propertyTitle: { type: String, trim: true },
    source: { type: String, trim: true, default: 'website', maxlength: 160 },
    pageUrl: { type: String, trim: true, maxlength: 1000 },
    utm: { source: String, medium: String, campaign: String, _id: false },
    status: { type: String, enum: LEAD_STATUSES, default: 'new', index: true },
    notes: [
      {
        text: { type: String, trim: true, maxlength: 2000 },
        by: { type: Schema.Types.ObjectId, ref: 'Admin' },
        byName: String,
        at: { type: Date, default: Date.now },
      },
    ],
    statusHistory: [{ status: String, by: String, at: { type: Date, default: Date.now }, _id: false }],
    followUpAt: Date,
    emailNotified: { type: Boolean, default: false },
    ip: { type: String, select: false },
    userAgent: { type: String, select: false },
  },
  { timestamps: true, toJSON }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ name: 'text', phone: 'text', email: 'text', propertyTitle: 'text', message: 'text' });

enquirySchema.statics.LEAD_STATUSES = LEAD_STATUSES;

module.exports = mongoose.model('Enquiry', enquirySchema);
