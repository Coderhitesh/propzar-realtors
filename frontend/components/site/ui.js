import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import JsonLd from './JsonLd';
import Accent from './Accent';
import SafeImage from './SafeImage';
import { breadcrumbSchema } from '@/lib/schema';
import { cx, mediaUrl } from '@/lib/format';

/** Section heading. Wrap words in *asterisks* to render them in the italic accent. */
export function SectionHeading({ eyebrow, title, intro, align = 'left', light = false, as: As = 'h2', action, className = '' }) {
  const center = align === 'center';
  return (
    <div className={cx('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', center && 'items-center text-center md:flex-col md:items-center', className)}>
      <div className={cx('max-w-2xl', center && 'mx-auto')}>
        {eyebrow && <p className={cx('eyebrow', light && 'eyebrow-light')}>{eyebrow}</p>}
        <As className={cx('h-section mt-4', light && '!text-white')}>{typeof title === 'string' ? <Accent text={title} light={light} auto /> : title}</As>
        {intro && <p className={cx('lede mt-4', light && '!text-white/70')}>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ items, siteUrl, light = false }) {
  const all = [{ label: 'Home', href: '/' }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className={cx('text-[13px] font-medium', light ? 'text-white/65' : 'text-ink-500')}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={`${it.label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight size={13} className="opacity-50" />}
              {it.href && i < all.length - 1 ? (
                <Link href={it.href} className={cx('transition-colors', light ? 'hover:text-white' : 'hover:text-wine-700')}>{it.label}</Link>
              ) : (
                <span aria-current="page" className={light ? 'text-gold-300' : 'text-wine-700'}>{it.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(all, siteUrl)} />
    </>
  );
}

/** Inner-page header: dark image banner with gradient */
export function PageHero({ eyebrow, title, intro, crumbs, siteUrl, children, image }) {
  return (
    <section className="relative isolate overflow-hidden bg-wine-950 pt-[72px] text-white lg:pt-[118px]">
      <div className="absolute inset-0 -z-10">
        {image ? (
          <SafeImage src={mediaUrl(image.url || image)} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />
        ) : (
          <div className="dots absolute inset-0" />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-wine-950/95 via-wine-900/80 to-ink-950/70" />
        <div className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-wine-600/30 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 h-[360px] w-[360px] rounded-full bg-wine-600/15 blur-3xl" />
      </div>
      <div className="container-x relative pb-16 pt-10 sm:pb-20 sm:pt-14">
        {crumbs && <Breadcrumbs items={crumbs} siteUrl={siteUrl} light />}
        <div className="mt-8 max-w-3xl">
          {eyebrow && <p className="eyebrow eyebrow-light">{eyebrow}</p>}
          <h1 className="mt-5 font-display text-[2.4rem] font-extrabold leading-[1.06] !text-white sm:text-5xl lg:text-[3.6rem]">
            {typeof title === 'string' ? <Accent text={title} light /> : title}
          </h1>
          {intro && <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-white/75 sm:text-lg">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function Ridge({ className }) {
  return (
    <svg viewBox="0 0 800 120" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 120 L0 92 L70 70 L120 82 L190 44 L250 66 L320 30 L380 58 L450 40 L520 72 L590 36 L660 60 L730 48 L800 70 L800 120Z" fill="currentColor" />
    </svg>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-ink-300/70 bg-white px-6 py-16 text-center">
      <p className="text-2xl font-bold text-ink-900">{title}</p>
      {text && <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink-600">{text}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}

export function Faq({ items = [], light = false }) {
  const list = items.filter((f) => f.question && f.answer);
  if (!list.length) return null;
  return (
    <div className="space-y-3">
      {list.map((f, i) => (
        <details key={i} className={cx('group rounded-2xl border px-6 py-5 transition open:shadow-(--shadow-card) [&_summary::-webkit-details-marker]:hidden', light ? 'border-white/10 bg-white/5' : 'border-line bg-white')}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
            <h3 className={cx('text-[1.05rem] font-bold leading-snug sm:text-lg', light ? '!text-white' : '')}>{f.question}</h3>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wine-50 text-wine-700 transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
              <Plus size={18} />
            </span>
          </summary>
          <p className={cx('mt-3 max-w-3xl text-[15.5px] leading-relaxed', light ? 'text-white/65' : 'text-ink-600')}>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function RichText({ html, className = '' }) {
  if (!html) return null;
  // HTML is sanitised server-side (sanitize-html) before it is stored
  // eslint-disable-next-line react/no-danger
  return <div className={cx('prose-propzar', className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MapEmbed({ src, title = 'Map', className = '' }) {
  if (!src) return null;
  return <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className={cx('h-full min-h-[320px] w-full border-0', className)} allowFullScreen />;
}
