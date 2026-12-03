'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Building2, Tags, MapPin, Inbox, Newspaper, FolderTree, Quote, Image as ImageIcon, PanelsTopLeft,
  FileText, Search, ArrowRightLeft, Users, UserCircle2, LogOut, Menu, X, ExternalLink, Loader2,
} from 'lucide-react';
import AuthProvider, { useAuth } from './AuthProvider';
import { UiProvider } from './ui';
import { cx } from '@/lib/format';

const NAV = [
  { group: 'Overview', items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard', exact: true }] },
  {
    group: 'Listings',
    items: [
      { href: '/admin/properties', label: 'Properties', icon: Building2, perm: 'properties' },
      { href: '/admin/categories', label: 'Property types', icon: Tags, perm: 'taxonomy' },
      { href: '/admin/locations', label: 'Locations', icon: MapPin, perm: 'taxonomy' },
    ],
  },
  { group: 'Leads', items: [{ href: '/admin/enquiries', label: 'Enquiries', icon: Inbox, perm: 'enquiries' }] },
  {
    group: 'Content',
    items: [
      { href: '/admin/blogs', label: 'Blog posts', icon: Newspaper, perm: 'blogs' },
      { href: '/admin/blog-categories', label: 'Blog categories', icon: FolderTree, perm: 'blogs' },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Quote, perm: 'testimonials' },
      { href: '/admin/landing-pages', label: 'SEO landing pages', icon: PanelsTopLeft, perm: 'landing' },
      { href: '/admin/media', label: 'Media library', icon: ImageIcon, perm: 'media' },
    ],
  },
  {
    group: 'Website',
    items: [
      { href: '/admin/content', label: 'Website content', icon: FileText, perm: 'settings' },
      { href: '/admin/seo', label: 'SEO settings', icon: Search, perm: 'seo' },
      { href: '/admin/redirects', label: 'Redirects', icon: ArrowRightLeft, perm: 'redirects' },
    ],
  },
  {
    group: 'Settings',
    items: [
      { href: '/admin/users', label: 'Admin users', icon: Users, perm: 'users' },
      { href: '/admin/profile', label: 'My profile', icon: UserCircle2, perm: 'dashboard' },
    ],
  },
];

function Shell({ children }) {
  const { admin, ready, logout, can } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  if (pathname === '/admin/login') return children;
  if (!ready || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pearl text-ink-400">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  const active = (it) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(`${it.href}/`));

  const sidebar = (
    <nav className="flex h-full flex-col" aria-label="Admin">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white font-display text-lg text-wine-800">P</span>
        <span className="leading-tight">
          <span className="block font-display text-[15px] tracking-[0.08em] text-white">PROPZAR</span>
          <span className="block text-[9px] uppercase tracking-[0.3em] text-white/50">Admin</span>
        </span>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {NAV.map((g) => {
          const items = g.items.filter((it) => can(it.perm));
          if (!items.length) return null;
          return (
            <div key={g.group} className="mb-5">
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">{g.group}</p>
              <ul className="space-y-0.5">
                {items.map((it) => (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      className={cx(
                        'flex items-center gap-3 rounded-sm px-3 py-2 text-[13.5px] transition',
                        active(it) ? 'bg-white/10 font-semibold text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <it.icon size={16} className={active(it) ? 'text-wine-300' : ''} />
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-sm px-3 py-2 text-[13px] text-white/65 hover:bg-white/5 hover:text-white">
          <ExternalLink size={15} /> View website
        </a>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-[13px] text-white/65 hover:bg-white/5 hover:text-white">
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 bg-wine-950 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink-950/50" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-64 bg-wine-950">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button type="button" className="p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hidden text-[13px] text-ink-500 lg:block">Propzar Realtors · Content management</div>
          <Link href="/admin/profile" className="flex items-center gap-3">
            <span className="text-right leading-tight">
              <span className="block text-[13px] font-semibold text-ink-900">{admin.name}</span>
              <span className="block text-[11px] capitalize text-ink-500">{admin.role}</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wine-700 text-sm font-semibold text-white">{admin.name?.[0]}</span>
          </Link>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminRoot({ children }) {
  return (
    <AuthProvider>
      <UiProvider>
        <Shell>{children}</Shell>
      </UiProvider>
    </AuthProvider>
  );
}

/** Wrap a page that needs a permission */
export function RequirePerm({ perm, children }) {
  const { can } = useAuth();
  if (!can(perm)) {
    return (
      <div className="rounded-sm border border-line bg-white p-10 text-center">
        <p className="font-semibold text-ink-900">Access restricted</p>
        <p className="mt-1 text-sm text-ink-500">Your role does not have permission to view this section.</p>
      </div>
    );
  }
  return children;
}
