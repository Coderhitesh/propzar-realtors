'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Phone, X, ArrowUpRight, Mail, MapPin, ChevronDown, Calculator } from 'lucide-react';
import Logo from './Logo';
import { useEnquiry } from './EnquiryProvider';
import { cx, telHref } from '@/lib/format';
import { MENU } from '@/lib/site-nav';

export const NAV = MENU;

export default function Header({ site, transparentOnTop = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const pathname = usePathname();
  const { open: openEnquiry } = useEnquiry();
  const overlay = transparentOnTop && pathname === '/' && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setOpen(false);
    setExpanded(null);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const isActive = (item) => {
    if (item.href === '/') return pathname === '/';
    if (item.children) return item.children.some((c) => c.href !== '/' && pathname.startsWith(c.href.split('?')[0]));
    return pathname.startsWith(item.href);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Top strip */}
      <div className={cx('hidden transition-all duration-500 lg:block', scrolled ? 'h-0 overflow-hidden opacity-0' : 'h-10 opacity-100', overlay ? 'bg-transparent' : 'bg-wine-900')}>
        <div className="container-x flex h-10 items-center justify-between text-[12.5px] text-white/75">
          <span className="flex items-center gap-2"><MapPin size={13} className="text-gold-300" /> Real estate consultants · Gurugram &amp; Delhi NCR{site.establishedYear ? ` · Since ${site.establishedYear}` : ''}</span>
          <span className="flex items-center gap-6">
            <Link href="/calculators" className="flex items-center gap-1.5 hover:text-white"><Calculator size={13} /> Calculators</Link>
            {site.contact?.email && <a href={`mailto:${site.contact.email}`} className="flex items-center gap-1.5 hover:text-white"><Mail size={13} /> {site.contact.email}</a>}
            {site.contact?.phone && <a href={telHref(site.contact.phone)} className="flex items-center gap-1.5 font-bold text-white"><Phone size={13} className="text-gold-300" /> {site.contact.phone}</a>}
          </span>
        </div>
      </div>

      <div className={cx('transition-all duration-500', overlay ? 'bg-transparent' : 'border-b border-line/70 bg-white/90 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] backdrop-blur-xl')}>
        <div className="container-x flex h-[72px] items-center justify-between gap-6 lg:h-[78px]">
          <Logo site={site} light={overlay} />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className={cx('flex items-center gap-0.5 rounded-full p-1', overlay ? 'bg-white/10 ring-1 ring-white/15 backdrop-blur' : '')}>
              {MENU.map((n) => {
                const active = isActive(n);
                const linkCls = cx(
                  'flex items-center gap-1 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition',
                  active ? (overlay ? 'bg-white text-wine-800' : 'bg-wine-50 text-wine-700') : overlay ? 'text-white/85 hover:text-white' : 'text-ink-700 hover:text-wine-700'
                );
                if (!n.children) {
                  return (
                    <li key={n.label}>
                      <Link href={n.href} className={linkCls}>{n.label}</Link>
                    </li>
                  );
                }
                return (
                  <li key={n.label} className="group relative">
                    <Link href={n.href} className={linkCls} aria-haspopup="true">
                      {n.label} <ChevronDown size={14} className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                    </Link>
                    <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      <ul className="overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-(--shadow-lift)">
                        {n.children.map((c) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              className={cx('flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition', pathname === c.href ? 'bg-wine-50 text-wine-700' : 'text-ink-700 hover:bg-pearl hover:text-wine-700')}
                            >
                              {c.label}
                              <ArrowUpRight size={14} className="text-ink-300" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a href={telHref(site.contact?.phone)} aria-label="Call us" className={cx('hidden h-11 w-11 items-center justify-center rounded-full sm:flex xl:hidden', overlay ? 'bg-white/10 text-white' : 'bg-wine-50 text-wine-700')}>
              <Phone size={17} />
            </a>
            <button type="button" onClick={() => openEnquiry({ source: 'header' })} className={cx('hidden sm:inline-flex', overlay ? 'btn-gold !py-3' : 'btn-primary !py-3')}>
              Enquire now
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={cx('flex h-11 w-11 items-center justify-center rounded-full xl:hidden', overlay ? 'bg-white/10 text-white' : 'bg-pearl text-ink-900')}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <div id="mobile-nav" className={cx('fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-white transition-[opacity,visibility,transform] duration-300 xl:hidden', open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0')}>
        <nav aria-label="Mobile" className="container-x py-6">
          <ul className="space-y-1">
            {MENU.map((n) =>
              n.children ? (
                <li key={n.label}>
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => (v === n.label ? null : n.label))}
                    aria-expanded={expanded === n.label}
                    className={cx('flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-bold', isActive(n) ? 'bg-wine-50 text-wine-700' : 'text-ink-900 hover:bg-pearl')}
                  >
                    {n.label}
                    <ChevronDown size={18} className={cx('text-ink-400 transition-transform', expanded === n.label && 'rotate-180')} />
                  </button>
                  {expanded === n.label && (
                    <ul className="mb-2 ml-4 space-y-0.5 border-l border-line pl-3">
                      {n.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-xl px-3 py-2.5 text-[15px] font-semibold text-ink-700 hover:bg-pearl hover:text-wine-700">{c.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={n.label}>
                  <Link href={n.href} className={cx('flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-bold', isActive(n) ? 'bg-wine-50 text-wine-700' : 'text-ink-900 hover:bg-pearl')}>
                    {n.label}
                    <ArrowUpRight size={18} className="text-ink-400" />
                  </Link>
                </li>
              )
            )}
          </ul>
          <div className="mt-6 grid gap-3">
            <button type="button" onClick={() => { setOpen(false); openEnquiry({ source: 'mobile-menu' }); }} className="btn-primary w-full">Enquire now</button>
            <a href={telHref(site.contact?.phone)} className="btn-outline w-full"><Phone size={16} /> {site.contact?.phone}</a>
          </div>
          <p className="mt-6 rounded-2xl bg-pearl p-4 text-sm leading-relaxed text-ink-600">{site.contact?.address}</p>
        </nav>
      </div>
    </header>
  );
}
