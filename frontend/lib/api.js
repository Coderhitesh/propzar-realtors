import 'server-only';
import { cache } from 'react';
import { API_URL, FALLBACK_SITE, FALLBACK_SEO } from './config';

const REVALIDATE = 300; // seconds – on-demand revalidation from the API makes updates instant

/**
 * Server-side fetch to the Express API with ISR caching + tags.
 * Returns null on network/HTTP errors (pages degrade gracefully instead of crashing).
 */
export async function apiGet(path, { tags = [], revalidate = REVALIDATE, notFoundOk = true } = {}) {
  try {
    const res = await fetch(`${API_URL}/api/v1${path}`, {
      next: { revalidate, tags },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 404 && notFoundOk) return null;
    if (!res.ok) {
      console.error(`[api] ${path} → ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error(`[api] ${path} failed: ${err.message}`);
    return null;
  }
}

const toQuery = (params = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
};

/* ----------------------------- typed helpers ----------------------------- */
export const getSettings = cache(async () => {
  const json = await apiGet('/settings/public', { tags: ['settings'] });
  const site = { ...FALLBACK_SITE, ...(json?.data?.site || {}) };
  site.contact = { ...FALLBACK_SITE.contact, ...(json?.data?.site?.contact || {}) };
  const seo = { ...FALLBACK_SEO, ...(json?.data?.seo || {}) };
  return { site, seo, live: Boolean(json) };
});

export const getHome = cache(async () => (await apiGet('/home', { tags: ['properties', 'blogs'] }))?.data || { featured: [], latestBlogs: [] });

export async function getProperties(params = {}) {
  const json = await apiGet(`/properties${toQuery(params)}`, { tags: ['properties'] });
  return json || { data: [], meta: { total: 0, page: 1, pages: 1 } };
}

export const getProperty = cache(async (slug) => (await apiGet(`/properties/${encodeURIComponent(slug)}`, { tags: ['properties'] }))?.data || null);

export async function getSimilarProperties(slug) {
  return (await apiGet(`/properties/${encodeURIComponent(slug)}/similar?limit=3`, { tags: ['properties'] }))?.data || [];
}

export const getCategories = cache(async () => (await apiGet('/categories', { tags: ['categories', 'properties'] }))?.data || []);
export const getLocations = cache(async () => (await apiGet('/locations', { tags: ['locations', 'properties'] }))?.data || []);
export const getLocation = cache(async (slug) => (await apiGet(`/locations/${encodeURIComponent(slug)}`, { tags: ['locations'] }))?.data || null);

export async function getBlogs(params = {}) {
  return (await apiGet(`/blogs${toQuery(params)}`, { tags: ['blogs'] })) || { data: [], meta: { total: 0, page: 1, pages: 1 } };
}
export const getBlog = cache(async (slug) => (await apiGet(`/blogs/${encodeURIComponent(slug)}`, { tags: ['blogs'] }))?.data || null);
export const getBlogCategories = cache(async () => (await apiGet('/blog-categories', { tags: ['blogs'] }))?.data || []);

export const getTestimonials = cache(async () => (await apiGet('/testimonials', { tags: ['testimonials'] }))?.data || []);
export const getLandingPage = cache(async (slug) => (await apiGet(`/landing-pages/${encodeURIComponent(slug)}`, { tags: ['landing'] }))?.data || null);
export const getLandingPages = cache(async () => (await apiGet('/landing-pages', { tags: ['landing'] }))?.data || []);
export const getSitemapData = async () => (await apiGet('/sitemap-data', { tags: ['properties', 'blogs', 'locations', 'landing'] }))?.data || null;

export const getExplore = cache(
  async () => (await apiGet('/explore', { tags: ['properties', 'locations'] }))?.data || { total: 0, types: {}, matrix: {}, developers: [] }
);
