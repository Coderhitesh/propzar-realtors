import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';

const ALLOWED = new Set(['properties', 'blogs', 'settings', 'testimonials', 'locations', 'categories', 'landing', 'redirects']);

const safeEqual = (a = '', b = '') => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Called by the Express API after admin edits so pages refresh immediately. */
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !safeEqual(request.headers.get('x-revalidate-secret'), secret)) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const tags = (Array.isArray(body.tags) ? body.tags : []).filter((t) => ALLOWED.has(t));
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  if (tags.includes('redirects')) globalThis.__pzRedirects = null;
  return NextResponse.json({ ok: true, revalidated: tags, at: Date.now() });
}
