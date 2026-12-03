const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../utils/logger');

let transporter = null;

const getTransporter = () => {
  if (!env.smtp.host) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transporter;
};

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const row = (label, value) =>
  value
    ? `<tr><td style="padding:10px 14px;border-bottom:1px solid #eee;color:#6b6461;width:150px;font-size:13px">${esc(label)}</td><td style="padding:10px 14px;border-bottom:1px solid #eee;color:#1f1b1c;font-size:14px">${esc(value)}</td></tr>`
    : '';

/** Notify the office about a new enquiry. Never throws – failures are logged. */
async function sendEnquiryNotification(enquiry) {
  const t = getTransporter();
  if (!t) {
    logger.warn('SMTP not configured – enquiry email skipped');
    return false;
  }
  const adminLink = `${env.frontendUrl}/admin/enquiries?open=${enquiry._id}`;
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f6f2ec;padding:24px">
    <table style="max-width:620px;margin:0 auto;background:#fff;border-collapse:collapse;width:100%">
      <tr><td colspan="2" style="background:#5c1020;color:#fff;padding:18px 20px;font-size:18px;letter-spacing:.5px">New website enquiry – Propzar Realtors</td></tr>
      ${row('Name', enquiry.name)}
      ${row('Phone', enquiry.phone)}
      ${row('Email', enquiry.email)}
      ${row('Property', enquiry.propertyTitle)}
      ${row('Budget', enquiry.budget)}
      ${row('Message', enquiry.message)}
      ${row('Source', enquiry.source)}
      ${row('Page', enquiry.pageUrl)}
      ${row('Received', new Date(enquiry.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))}
      <tr><td colspan="2" style="padding:20px"><a href="${esc(adminLink)}" style="background:#8b1a2b;color:#fff;padding:12px 18px;text-decoration:none;font-size:14px">Open in admin panel</a></td></tr>
    </table>
  </div>`;
  try {
    await t.sendMail({
      from: env.smtp.from,
      to: env.smtp.notifyTo,
      replyTo: enquiry.email || undefined,
      subject: `New enquiry: ${enquiry.name}${enquiry.propertyTitle ? ` – ${enquiry.propertyTitle}` : ''}`,
      html,
      text: `New enquiry\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nEmail: ${enquiry.email || '-'}\nProperty: ${enquiry.propertyTitle || '-'}\nMessage: ${enquiry.message || '-'}\n${adminLink}`,
    });
    return true;
  } catch (err) {
    logger.error({ err }, 'Failed to send enquiry email');
    return false;
  }
}

module.exports = { sendEnquiryNotification };
