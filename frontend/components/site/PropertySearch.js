'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Building2, Wallet } from 'lucide-react';
import { BUDGETS } from '@/lib/config';
import { cx } from '@/lib/format';

const TABS = [
  { key: '', label: 'All' },
  { key: 'residential', label: 'Residential' },
  { key: 'commercial', label: 'Commercial' },
];

function Cell({ icon: Icon, label, children }) {
  return (
    <label className="group flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-ink-900/[0.03] lg:px-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-wine-50 text-wine-700">
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">{label}</span>
        {children}
      </span>
    </label>
  );
}

/** Glass search panel used in the hero. Options come from the database. */
export default function PropertySearch({ locations = [], categories = [] }) {
  const router = useRouter();
  const [segment, setSegment] = useState('');
  const [v, setV] = useState({ location: '', type: '', budget: '' });
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const cats = categories.filter((c) => !segment || c.segment === segment || c.segment === 'both');

  const submit = (e) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (segment) sp.set('segment', segment);
    if (v.location) sp.set('location', v.location);
    if (v.type) sp.set('type', v.type);
    if (v.budget) {
      const [min, max] = v.budget.split('-');
      if (Number(min)) sp.set('minPrice', min);
      if (Number(max)) sp.set('maxPrice', max);
    }
    router.push(`/properties${sp.toString() ? `?${sp}` : ''}`);
  };

  const sel = 'mt-0.5 w-full cursor-pointer appearance-none truncate bg-transparent text-[15px] font-bold text-ink-900 focus:outline-none';

  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="flex gap-1" role="tablist" aria-label="Property category">
        {TABS.map((t) => (
          <button
            key={t.key || 'all'}
            type="button"
            role="tab"
            aria-selected={segment === t.key}
            onClick={() => setSegment(t.key)}
            className={cx(
              'rounded-t-2xl px-5 py-2.5 text-[13px] font-bold transition',
              segment === t.key ? 'bg-white text-wine-700' : 'bg-white/10 text-white/80 backdrop-blur hover:bg-white/20'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={submit}
        role="search"
        aria-label="Search properties"
        className="grid gap-1 rounded-3xl rounded-tl-none bg-white p-2 text-ink-900 shadow-(--shadow-glass) sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center"
      >
        <Cell icon={MapPin} label="Location">
          <select className={sel} value={v.location} onChange={set('location')} aria-label="Location">
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l._id} value={l.slug}>{l.name}</option>
            ))}
          </select>
        </Cell>
        <Cell icon={Building2} label="Property type">
          <select className={sel} value={v.type} onChange={set('type')} aria-label="Property type">
            <option value="">Any type</option>
            {cats.map((c) => (
              <option key={c._id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </Cell>
        <Cell icon={Wallet} label="Budget">
          <select className={sel} value={v.budget} onChange={set('budget')} aria-label="Budget">
            <option value="">Any budget</option>
            {BUDGETS.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </Cell>
        <button type="submit" className="btn-primary !rounded-2xl !py-4 sm:col-span-2 lg:col-span-1 lg:!px-8">
          <Search size={18} /> Search
        </button>
      </form>
    </div>
  );
}
