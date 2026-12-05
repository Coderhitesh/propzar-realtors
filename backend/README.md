# Propzar Realtors – Website, Admin CMS & API

```
propzar-realtors/
├── backend/     Node.js + Express 5 + MongoDB (Mongoose) REST API   → :5000
└── frontend/    Next.js 16 (App Router, JavaScript, Tailwind 4)      → :3000
                 public website  (app/(website)/…)
                 admin panel     (app/admin/…)  → /admin
                 revalidate hook (app/api/revalidate)
```

Browser → Next.js. Next.js rewrites `/api/v1/*` to the Express API, so the admin's refresh-token cookie stays first-party.
Server components call the API directly over `API_URL` with ISR caching. When an admin saves something, the API calls `/api/revalidate` and the updated content goes live immediately.

---

## 1. Local setup

Requirements: Node 20+ and MongoDB 6+ (local or Atlas).

```bash
# API
cd backend
cp .env.example .env          # set MONGODB_URI, JWT_ACCESS_SECRET, SEED_ADMIN_*, SMTP_*, REVALIDATE_SECRET
npm install
npm run seed                  # super admin + business info + categories + locations + 6 SEO landing pages
npm run dev                   # https://api.propzaarrealtors.com/api/v1/health

# Website + admin
cd ../frontend
cp .env.example .env.local    # API_URL, NEXT_PUBLIC_MEDIA_URL, NEXT_PUBLIC_SITE_URL, REVALIDATE_SECRET (same as API)
npm install
npm run dev                   # http://localhost:3000   admin: http://localhost:3000/admin
```

Generate secrets with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

To create or reset an admin: `npm run create-admin -- "Name" email@x.com 'StrongPass#2026' superadmin`

## 2. Cloudflare R2 image storage

1. Cloudflare → R2 → **Create bucket** (e.g. `propzar-media`).
2. Bucket → Settings → **Public access**: connect a custom domain such as `media.propzarrealtors.com` (recommended), or enable the r2.dev URL.
3. R2 → **Manage API tokens** → create a token with *Object Read & Write* on that bucket. Copy the Access Key ID and Secret.
4. In `backend/.env` set:
   ```
   STORAGE_DRIVER=r2
   R2_ACCOUNT_ID=<account id>
   R2_ACCESS_KEY_ID=...
   R2_SECRET_ACCESS_KEY=...
   R2_BUCKET=propzar-media
   R2_PUBLIC_URL=https://media.propzarrealtors.com
   ```
5. In the frontend env, set `NEXT_PUBLIC_R2_PUBLIC_URL=https://media.propzarrealtors.com` (needed by next/image), then rebuild.

Uploads are validated, resized and converted to WebP, then stored at `YYYY/MM/name.webp` in the bucket. Deleting an image in the Media library also deletes it from R2. Set `STORAGE_DRIVER=local` to keep storing files in `backend/uploads`.

## 3. Demo data (sample properties)

```bash
npm run seed            # base data (run first)
npm run seed:demo       # 10 sample properties + hero slider (3 slides) + category/location/about images
npm run seed:demo:remove  # deletes all demo properties
```
Demo listings are marked with a **Demo** badge in Admin → Properties. Prices and photos (free Unsplash images) are only examples, so replace them before launch.

## 4. Hero slider
Admin → Website content → Homepage → **Hero slider**: add up to 8 slides, each with its own image, eyebrow, heading, *accent words* (shown in gold italic), description and button. You can reorder slides and set the autoplay speed. The first slide's heading is the page's H1.

## 5. Production (VPS + Nginx + PM2)

```bash
# backend/.env → NODE_ENV=production, COOKIE_SECURE=true, TRUST_PROXY=1,
#                CORS_ORIGINS=https://www.propzarrealtors.com, FRONTEND_URL=https://www.propzarrealtors.com,
#                PUBLIC_API_URL=https://api.propzarrealtors.com
cd backend && npm ci --omit=dev && pm2 start server.js --name propzar-api

# frontend/.env.production → API_URL=http://127.0.0.1:5000
#                            NEXT_PUBLIC_MEDIA_URL=https://api.propzarrealtors.com
#                            NEXT_PUBLIC_SITE_URL=https://www.propzarrealtors.com
cd frontend && npm ci && npm run build && pm2 start npm --name propzar-web -- start
```

Nginx: `www.propzarrealtors.com → 127.0.0.1:3000` and `api.propzarrealtors.com → 127.0.0.1:5000`. Set `client_max_body_size 50m` on the API, and redirect the non-www domain to www.
Back up MongoDB and `backend/uploads/` regularly.

