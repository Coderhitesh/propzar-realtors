import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Youtube, Twitter, MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react';
import Logo from './Logo';
import { telHref, whatsappHref, year } from '@/lib/format';

const SOCIAL = [
  ['facebook', Facebook, 'Facebook'],
  ['instagram', Instagram, 'Instagram'],
  ['linkedin', Linkedin, 'LinkedIn'],
  ['youtube', Youtube, 'YouTube'],
  ['x', Twitter, 'X'],
];

export default function Footer({ site, categories = [], landing = [] }) {
  const c = site.contact || {};
  const copyright = (site.footer?.copyright || `© {year} ${site.siteName}. All rights reserved.`).replace('{year}', year());

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-white/70">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-wine-700/25 blur-3xl" />
      <div className="container-x relative grid gap-12 pb-12 pt-20 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Logo site={site} light />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/60">{site.footer?.about}</p>
          <div className="mt-8 flex gap-2">
            {SOCIAL.filter(([k]) => site.social?.[k]).map(([k, Icon, label]) => (
              <a
                key={k}
                href={site.social[k]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-white hover:text-white"
              >
                <Icon size={16} />
              </a>
            ))}
            {c.googleBusinessUrl && (
              <a
                href={c.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[12px] font-bold text-white/70 transition hover:border-white hover:text-white"
              >
                Google Business <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        </div>

        <FooterCol title="Quick links" className="lg:col-span-2">
          <ul className="space-y-3">
          {[
            ['/about', 'About us'],
            ['/properties', 'All properties'],
            ['/services', 'Services'],
            ['/locations', 'Locations'],
            ['/blog', 'Real estate insights'],
            ['/contact', 'Contact us'],
          ].map(([href, label]) => (
            <FooterLink key={href} href={href}>{label}</FooterLink>
          ))}
          </ul>
        </FooterCol>

        <FooterCol title="Property types" className="lg:col-span-2">
          <ul className="space-y-3">
          <FooterLink href="/residential-properties-in-sohna">Residential</FooterLink>
          <FooterLink href="/commercial-properties-in-sohna">Commercial</FooterLink>
          {categories.slice(0, 5).map((cat) => (
            <FooterLink key={cat._id} href={`/properties?type=${cat.slug}`}>{cat.name}</FooterLink>
          ))}
          <FooterLink href="/properties?luxury=1">Luxury properties</FooterLink>
          </ul>
        </FooterCol>

        <FooterCol title="Get in touch" className="lg:col-span-4">
          <ul className="space-y-4 text-[15px]">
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
        </FooterCol>
      </div>

      {landing.length > 0 && (
        <div className="border-t border-white/10">
          <div className="container-x flex flex-wrap gap-x-6 gap-y-2 py-6 text-[12px] text-white/45">
            {landing.map((l) => (
              <Link key={l.slug} href={`/${l.slug}`} className="hover:text-white">{l.heading}</Link>
            ))}
          </div>
        </div>
      )}

      {site.legal?.disclaimer && (
        <div className="border-t border-white/10">
          <p className="container-x py-6 text-[11.5px] leading-relaxed text-white/40">{site.legal.disclaimer}</p>
        </div>
      )}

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
      {children}
    </div>
  );
}

function FooterLink({ href, children }) {
  return (
    <li className="list-none">
      <Link href={href} className="text-[15px] text-white/60 transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}
