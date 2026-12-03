/** @type {import('next').NextConfig} */

// Internal URL used by the Next.js server to reach the Express API (e.g. http://127.0.0.1:5000)
const API_URL = (process.env.API_URL || 'https://api.propzaarrealtors.com').replace(/\/$/, '');
// Public URL where uploaded images are served from (usually the API's public domain)
const MEDIA_URL = (process.env.NEXT_PUBLIC_MEDIA_URL || API_URL).replace(/\/$/, '');

const media = new URL(MEDIA_URL);

// Extra image hosts: Cloudflare R2 public URL / custom CDN domain + Unsplash (demo seed images)
const extraHosts = [process.env.NEXT_PUBLIC_R2_PUBLIC_URL, ...(process.env.IMAGE_HOSTS || '').split(',')]
  .map((h) => (h || '').trim())
  .filter(Boolean)
  .map((h) => new URL(h.startsWith('http') ? h : `https://${h}`));
const isLocal = ['localhost', '127.0.0.1', '0.0.0.0'].includes(media.hostname);

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: media.protocol.replace(':', ''),
        hostname: media.hostname,
        ...(media.port ? { port: media.port } : {}),
        pathname: '/uploads/**',
      },
      ...extraHosts.map((u) => ({ protocol: u.protocol.replace(':', ''), hostname: u.hostname, pathname: '/**' })),
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
    ],
    // Allows the optimizer to fetch from a local API during development only
    dangerouslyAllowLocalIP: isLocal,
  },

  // Browser → same-origin /api/v1 → Express. Keeps the refresh-token cookie first-party.
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: `${API_URL}/api/v1/:path*` }];
  },

  async headers() {
    const security = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
    ];
    return [
      { source: '/:path*', headers: security },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default nextConfig;