After deploying, go to **Admin → SEO** and set the Site URL to `https://www.propzarrealtors.com`.

## 6. Launch checklist (owner inputs needed)

| Item | Where |
|---|---|
| Upload the official logo (dark and white versions) | Admin → Website content → Branding |
| Replace `app/icon.svg` with a favicon exported from the logo | frontend/app/icon.svg |
| Hero photography (licensed, ≥2000px wide) | Website content → Homepage |
| Confirm business hours (24×7 or a schedule). They stay hidden until then | Website content → Contact & hours |
| Paste the exact Google Maps embed and lat/lng from your Business Profile pin | Website content → Contact & hours |
| SMTP credentials for enquiry e-mails | backend/.env |
| GA4 ID and Search Console verification | Website content → Social & analytics |
| Have a lawyer review the Privacy Policy and Terms drafts | Website content → Legal |
| Add real properties, testimonials and blog posts | Admin |

The seed deliberately creates **no** properties, prices, testimonials, ratings, RERA numbers or awards. Everything public must be real data entered by your team.

## 7. Feature map

**Website:** home (hero search, featured, categories, locations, why us, about, process, testimonials, map, insights, enquiry), About, Services, Contact, Properties (filters, sort, grid/list, pagination), property detail (gallery and lightbox, specs, amenities, floor plans, project details, map, sticky enquiry, WhatsApp, similar listings), Locations and location pages, 6 SEO landing pages (admin-managed, unique copy, FAQs), Blog (categories, related posts, author, reading time), legal pages, 404, mobile contact bar, floating WhatsApp button.

**SEO:** per-page metadata with admin overrides, canonicals, OG and Twitter tags, JSON-LD (RealEstateAgent/LocalBusiness, WebSite + SearchAction, BreadcrumbList, BlogPosting, Residence, FAQPage), dynamic `sitemap.xml` (with images), `robots.txt`, noindex on filter combinations and /admin, a redirect manager (proxy.js), and self-hosted fonts.

**Admin (/admin):** dashboard (stats, 30-day enquiry trend, pipeline, activity), properties (CRUD, publish/feature toggles, duplicate, gallery, SEO), enquiries (status pipeline, notes, follow-up date, history, CSV export, call/WhatsApp), blog (Tiptap editor, scheduling), testimonials, property types, locations, landing pages, media library, website content, SEO settings, redirects, admin users with role matrix (superadmin/admin/editor), profile and password.

**Security:** bcrypt (12 rounds), 15-minute JWT access token held in memory, httpOnly SameSite=Strict refresh cookie with rotation and reuse detection, account lockout, role-based access control, zod validation, sanitize-html for rich text, NoSQL-operator scrubbing, Helmet, CORS allow-list, rate limits (global, login, enquiry), a honeypot and time trap for enquiry spam, image re-encoding with sharp (rejects disguised files, strips EXIF), CSV formula-injection guard, timing-safe revalidate secret.

## Market projects import (Projects menu inventory)

`scripts/data/market-projects.txt` holds ~210 developer projects (Luxury, Affordable, Commercial, Gated Plots, Builder Floors) across Gurugram, Sohna and Delhi NCR – project, developer, sector, configurations, sizes, indicative price and status only. No photos, descriptions, RERA numbers or ratings are copied.

```bash
npm run seed                       # categories / base locations (once)
npm run seed:projects -- --dry     # validate the data file, no DB
npm run seed:projects              # import (published) + micro-market locations
npm run seed:projects -- --draft   # import as unpublished drafts instead
npm run seed:projects:remove       # delete everything this import created
```

Re-running only updates the fields the import owns – images, descriptions, SEO and featured flags edited in the admin are kept.
Prices are indicative: review them (Admin → Properties) before going live, and upload real project photos/brochures.

## Rebrand: Gurugram & Delhi NCR positioning

Copy, hero slider, SEO and keyword landing pages now target Gurugram & Delhi NCR (see `scripts/data/branding.js`).
For a database seeded earlier with Sohna-focused content:

```bash
npm run rebrand                 # replaces copy that still mentions Sohna/villas, new hero slides (high-rise & commercial),
                                # SEO, location order, Sohna landing pages → unpublished, Gurugram ones added,
                                # removes demo listings and the villa project
npm run rebrand -- --force      # also overwrite fields you already edited in the admin
npm run rebrand -- --keep-demo  # keep `seed:demo` properties
```
The office address is not changed. Fresh installs get the new positioning automatically from `npm run seed`.
