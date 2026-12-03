/* eslint-disable no-console */
/** Usage: npm run create-admin -- "Full Name" email@example.com 'StrongPass#2026' [superadmin|admin|editor] */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../src/config/env');
const { Admin } = require('../src/models');

(async () => {
  const [name, email, password, role = 'admin'] = process.argv.slice(2);
  if (!name || !email || !password) {
    console.log('Usage: npm run create-admin -- "Full Name" email password [role]');
    process.exit(1);
  }
  await mongoose.connect(env.mongoUri);
  const existing = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (existing) {
    existing.password = password;
    existing.role = role;
    existing.active = true;
    await existing.save();
    console.log(`Updated password/role for ${email}`);
  } else {
    await Admin.create({ name, email, password, role });
    console.log(`Created ${role} ${email}`);
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
