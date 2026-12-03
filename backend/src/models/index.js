const Admin = require('./Admin');
const RefreshToken = require('./RefreshToken');
const Property = require('./Property');
const { PropertyCategory, Location, BlogCategory } = require('./Taxonomy');
const Enquiry = require('./Enquiry');
const Blog = require('./Blog');
const { Testimonial, Media, LandingPage, Redirect, Activity } = require('./Misc');
const { WebsiteSettings, SEOSettings } = require('./Settings');

module.exports = {
  Admin,
  RefreshToken,
  Property,
  PropertyCategory,
  Location,
  Enquiry,
  Blog,
  BlogCategory,
  Testimonial,
  WebsiteSettings,
  SEOSettings,
  Media,
  LandingPage,
  Redirect,
  Activity,
};
