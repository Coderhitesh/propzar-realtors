import { getSettings } from '@/lib/api';

export const revalidate = 3600;

export default async function robots() {
  const { seo } = await getSettings();
  const base = seo.siteUrl.replace(/\/$/, '');
  const disallow = Array.from(new Set(['/admin', '/api', ...(seo.robots?.disallow || [])]));

  // Site-wide noindex switch in Admin → SEO (e.g. for staging)
  if (seo.robots?.index === false) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow }],
    sitemap: `${base}/sitemap.xml`,
  };
}
