import Link from 'next/link';
import { ArrowUpRight, Calculator } from 'lucide-react';
import EnquiryForm from './EnquiryForm';
import JsonLd from './JsonLd';
import { PageHero, Faq } from './ui';
import { faqSchema } from '@/lib/schema';
import { GUIDES, CALCULATORS } from '@/lib/site-nav';
import { cx } from '@/lib/format';

/** Two-column layout for buyer-guide / company pages: article + sticky sidebar (guides, calculators, enquiry). */
export default function GuidePage({ eyebrow = 'Buyer guide', title, intro, crumbs, siteUrl, current, faqs = [], source = 'guide', children, wide = false, sidebar = true }) {
  const faq = faqSchema(faqs);
  return (
    <>
      {faq && <JsonLd data={faq} />}
      <PageHero eyebrow={eyebrow} title={title} intro={intro} crumbs={crumbs} siteUrl={siteUrl} />
      <div className={cx('container-x grid gap-14 py-14 sm:py-20', sidebar && 'lg:grid-cols-12')}>
        <article className={cx('min-w-0', sidebar && (wide ? 'lg:col-span-9' : 'lg:col-span-8'))}>
          {children}
          {faqs.length > 0 && (
            <section className="mt-16" aria-labelledby="faq-h">
              <h2 id="faq-h" className="font-display text-3xl font-bold">Frequently asked questions</h2>
              <div className="mt-6"><Faq items={faqs} /></div>
            </section>
          )}
        </article>
        {sidebar && (
          <aside className={wide ? 'lg:col-span-3' : 'lg:col-span-4'}>
            <div className="sticky top-[110px] space-y-6">
              <nav aria-label="Buyer guide" className="card p-5">
                <p className="px-2 text-[12px] font-bold uppercase tracking-[0.14em] text-ink-500">Buyer guide</p>
                <ul className="mt-3 space-y-0.5">
                  {GUIDES.map((g) => (
                    <li key={g.href}>
                      <Link href={g.href} className={cx('flex items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold', current === g.href ? 'bg-wine-50 text-wine-700' : 'text-ink-700 hover:bg-pearl')}>
                        {g.label} <ArrowUpRight size={14} className="text-ink-300" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="card p-5">
                <p className="flex items-center gap-2 px-2 text-[12px] font-bold uppercase tracking-[0.14em] text-ink-500"><Calculator size={14} /> Calculators</p>
                <ul className="mt-3 space-y-0.5">
                  {CALCULATORS.map((k) => (
                    <li key={k.slug}>
                      <Link href={`/calculators/${k.slug}`} className={cx('block rounded-xl px-3 py-2 text-[14px] font-semibold', current === `/calculators/${k.slug}` ? 'bg-wine-50 text-wine-700' : 'text-ink-700 hover:bg-pearl')}>{k.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-6">
                <p className="eyebrow">Need help?</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-600">Ask a Propzar consultant – free, no obligation.</p>
                <div className="mt-5"><EnquiryForm source={source} compact showBudget={false} /></div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

/** Small prose helpers so guide pages stay readable */
export function H2({ children, id }) {
  return <h2 id={id} className="mt-14 scroll-mt-32 font-display text-[1.9rem] font-bold leading-tight text-ink-900 first:mt-0">{children}</h2>;
}
export function P({ children }) {
  return <p className="mt-4 text-[16.5px] leading-relaxed text-ink-600">{children}</p>;
}
export function UL({ items }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-[16px] leading-relaxed text-ink-600">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-wine-600" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
export function Table({ head, rows, caption }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[520px] text-left text-[14.5px]">
        {caption && <caption className="bg-pearl px-5 py-3 text-left text-[13px] font-bold text-ink-700">{caption}</caption>}
        <thead className="bg-pearl text-[12px] uppercase tracking-[0.08em] text-ink-500">
          <tr>{head.map((h) => <th key={h} className="px-5 py-3 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={cx('px-5 py-3 align-top', j === 0 ? 'font-semibold text-ink-900' : 'text-ink-600')}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Note({ children }) {
  return <p className="mt-6 rounded-2xl border-l-4 border-gold-500 bg-gold-100/60 p-5 text-[14.5px] leading-relaxed text-ink-700">{children}</p>;
}
