import { Check } from 'lucide-react';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { slugify } from '@/lib/slug';
import { PageHero } from '@/components/site/ui';
import CtaBand from '@/components/site/CtaBand';
import { EnquireButton } from '@/components/site/EnquiryProvider';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'services', title: 'Real Estate Services in Gurugram', path: '/services' });
}

export default async function ServicesPage() {
  const { site, seo } = await getSettings();
  const s = site.services || {};
  const items = s.items || [];

  return (
    <>
      <PageHero eyebrow="Services" title={s.heading || 'Our services'} intro={s.intro} crumbs={[{ label: 'Services' }]} siteUrl={seo.siteUrl} />

      {items.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <nav aria-label="Services" className="no-scrollbar -mx-5 mb-14 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              {items.map((it) => (
                <a key={it.title} href={`#${slugify(it.title)}`} className="shrink-0 rounded-full border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-ink-700 hover:border-wine-600">
                  {it.title}
                </a>
              ))}
            </nav>
            <ol className="card divide-y divide-line px-6">
              {items.map((it, i) => (
                <li key={it.title} id={slugify(it.title)} className="scroll-mt-32 grid gap-8 py-12 lg:grid-cols-12 lg:py-16">
                  <span className="font-display text-5xl font-extrabold text-wine-700 lg:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                  <div className="lg:col-span-5">
                    <h2 className="font-display text-3xl font-bold leading-tight text-ink-900 sm:text-4xl">{it.title}</h2>
                    <EnquireButton source={`service:${slugify(it.title)}`} className="link-arrow mt-6">Enquire about this service →</EnquireButton>
                  </div>
                  <div className="lg:col-span-5 lg:col-start-8">
                    <p className="text-[1.05rem] leading-relaxed text-ink-600">{it.summary}</p>
                    {it.points?.length > 0 && (
                      <ul className="mt-6 space-y-3">
                        {it.points.map((pt) => (
                          <li key={pt} className="flex gap-3 text-[15px] text-ink-800">
                            <Check size={17} className="mt-0.5 shrink-0 text-wine-700" /> {pt}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {site.process?.steps?.length > 0 && (
        <section className="border-t border-line bg-pearl py-20 sm:py-24">
          <div className="container-x">
            <p className="eyebrow">How it works</p>
            <h2 className="h-section mt-4">{site.process.heading}</h2>
            <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {site.process.steps.map((st, i) => (
                <li key={i} className="border-t-2 border-wine-700 pt-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">Step {i + 1}</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-ink-900">{st.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-600">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <CtaBand site={site} />
    </>
  );
}
