import { MEDIA_URL } from './config';

/** Absolute URL for an uploaded image path */
export const mediaUrl = (u) => {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return `${MEDIA_URL}${u.startsWith('/') ? '' : '/'}${u}`;
};

/** ₹1.25 Cr / ₹85 L / ₹45,000 */
export const formatINR = (n) => {
  const v = Number(n);
  if (!v || Number.isNaN(v)) return '';
  if (v >= 1e7) return `₹${trim(v / 1e7)} Cr`;
  if (v >= 1e5) return `₹${trim(v / 1e5)} L`;
  return `₹${v.toLocaleString('en-IN')}`;
};
const trim = (x) => (Math.round(x * 100) / 100).toString();

/** Returns a display string only when the admin has provided pricing */
export const priceLabel = (price) => {
  if (!price) return '';
  if (price.display) return price.display;
  if (price.onRequest) return 'Price on request';
  if (price.min && price.max && price.max > price.min) return `${formatINR(price.min)} – ${formatINR(price.max)}`;
  if (price.min) return `${formatINR(price.min)} onwards`;
  return '';
};

export const areaLabel = (area) => {
  if (!area || (!area.min && !area.max)) return '';
  const unit = area.unit || 'sq.ft.';
  if (area.min && area.max && area.max !== area.min) return `${Number(area.min).toLocaleString('en-IN')} – ${Number(area.max).toLocaleString('en-IN')} ${unit}`;
  return `${Number(area.min || area.max).toLocaleString('en-IN')} ${unit}`;
};

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '';

export const telHref = (phone = '') => `tel:${String(phone).replace(/[^\d+]/g, '')}`;

export const whatsappHref = (number = '', text = '') => {
  const digits = String(number).replace(/\D/g, '');
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};

export const stripHtml = (html = '') => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export const truncate = (s = '', n = 160) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export const cx = (...c) => c.filter(Boolean).join(' ');

export const year = () => new Date().getFullYear();
