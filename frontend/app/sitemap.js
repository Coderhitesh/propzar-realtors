import { getSettings, getSitemapData, getExplore } from '@/lib/api';
import { PROJECT_TYPES, CALCULATORS, GUIDES, projectHref } from '@/lib/site-nav';
import { mediaUrl } from '@/lib/format';

export const revalidate = 3600;

export default async function sitemap() {
  const [{ seo }, data, explore] = await Promise.all([getSettings(), getSitemapData(), getExplore()]);
  const base = seo.siteUrl.replace(/\/$/, '');
  const now = new Date();

  const staticPages = [
    ['', 1.0, 'daily'],
    ['/properties', 0.9, 'daily'],
    ['/about', 0.6, 'monthly'],
    ['/services', 0.7, 'monthly'],
    ['/contact', 0.7, 'monthly'],
    ['/locations', 0.7, 'weekly'],
    ['/blog', 0.7, 'weekly'],
    ['/developers', 0.6, 'weekly'],
    ['/awards', 0.3, 'monthly'],
    ['/director-message', 0.3, 'yearly'],
    ['/careers', 0.4, 'monthly'],
    ...GUIDES.map((g) => [g.href, 0.6, 'monthly']),
    ...CALCULATORS.map((k) => [`/calculators/${k.slug}`, 0.6, 'monthly']),
    ...PROJECT_TYPES.map((t) => [projectHref(t.key), 0.9, 'daily']),
    ...PROJECT_TYPES.flatMap((t) => (explore.matrix?.[t.key] || []).map((l) => [projectHref(t.key, l.slug), 0.8, 'weekly'])),
    ...(explore.developers || []).map((d) => [`/developers/${d.slug}`, 0.5, 'weekly']),
    ['/privacy-policy', 0.2, 'yearly'],
    ['/terms-and-conditions', 0.2, 'yearly'],
  ].map(([path, priority, changeFrequency]) => ({ url: `${base}${path}`, lastModified: now, changeFrequency, priority }));

  if (!data) return staticPages;

  return [
    ...staticPages,
    ...data.landing.map((l) => ({ url: `${base}/${l.slug}`, lastModified: l.updatedAt, changeFrequency: 'weekly', priority: 0.9 })),
    ...data.locations.map((l) => ({ url: `${base}/locations/${l.slug}`, lastModified: l.updatedAt, changeFrequency: 'weekly', priority: 0.8 })),
    ...data.properties.map((p) => ({
      url: `${base}/properties/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: (p.images || []).slice(0, 5).map((i) => mediaUrl(i.url)),
    })),
    ...data.blogs.map((b) => ({ url: `${base}/blog/${b.slug}`, lastModified: b.updatedAt, changeFrequency: 'monthly', priority: 0.6 })),
    ...data.blogCategories.map((c) => ({ url: `${base}/blog/category/${c.slug}`, lastModified: c.updatedAt, changeFrequency: 'weekly', priority: 0.4 })),
  ];
}
