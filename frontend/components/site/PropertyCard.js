import Link from 'next/link';
import { MapPin, BedDouble, Maximize2, ArrowUpRight, Sparkles } from 'lucide-react';
import SafeImage from './SafeImage';
import ProjectArt from './ProjectArt';
import { PROJECT_TYPE } from '@/lib/site-nav';
import { EnquireButton } from './EnquiryProvider';
import { STATUS_LABELS } from '@/lib/config';
import { areaLabel, mediaUrl, priceLabel, cx } from '@/lib/format';

const STATUS_COLOR = {
  'new-launch': 'bg-emerald-500 text-white',
  'ready-to-move': 'bg-sky-600 text-white',
  'under-construction': 'bg-amber-500 text-ink-900',
  'limited-availability': 'bg-wine-600 text-white',
  'sold-out': 'bg-ink-700 text-white',
};

function Badges({ p }) {
  return (
    <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
      {p.status && p.status !== 'available' && (
        <span className={cx('rounded-full px-3 py-1 text-[11px] font-bold shadow-sm', STATUS_COLOR[p.status] || 'bg-white text-ink-900')}>{STATUS_LABELS[p.status]}</span>
      )}
      {p.isLuxury && (
        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-3 py-1 text-[11px] font-bold text-ink-900 shadow-sm">
          <Sparkles size={11} /> Luxury
        </span>
      )}
    </div>
  );
}

export default function PropertyCard({ p, variant = 'grid', priority = false }) {
  const price = priceLabel(p.price);
  const area = areaLabel(p.area);
  const config = p.configurations?.slice(0, 3).join(', ');
  const href = `/properties/${p.slug}`;
  const loc = [p.locality, p.location?.name].filter(Boolean).join(', ');
  const img = p.images?.[0];
  const typeLabel = [PROJECT_TYPE[p.projectType]?.short || p.category?.name || (p.segment === 'commercial' ? 'Commercial' : 'Residential'), p.developer].filter(Boolean).join(' · ');
  const art = <ProjectArt p={p} />;

  if (variant === 'list') {
    return (
      <article className="group card grid overflow-hidden transition duration-500 hover:-translate-y-1 hover:shadow-(--shadow-lift) sm:grid-cols-[minmax(0,340px)_1fr]">
        <Link href={href} className="relative block aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-[250px]" tabIndex={-1} aria-hidden="true">
          <SafeImage src={img?.url ? mediaUrl(img.url) : ''} alt={img?.alt || p.title} fallback={art} fill sizes="(min-width:640px) 340px, 100vw" priority={priority} className="object-cover transition duration-700 group-hover:scale-105" />
          <Badges p={p} />
        </Link>
        <div className="flex flex-col p-6 sm:p-7">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-wine-600">{typeLabel}</p>
          <h3 className="mt-2 text-[1.35rem] font-bold leading-snug">
            <Link href={href} className="hover:text-wine-700">{p.title}</Link>
          </h3>
          {loc && <p className="mt-2 flex items-center gap-1.5 text-[14px] text-ink-500"><MapPin size={15} className="text-wine-600" /> {loc}</p>}
          {p.shortDescription && <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-ink-600">{p.shortDescription}</p>}
          <Specs config={config} area={area} />
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
            {price ? <p className="font-display text-2xl font-extrabold text-wine-700">{price}</p> : <span />}
            <div className="flex flex-wrap gap-2">
              <Link href={href} className="btn-outline whitespace-nowrap !px-5 !py-2.5">Details</Link>
              <EnquireButton property={{ _id: p._id, title: p.title }} source="listing" className="btn-primary whitespace-nowrap !px-5 !py-2.5" />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group card flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1.5 hover:shadow-(--shadow-lift)">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden" tabIndex={-1} aria-hidden="true">
        <SafeImage
          src={img?.url ? mediaUrl(img.url) : ''}
          alt={img?.alt || `${p.title}${p.location?.name ? `, ${p.location.name}` : ''}`}
          fallback={art}
          fill
          priority={priority}
          sizes="(min-width:1280px) 420px, (min-width:768px) 50vw, 100vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-950/75 to-transparent" />
        <Badges p={p} />
        {price && (
          <span className="absolute bottom-4 left-4 rounded-xl bg-white/95 px-3.5 py-2 shadow-lg backdrop-blur">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">{p.price?.onRequest && !p.price?.min ? 'Pricing' : 'Starting'}</span>
            <span className="block font-display text-[17px] font-extrabold leading-tight text-wine-700">{price}</span>
          </span>
        )}
        <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-ink-900 opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-wine-600">{typeLabel}</p>
        <h3 className="mt-2 text-[1.2rem] font-bold leading-snug">
          <Link href={href} className="transition-colors hover:text-wine-700">{p.title}</Link>
        </h3>
        {loc && (
          <p className="mt-2 flex items-center gap-1.5 text-[14px] text-ink-500">
            <MapPin size={15} className="shrink-0 text-wine-600" /> {loc}
          </p>
        )}
        <Specs config={config} area={area} />
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <Link href={href} className="btn-outline flex-1 whitespace-nowrap !px-3.5 !py-2.5 !text-[13px]">View details</Link>
          <EnquireButton property={{ _id: p._id, title: p.title }} source="property-card" className="btn-primary flex-1 whitespace-nowrap !px-3.5 !py-2.5 !text-[13px]">
            Enquire now
          </EnquireButton>
        </div>
      </div>
    </article>
  );
}

function Specs({ config, area }) {
  if (!config && !area) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold text-ink-700">
      {config && (
        <li className="inline-flex items-center gap-1.5 rounded-full bg-pearl px-3 py-1.5">
          <BedDouble size={14} className="text-wine-600" /> {config}
        </li>
      )}
      {area && (
        <li className="inline-flex items-center gap-1.5 rounded-full bg-pearl px-3 py-1.5">
          <Maximize2 size={13} className="text-wine-600" /> {area}
        </li>
      )}
    </ul>
  );
}
