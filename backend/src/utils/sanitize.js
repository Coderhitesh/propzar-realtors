const sanitizeHtml = require('sanitize-html');

/** Rich text from the admin editor – allow formatting, links, images, tables */
const cleanRichText = (html = '') =>
  sanitizeHtml(String(html || ''), {
    allowedTags: [
      'h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'code', 'pre',
      'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'mark',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
      '*': ['style'],
    },
    allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/] } },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesAppliedToAttributes: ['href', 'src'],
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href || '');
        return {
          tagName,
          attribs: external ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : attribs,
        };
      },
    },
  });

/** Plain text – strip every tag */
const cleanText = (s = '') => sanitizeHtml(String(s || ''), { allowedTags: [], allowedAttributes: {} }).trim();

/** Only allow embeds from Google Maps */
const cleanMapEmbed = (url = '') => {
  const u = String(url || '').trim();
  if (!u) return '';
  const m = u.match(/src=["']([^"']+)["']/);
  const src = m ? m[1] : u;
  const ok = /^https:\/\/(www\.|maps\.)?google\.[a-z.]+\/maps(\/embed|\?)/i.test(src) && (/\/maps\/embed/.test(src) || /output=embed/.test(src));
  return ok ? src.replace(/&amp;/g, '&') : '';
};

module.exports = { cleanRichText, cleanText, cleanMapEmbed };
