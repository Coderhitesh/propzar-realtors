import Image from 'next/image';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { mediaUrl } from '@/lib/format';
import { PageHero, RichText } from '@/components/site/ui';
import CtaBand from '@/components/site/CtaBand';
import { EnquireButton } from '@/components/site/EnquiryProvider';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'about', title: 'About Us', path: '/about' });
}

export default async function AboutPage() {
  const { site, seo } = await getSettings();
  const a = site.about || {};
  const why = site.whyChoose?.items || [];

  return (
    <>
      <PageHero
        eyebrow={a.eyebrow || 'About us'}
        title={a.heading || 'About Propzar Realtors'}
        intro={a.intro}
        crumbs={[{ label: 'About Us' }]}
        siteUrl={seo.siteUrl}
      />

      {/* Introduction */}
      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-wine-800">
              {a.image?.url ? (
                <Image src={mediaUrl(a.image.url)} alt={a.image.alt || 'Propzar Realtors'} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col justify-end p-10 text-white">
                  <span className="font-display text-[8rem] font-extrabold leading-none">{site.establishedYear || 2022}</span>
                  <span className="mt-4 text-sm uppercase tracking-[0.2em] text-white/60">Established in Sohna</span>
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="eyebrow">Who we are</p>
            <RichText html={a.body} className="mt-6" />
            {a.philosophy && (
              <div className="mt-10 border-t border-line pt-8">
                <p className="field-label">Our philosophy</p>
                <p className="mt-3 font-display text-2xl font-bold leading-relaxed text-ink-900">{a.philosophy}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mission / Vision */}
      {(a.mission || a.vision) && (
        <section className="grid border-y border-line md:grid-cols-2">
          {[
            ['Our mission', a.mission],
            ['Our vision', a.vision],
          ]
            .filter(([, v]) => v)
            .map(([t, v], i) => (
              <div key={t} className={`px-5 py-16 sm:px-12 lg:px-20 lg:py-24 ${i === 0 ? 'bg-wine-800 text-white' : 'bg-pearl'}`}>
                <p className={`eyebrow ${i === 0 ? 'eyebrow-light' : ''}`}>{t}</p>
                <p className={`mt-6 max-w-xl font-display text-3xl font-bold leading-snug ${i === 0 ? 'text-white' : 'text-ink-900'}`}>{v}</p>
              </div>
            ))}
        </section>
      )}

      {/* Journey */}
      {a.journey?.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-x">
            <p className="eyebrow">Our journey</p>
            <h2 className="h-section mt-4">Since {site.establishedYear || 2022}</h2>
            <ol className="mt-14 border-l border-ink-300 pl-8 sm:pl-12">
              {a.journey.map((j, i) => (
                <li key={i} className="relative pb-12 last:pb-0">
                  <span className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full bg-wine-700 ring-4 ring-ivory sm:-left-[53px]" />
                  <p className="font-display text-3xl font-bold text-wine-700">{j.year}</p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-ink-900">{j.title}</h3>
                  {j.text && <p className="mt-2 max-w-2xl text-ink-600">{j.text}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Values */}
      {a.values?.length > 0 && (
        <section className="border-t border-line bg-pearl py-20 sm:py-28">
          <div className="container-x">
            <p className="eyebrow">Our values</p>
            <h2 className="h-section mt-4 max-w-2xl">What guides every conversation</h2>
            <div className="mt-14 grid gap-px bg-ink-300/50 sm:grid-cols-2 lg:grid-cols-4">
              {a.values.map((v, i) => (
                <div key={i} className="bg-pearl p-8">
                  <span className="font-display text-sm text-wine-700">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-5 font-display text-2xl font-bold text-ink-900">{v.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why contact us */}
      {why.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Why contact us</p>
              <h2 className="h-section mt-4">{site.whyChoose?.heading}</h2>
              <EnquireButton source="about" className="btn-primary mt-8">Book a consultation</EnquireButton>
            </div>
            <ul className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
              {why.map((w, i) => (
                <li key={i} className="grid gap-2 py-6 sm:grid-cols-[1fr_1.4fr] sm:gap-8">
                  <h3 className="font-display text-xl font-bold text-ink-900">{w.title}</h3>
                  <p className="text-[15px] leading-relaxed text-ink-600">{w.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand site={site} />
    </>
  );
}
