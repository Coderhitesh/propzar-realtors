'use client';

import { useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { BUDGETS, SORT_OPTIONS, STATUS_LABELS } from '@/lib/config';
import { PROJECT_TYPES } from '@/lib/site-nav';
import { cx } from '@/lib/format';

/** Sidebar filters + toolbar for /properties. State lives in the URL (shareable, SEO-crawlable). */
export default function ListingFilters({ params, locations = [], categories = [], total = 0, lockProjectType = false, locationBase = '', children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [drawer, setDrawer] = useState(false);
  const [q, setQ] = useState(params.q || '');

  const budgetValue = params.minPrice || params.maxPrice ? `${params.minPrice || 0}-${params.maxPrice || 0}` : '';

  const push = (patch) => {
    const sp = new URLSearchParams();
    const next = { ...params, ...patch };
    delete next.page;
    if (lockProjectType) delete next.projectType;
    if (locationBase) delete next.location;
    for (const [k, v] of Object.entries(next)) if (v) sp.set(k, v);
    start(() => router.push(`${pathname}${sp.toString() ? `?${sp}` : ''}`, { scroll: false }));
  };

  const setBudget = (val) => {
    if (!val) return push({ minPrice: '', maxPrice: '' });
    const [min, max] = val.split('-');
    return push({ minPrice: Number(min) ? min : '', maxPrice: Number(max) ? max : '' });
  };

  const active = ['q', 'location', 'type', 'projectType', 'segment', 'minPrice', 'maxPrice', 'status', 'luxury'].filter((k) => params[k] && !(lockProjectType && k === 'projectType'));

  const renderPanel = (pfx) => (
    <div className="space-y-7">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          push({ q });
        }}
      >
        <label className="field-label" htmlFor={`${pfx}-q`}>Search</label>
        <input id={`${pfx}-q`} className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Project, locality, developer" />
      </form>

      <Group label="Category">
        {[['', 'All'], ['residential', 'Residential'], ['commercial', 'Commercial']].map(([val, label]) => (
          <Chip key={val} on={(params.segment || '') === val} onClick={() => push({ segment: val })}>{label}</Chip>
        ))}
      </Group>

      <Group label="Location">
        <select className="field" value={params.location || ''} onChange={(e) => {
            if (!locationBase) return push({ location: e.target.value });
            const sp = new URLSearchParams(Object.entries(params).filter(([k, v]) => v && !['page', 'projectType', 'location'].includes(k)));
            const target = `${locationBase}${e.target.value ? `/${e.target.value}` : ''}${sp.toString() ? `?${sp}` : ''}`;
            return start(() => router.push(target, { scroll: false }));
          }} aria-label="Location">
          <option value="">All locations</option>
          {locations.map((l) => (
            <option key={l._id} value={l.slug}>{l.name}{l.count ? ` (${l.count})` : ''}</option>
          ))}
        </select>
      </Group>

      {!lockProjectType && (
        <Group label="Project category">
          <select className="field" value={params.projectType || ''} onChange={(e) => push({ projectType: e.target.value })} aria-label="Project category">
            <option value="">All projects</option>
            {PROJECT_TYPES.map((t) => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
        </Group>
      )}

      <Group label="Property type">
        <select className="field" value={params.type || ''} onChange={(e) => push({ type: e.target.value })} aria-label="Property type">
          <option value="">Any type</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>{c.name}{c.count ? ` (${c.count})` : ''}</option>
          ))}
        </select>
      </Group>

      <Group label="Budget">
        <select className="field" value={budgetValue} onChange={(e) => setBudget(e.target.value)} aria-label="Budget">
          <option value="">Any budget</option>
          {BUDGETS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
        <p className="mt-2 text-xs text-ink-500">Budget filters show listings with published pricing only.</p>
      </Group>

      <Group label="Availability">
        <select className="field" value={params.status || ''} onChange={(e) => push({ status: e.target.value })} aria-label="Availability">
          <option value="">Any status</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </Group>

      <label className="flex cursor-pointer items-center gap-3 text-[14px] text-ink-800">
        <input type="checkbox" className="h-4 w-4 accent-wine-700" checked={params.luxury === '1'} onChange={(e) => push({ luxury: e.target.checked ? '1' : '' })} />
        Luxury properties only
      </label>

      {active.length > 0 && (
        <button type="button" onClick={() => { setQ(''); start(() => router.push(pathname, { scroll: false })); }} className="link-arrow">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-[110px]">{renderPanel('d')}</div>
      </aside>

      <div>
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <p className="text-[14px] text-ink-600" aria-live="polite">
            {pending ? 'Updating…' : (
              <>
                <span className="font-semibold text-ink-900">{total}</span> {total === 1 ? 'property' : 'properties'} found
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDrawer(true)} className="btn-outline !px-4 !py-2.5 lg:hidden">
              <SlidersHorizontal size={15} /> Filters{active.length ? ` (${active.length})` : ''}
            </button>
            <label className="sr-only" htmlFor="sort">Sort</label>
            <select id="sort" className="field !w-auto !py-2.5" value={params.sort || 'featured'} onChange={(e) => push({ sort: e.target.value === 'featured' ? '' : e.target.value })}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <div className="hidden overflow-hidden rounded-xl border border-line sm:flex" role="group" aria-label="Layout">
              <button type="button" onClick={() => push({ view: '' })} aria-pressed={params.view !== 'list'} aria-label="Grid view" className={cx('p-2.5', params.view !== 'list' ? 'bg-ink-900 text-white' : 'text-ink-500')}>
                <LayoutGrid size={16} />
              </button>
              <button type="button" onClick={() => push({ view: 'list' })} aria-pressed={params.view === 'list'} aria-label="List view" className={cx('p-2.5', params.view === 'list' ? 'bg-ink-900 text-white' : 'text-ink-500')}>
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className={cx('pt-8 transition-opacity', pending && 'opacity-50')}>{children}</div>
      </div>

      {/* Mobile drawer */}
      <div className={cx('fixed inset-0 z-[70] lg:hidden', drawer ? 'visible' : 'invisible')} aria-hidden={!drawer}>
        <button type="button" aria-label="Close filters" onClick={() => setDrawer(false)} className={cx('absolute inset-0 bg-ink-950/50 transition-opacity', drawer ? 'opacity-100' : 'opacity-0')} />
        <div className={cx('absolute inset-y-0 right-0 w-[88%] max-w-sm overflow-y-auto bg-ivory p-6 transition-transform duration-300', drawer ? 'translate-x-0' : 'translate-x-full')}>
          <div className="mb-6 flex items-center justify-between">
            <p className="font-display text-2xl font-bold">Filters</p>
            <button type="button" onClick={() => setDrawer(false)} aria-label="Close filters"><X size={22} /></button>
          </div>
          {renderPanel('m')}
          <button type="button" onClick={() => setDrawer(false)} className="btn-primary mt-8 w-full">Show {total} results</button>
        </div>
      </div>
    </div>
  );
}

function Group({ label, children }) {
  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cx('rounded-full border px-3.5 py-2 text-[13px] font-semibold transition', on ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white text-ink-700 hover:border-ink-500')}
    >
      {children}
    </button>
  );
}
