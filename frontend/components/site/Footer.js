import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Youtube, Twitter, MapPin, Phone, Mail, ArrowUpRight, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import { telHref, whatsappHref, year } from '@/lib/format';
import { PROJECT_TYPES, PROJECT_TYPE, CALCULATORS, GUIDES, projectHref } from '@/lib/site-nav';

const SOCIAL = [
  ['facebook', Facebook, 'Facebook'],
  ['instagram', Instagram, 'Instagram'],
  ['linkedin', Linkedin, 'LinkedIn'],
  ['youtube', Youtube, 'YouTube'],
  ['x', Twitter, 'X'],
];

export default function Footer({ site, landing = [], explore = {} }) {
  const c = site.contact || {};
  const copyright = (site.footer?.copyright || `© {year} ${site.siteName}. All rights reserved.`).replace('{year}', year());

  // "Projects by location" – only combinations that actually have inventory
  const byLocation = PROJECT_TYPES.flatMap((t) => (explore.matrix?.[t.key] || []).slice(0, 4).map((l) => ({ type: t, loc: l }))).slice(0, 16);
  const featured = (explore.developers || []).slice(0, 8);

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-white/70">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-wine-700/25 blur-3xl" />
      <div className="container-x relative grid gap-12 pb-12 pt-20 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Logo site={site} light />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/60">{site.footer?.about}</p>
          {site.company?.reraNumber && (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[12.5px] font-semibold text-white/80">
              <ShieldCheck size={15} className="text-gold-300" /> {site.company.reraLabel || 'RERA No.'} {site.company.reraNumber}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-2">
            {SOCIAL.filter(([k]) => site.social?.[k]).map(([k, Icon, label]) => (
              <a key={k} href={site.social[k]} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-white hover:text-white">
                <Icon size={16} />
              </a>
            ))}
            {c.googleBusinessUrl && (
              <a href={c.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[12px] font-bold text-white/70 transition hover:border-white hover:text-white">
                Google Business <ArrowUpRight size={13} />
              </a>
            )}
          </div>

          <ul className="mt-8 space-y-4 text-[15px]">
            {c.address && (
              <li className="flex gap-3">
                <MapPin size={17} className="mt-1 shrink-0 text-gold-300" />
                <address className="not-italic leading-relaxed text-white/70">{c.address}</address>
              </li>
            )}
            {c.phone && (
              <li className="flex gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-gold-300" />
                <a href={telHref(c.phone)} className="text-white hover:text-wine-100">{c.phone}</a>
              </li>
            )}
            {c.email && (
              <li className="flex gap-3">
                <Mail size={17} className="mt-0.5 shrink-0 text-gold-300" />
                <a href={`mailto:${c.email}`} className="text-white hover:text-wine-100">{c.email}</a>
              </li>
            )}
          </ul>
          {c.whatsapp && (
            <a href={whatsappHref(c.whatsapp, c.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-ghost-light mt-7 !py-3">
              Chat on WhatsApp
            </a>
          )}
        </div>

        <FooterCol title="Quick links" className="lg:col-span-2">
          {[
            ['/about', 'About us'],
            ['/director-message', 'Director’s message'],
            ['/services', 'Services'],
            ['/developers', 'Our partners'],
            ['/awards', 'Awards'],
            ['/careers', 'Careers'],
            ['/blog', 'Blog'],
            ['/contact', 'Contact us'],
          ].map(([href, label]) => (
            <FooterLink key={href} href={href}>{label}</FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Projects" className="lg:col-span-2">
          {PROJECT_TYPES.map((t) => (
            <FooterLink key={t.key} href={projectHref(t.key)}>{t.label}{explore.types?.[t.key] ? ` (${explore.types[t.key]})` : ''}</FooterLink>
          ))}
          <FooterLink href="/properties">All properties</FooterLink>
          <FooterLink href="/locations">Locations</FooterLink>
        </FooterCol>

        <FooterCol title="Buyer guide" className="lg:col-span-2">
          {GUIDES.filter((g) => g.href !== '/calculators').map((g) => (
            <FooterLink key={g.href} href={g.href}>{g.label}</FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Calculators" className="lg:col-span-2">
          {CALCULATORS.map((k) => (
            <FooterLink key={k.slug} href={`/calculators/${k.slug}`}>{k.label}</FooterLink>
          ))}
        </FooterCol>
      </div>

      {(byLocation.length > 0 || featured.length > 0) && (
        <div className="border-t border-white/10">
          <div className="container-x grid gap-8 py-10 lg:grid-cols-12">
            {byLocation.length > 0 && (
              <div className="lg:col-span-8">
                <h2 className="mb-4 font-display text-[14px] font-bold !text-white">Projects by location</h2>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
                  {byLocation.map(({ type, loc }) => (
                    <li key={`${type.key}-${loc.slug}`}>
                      <Link href={projectHref(type.key, loc.slug)} className="text-white/50 hover:text-white">{PROJECT_TYPE[type.key].short} in {loc.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {featured.length > 0 && (
              <div className="lg:col-span-4">
                <h2 className="mb-4 font-display text-[14px] font-bold !text-white">Developers</h2>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
                  {featured.map((d) => (
                    <li key={d.slug}>
                      <Link href={`/developers/${d.slug}`} className="text-white/50 hover:text-white">{d.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {landing.length > 0 && (
        <div className="border-t border-white/10">
          <div className="container-x flex flex-wrap gap-x-6 gap-y-2 py-6 text-[12px] text-white/45">
            {landing.map((l) => (
              <Link key={l.slug} href={`/${l.slug}`} className="hover:text-white">{l.heading}</Link>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-white/10">
        <p className="container-x py-6 text-[11.5px] leading-relaxed text-white/40">
          {site.legal?.disclaimer ||
            'Project information, prices and images are indicative, based on developer and market sources, and may change without notice. Please verify all details, including RERA registration, with the developer before making any booking or payment.'}
        </p>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 pb-24 text-[12px] text-white/45 sm:flex-row sm:items-center sm:justify-between md:pb-6">
          <p>{copyright}</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link>
            <Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, className = '', children }) {
  return (
    <div className={className}>
      <h2 className="mb-6 font-display text-[15px] font-bold !text-white">{title}</h2>
      <ul className="space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }) {
  return (
    <li className="list-none">
      <Link href={href} className="text-[14.5px] text-white/60 transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}
