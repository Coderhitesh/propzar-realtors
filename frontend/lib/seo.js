import { getSettings } from './api';
import { mediaUrl, stripHtml, truncate } from './format';

/**
 * Build Next.js metadata from (1) page-level overrides, (2) admin SEO settings, (3) defaults.
 * @param {object} o
 *  - key: page key in SEO settings (home, about, properties…)
 *  - title, description, path, image, noindex, type, keywords
 *  - seo: per-document seo object (property/blog)
 */
export async function buildMetadata(o = {}) {
  const { seo: global, site } = await getSettings();
  const page = (o.key && global.pages?.[o.key]) || {};
  const doc = o.seo || {};

  const rawTitle = doc.title || page.title || o.title || global.siteTitle;
  const description = truncate(stripHtml(doc.description || page.description || o.description || global.defaultDescription || ''), 165);
  const canonical = doc.canonical || page.canonical || o.path || '/';
  const img = doc.ogImage || page.ogImage || o.image || global.defaultOgImage;
  const images = img ? [{ url: mediaUrl(img), width: 1200, height: 630, alt: rawTitle }] : undefined;
  const noindex = doc.noindex || page.noindex || o.noindex;
  const keywords = doc.keywords || page.keywords || o.keywords || global.defaultKeywords;

  // A title that already contains the brand should not get the template suffix
  const title = /propzar/i.test(rawTitle) || o.key === 'home' ? { absolute: rawTitle } : rawTitle;

  return {
    title,
    description,
    keywords: keywords || undefined,
    alternates: { canonical },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: o.type || 'website',
      locale: 'en_IN',
      siteName: site.siteName,
      title: rawTitle,
      description,
      url: canonical,
      images,
      ...(o.publishedTime ? { publishedTime: o.publishedTime, modifiedTime: o.modifiedTime } : {}),
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title: rawTitle,
      description,
      images: images?.map((i) => i.url),
      site: global.twitterHandle || undefined,
    },
  };
}
