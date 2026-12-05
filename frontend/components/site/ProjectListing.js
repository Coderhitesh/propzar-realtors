import Link from 'next/link';
import { MapPin } from 'lucide-react';
import PropertyCard from './PropertyCard';
import ListingFilters from './ListingFilters';
import Pagination from './Pagination';
import { EnquireButton } from './EnquiryProvider';
import { PageHero, EmptyState } from './ui';
import { cx } from '@/lib/format';

export const LISTING_KEYS = ['q', 'location', 'type', 'projectType', 'segment', 'minPrice', 'maxPrice', 'status', 'luxury', 'sort', 'view', 'page'];

export const pickParams = (sp, keys = LISTING_KEYS) => {
  const out = {};
  for (const k of keys) {
    const v = sp?.[k];
    if (typeof v === 'string' && v) out[k] = v.slice(0, 80);
  }
  return out;
};

/**
 * Listing page used by /projects/[type], /projects/[type]/[location] and /developers/[slug].
 * `chips` renders quick links (e.g. micro-markets with counts) above the grid.
 */
export default function ProjectListing({ hero, params, result, locations, categories, basePath, chips = [], lockProjectType = false, locationBase = '', children }) {
  const list = result.data || [];
  const meta = result.meta || { total: 0, page: 1, pages: 1 };
  const linkParams = Object.fromEntries(Object.entries(params).filter(([k]) => !(lockProjectType && k === 'projectType') && !(locationBase && k === 'location')));
  return (
    <>
      <PageHero {...hero} />
      <section className="container-x py-14 sm:py-20">
        {chips.length > 0 && (
          <nav aria-label="Refine by location" className="no-scrollbar -mx-1 mb-10 flex gap-2 overflow-x-auto px-1 pb-1">
            {chips.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className={cx('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold transition', c.active ? 'bg-wine-700 text-white' : 'bg-white text-ink-700 ring-1 ring-line hover:text-wine-700')}
              >
                {c.icon !== false && <MapPin size={13} />} {c.label}
                {typeof c.count === 'number' && <span className={cx('rounded-full px-1.5 text-[11px]', c.active ? 'bg-white/20' : 'bg-pearl')}>{c.count}</span>}
              </Link>
            ))}
          </nav>
        )}
        <ListingFilters params={params} locations={locations} categories={categories} total={meta.total} lockProjectType={lockProjectType} locationBase={locationBase}>
          {list.length ? (
            params.view === 'list' ? (
              <div className="space-y-6">{list.map((p) => <PropertyCard key={p._id} p={p} variant="list" />)}</div>
            ) : (
              <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 2xl:grid-cols-3">{list.map((p, i) => <PropertyCard key={p._id} p={p} priority={i < 2} />)}</div>
            )
          ) : (
            <EmptyState
              title="No projects match these filters"
              text="Try widening your search – or tell us exactly what you need and our consultant will look beyond the current listings."
              action={<EnquireButton source="listing-empty">Share your requirement</EnquireButton>}
            />
          )}
          <Pagination page={meta.page} pages={meta.pages} basePath={basePath} params={linkParams} />
        </ListingFilters>
        {children}
      </section>
    </>
  );
}
