import { NextResponse } from 'next/server';

/**
 * Redirect manager (Admin → SEO → Redirects).
 * Active redirects are fetched from the API and cached in memory for 5 minutes.
 */
const API_URL = (process.env.API_URL || 'https://api.propzaarrealtors.com').replace(/\/$/, '');
const TTL = 5 * 60 * 1000;

async function loadRedirects() {
  const cached = globalThis.__pzRedirects;
  if (cached && Date.now() - cached.at < TTL) return cached.map;
  try {
    const res = await fetch(`${API_URL}/api/v1/redirects`, { signal: AbortSignal.timeout(2500) });
    const json = await res.json();
    const map = new Map((json.data || []).map((r) => [r.from.replace(/\/$/, '') || '/', r]));
    globalThis.__pzRedirects = { at: Date.now(), map };
    return map;
  } catch {
    globalThis.__pzRedirects = { at: Date.now() - TTL + 30000, map: cached?.map || new Map() }; // retry in 30s
    return globalThis.__pzRedirects.map;
  }
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const map = await loadRedirects();
  if (!map.size) return NextResponse.next();
  const key = pathname.replace(/\/$/, '') || '/';
  const hit = map.get(key) || map.get(decodeURIComponent(key));
  if (!hit) return NextResponse.next();
  const dest = /^https?:\/\//.test(hit.to) ? hit.to : new URL(hit.to, request.url);
  return NextResponse.redirect(dest, hit.permanent ? 308 : 307);
}

export const config = {
  // Skip admin, API, Next internals and static files
  matcher: ['/((?!admin|api|_next|uploads|icon|favicon|robots.txt|sitemap.xml|.*\\.[a-z0-9]{2,5}$).*)'],
};
