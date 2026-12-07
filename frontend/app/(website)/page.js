import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, MapPin, Phone, Mail, Navigation, ShieldCheck, Landmark, Building2, Car, Scale, Headset,
  Gem, Home as HomeIcon, LandPlot, Store, Layers, BadgeCheck, Route, Handshake, Sparkles, Users, Calculator, Percent, Ruler, Table2, ArrowLeftRight,
} from 'lucide-react';
import { getSettings, getHome, getLocations, getCategories, getTestimonials, getExplore, getProperties } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { mediaUrl, telHref } from '@/lib/format';
import { PROJECT_TYPES, CALCULATORS, projectHref } from '@/lib/site-nav';
import { DEFAULT_HIGHLIGHTS, DEFAULT_DIFFERENTIATORS, DEFAULT_REGION } from '@/lib/content-defaults';
import HeroSlider from '@/components/site/HeroSlider';
import PropertySearch from '@/components/site/PropertySearch';
import PropertyCard from '@/components/site/PropertyCard';
import BlogCard from '@/components/site/BlogCard';
import Testimonials from '@/components/site/Testimonials';
import CtaBand from '@/components/site/CtaBand';
import EnquiryForm from '@/components/site/EnquiryForm';
import SafeImage from '@/components/site/SafeImage';
import Accent from '@/components/site/Accent';
import Tabs from '@/components/site/Tabs';
import { EnquireButton } from '@/components/site/EnquiryProvider';
import { SectionHeading, MapEmbed, EmptyState } from '@/components/site/ui';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'home', path: '/' });
}

const TYPE_ICON = { luxury: Gem, affordable: HomeIcon, plots: LandPlot, 'builder-floors': Layers, commercial: Store };
const HIGHLIGHT_ICONS = [Landmark, Building2, Car, Scale, Headset];
const DIFF_ICONS = [ShieldCheck, Route, BadgeCheck, Sparkles, Handshake];
const CALC_ICONS = { 'emi-calculator': Calculator, 'loan-eligibility-calculator': Percent, 'amortization-schedule': Table2, 'stamp-duty-calculator': Landmark, 'balance-transfer-calculator': ArrowLeftRight, 'area-converter': Ruler };
const NCR = 'New Delhi,Faridabad,Ghaziabad';

/** Turn legacy single-hero settings into slides */
function heroSlides(hero = {}) {
  if (hero.slides?.length) return hero.slides;
  const imgs = hero.images?.length ? hero.images : [null];
  return imgs.map((image) => ({
    image,
    eyebrow: hero.eyebrow,
    heading: hero.heading || 'Find your *dream address* in Gurugram',
    description: hero.description,
    ctaLabel: hero.primaryCta?.label,
    ctaHref: hero.primaryCta?.href,
  }));
}

export default async function HomePage() {
  const [{ site }, home, locations, categories, testimonials, explore, ncrCommercial, ncrLuxury] = await Promise.all([
    getSettings(),
    getHome(),
    getLocations(),
    getCategories(),
    getTestimonials(),
    getExplore(),
    getProperties({ city: NCR, projectType: 'commercial', limit: 6 }),
    getProperties({ city: NCR, projectType: 'luxury', limit: 6 }),
  ]);
  const hp = site.homepage || {};
  const c = site.contact || {};
  const year = site.establishedYear || 2022;
  const highlights = site.highlights?.length ? site.highlights : DEFAULT_HIGHLIGHTS;
  const diffs = site.differentiators?.length ? site.differentiators : DEFAULT_DIFFERENTIATORS;
  const region = { ...DEFAULT_REGION, ...(site.region || {}) };
  const devs = explore.developers || [];
  const gurugramLocs = (k) => (explore.matrix?.[k] || []).filter((l) => !['New Delhi', 'Faridabad', 'Ghaziabad'].includes(l.city));
  const southCount = ['sohna', 'sohna-road', 'southern-peripheral-road'].reduce(
    (sum, slug) => sum + PROJECT_TYPES.reduce((s, t) => s + ((explore.matrix?.[t.key] || []).find((l) => l.slug === slug)?.count || 0), 0),
    0
  );
  const stats = [
    { value: `${year}`, label: 'Serving buyers since' },
    explore.total ? { value: `${explore.total}+`, label: 'Projects listed' } : null,
    devs.length ? { value: `${devs.length}+`, label: 'Developers covered' } : null,
    { value: `${locations.filter((l) => l.count).length || locations.length}`, label: 'Micro-markets' },
  ].filter(Boolean);
  const regionStats = region.stats?.length
    ? region.stats
    : [
        southCount ? { value: `${southCount}`, label: 'Projects listed in South Gurugram (Sohna Road, SPR & Sohna)' } : null,
        explore.types?.plots ? { value: `${explore.types.plots}`, label: 'Gated plot projects' } : null,
        explore.types?.affordable ? { value: `${explore.types.affordable}`, label: 'Affordable housing projects' } : null,
      ].filter(Boolean);

  return (
    <>
      {/* ================================ HERO SLIDER ================================ */}
      <HeroSlider slides={heroSlides(site.hero)} autoplaySeconds={site.hero?.autoplaySeconds || 6} secondaryLabel={site.hero?.secondaryCta?.label || 'Talk to a consultant'}>
        <PropertySearch locations={locations} categories={categories} />
      </HeroSlider>

      {/* ================================ PROJECT TYPE TABS ================================ */}
      <section aria-label="Project categories" className="relative z-10 bg-wine-900 text-white">
        <div className="container-x grid grid-cols-2 gap-px py-2 sm:grid-cols-3 lg:grid-cols-5">
          {PROJECT_TYPES.map((t) => {
            const Icon = TYPE_ICON[t.key];
            return (
              <Link key={t.key} href={projectHref(t.key)} className="group flex items-center gap-3 rounded-2xl px-4 py-4 transition hover:bg-white/5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300 transition group-hover:bg-gold-500 group-hover:text-ink-900"><Icon size={20} /></span>
                <span>
                  <span className="block text-[14.5px] font-bold">{t.label}</span>
                  <span className="block text-[12px] text-white/55">{explore.types?.[t.key] ? `${explore.types[t.key]} projects` : 'View projects'}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ================================ SERVICE HIGHLIGHTS ================================ */}
      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-px py-6 sm:grid-cols-2 lg:grid-cols-5">
          {highlights.slice(0, 5).map((h, i) => {
            const Icon = HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length];
            return (
              <div key={h.title} className="flex gap-4 px-3 py-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-wine-50 text-wine-700"><Icon size={22} /></span>
                <div>
                  <h3 className="text-[15px] font-bold">{h.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-500">{h.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================ FEATURED ================================ */}
      <section className="py-20 sm:py-28" aria-labelledby="featured-h">
        <div className="container-x">
          <SectionHeading
            eyebrow="Handpicked for you"
            title={<span id="featured-h"><Accent text={hp.featuredHeading || 'Propzar *featured* projects'} auto /></span>}
            intro={hp.featuredIntro}
            action={<Link href="/properties" className="btn-outline shrink-0">View all properties <ArrowRight size={16} /></Link>}
          />
          <div className="mt-12">
            {home.featured?.length ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {home.featured.map((p, i) => <PropertyCard key={p._id} p={p} priority={i < 3} />)}
              </div>
            ) : (
              <EmptyState title="New listings are being curated" text="Share your requirement and we’ll send matching options directly." action={<EnquireButton source="featured-empty">Share your requirement</EnquireButton>} />
            )}
          </div>
        </div>
      </section>

      {/* ================================ BEST NEIGHBOURHOODS – GURUGRAM ================================ */}
      {Object.keys(explore.matrix || {}).length > 0 && (
        <section className="bg-pearl py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading align="center" eyebrow="Neighbourhoods" title={hp.locationsHeading || 'The best *neighbourhoods* in Gurugram'} intro="Pick a category, then a micro-market – every card opens the live list of projects there." />
            <Tabs
              align="center"
              className="mt-10"
              tabs={PROJECT_TYPES.filter((t) => gurugramLocs(t.key).length).map((t) => ({
                key: t.key,
                label: t.label,
                count: explore.types?.[t.key],
                content: (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {gurugramLocs(t.key).slice(0, 8).map((l) => (
                      <Link key={l.slug} href={projectHref(t.key, l.slug)} className="group relative isolate flex min-h-[230px] flex-col justify-end overflow-hidden rounded-3xl bg-wine-900 p-6 text-white">
                        {l.image?.url && <SafeImage src={mediaUrl(l.image.url)} alt={l.image.alt || l.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />}
                        {!l.image?.url && <span className="dots absolute inset-0 -z-10" />}
                        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950/90 via-ink-950/30 to-transparent" />
                        <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-900 opacity-0 transition group-hover:opacity-100"><ArrowUpRight size={18} /></span>
                        <span className="mb-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-bold backdrop-blur">
                          <MapPin size={13} /> {l.count} {l.count === 1 ? 'project' : 'projects'}
                        </span>
                        <h3 className="font-display text-2xl font-extrabold !text-white">{l.name}</h3>
                        <span className="mt-1 text-[13px] text-white/70">{t.short} · {l.city}</span>
                      </Link>
                    ))}
                  </div>
                ),
              }))}
            />
          </div>
        </section>
      )}

      {/* ================================ WHAT MAKES US DIFFERENT ================================ */}
      <section className="relative isolate overflow-hidden bg-ink-950 py-20 text-white sm:py-28">
        <div aria-hidden="true" className="dots absolute inset-0 -z-10 opacity-60" />
        <div aria-hidden="true" className="absolute -right-40 top-10 -z-10 h-[500px] w-[500px] rounded-full bg-wine-700/40 blur-3xl" />
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Why Propzar" title={site.whyChoose?.heading || 'What makes us *different*'} intro={site.whyChoose?.intro || 'A focused consultancy that puts the buyer’s interest first – before, during and after the purchase.'} light />
            <dl className="mt-10 grid grid-cols-2 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <dt className="text-[13px] font-semibold text-white/60">{s.label}</dt>
                  <dd className="mt-1 font-display text-4xl font-extrabold text-gold-300">{s.value}</dd>
                </div>
              ))}
            </dl>
            <EnquireButton source="why-choose" className="btn-gold mt-8">Speak with a consultant</EnquireButton>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {diffs.map((it, i) => {
              const Icon = DIFF_ICONS[i % DIFF_ICONS.length];
              return (
                <li key={it.title} className={`rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition duration-500 hover:-translate-y-1 hover:border-gold-500/40 ${i === diffs.length - 1 && diffs.length % 2 ? 'sm:col-span-2' : ''}`}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-500 to-gold-300 text-ink-900"><Icon size={22} /></span>
                  <h3 className="mt-5 text-lg font-bold !text-white">{it.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-white/60">{it.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ================================ DELHI NCR ================================ */}
      {(ncrCommercial.data?.length > 0 || ncrLuxury.data?.length > 0) && (
        <section className="py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Beyond Gurugram" title="Best *neighbourhoods* in Delhi NCR" intro="High-street commercial and landmark residences in New Delhi, Faridabad and Ghaziabad." action={<Link href={`/properties?city=${encodeURIComponent(NCR)}`} className="btn-outline shrink-0">All NCR projects <ArrowRight size={16} /></Link>} />
            <Tabs
              className="mt-10"
              tabs={[
                { key: 'commercial', label: 'Commercial', items: ncrCommercial.data, count: ncrCommercial.meta?.total },
                { key: 'luxury', label: 'Luxury Apartments', items: ncrLuxury.data, count: ncrLuxury.meta?.total },
              ]
                .filter((t) => t.items?.length)
                .map((t) => ({
                  key: t.key,
                  label: t.label,
                  count: t.count,
                  content: <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{t.items.map((p) => <PropertyCard key={p._id} p={p} />)}</div>,
                }))}
            />
          </div>
        </section>
      )}

      {/* ================================ SOUTH OF GURGAON ================================ */}
      <section className="overflow-hidden bg-pearl py-20 sm:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow">Know the market</p>
            <h2 className="h-section mt-4"><Accent text={region.heading} auto /></h2>
            <p className="lede mt-6">{region.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/south-of-gurgaon" className="btn-primary">Know more <ArrowRight size={16} /></Link>
              <Link href={projectHref('plots')} className="btn-outline">Gated plots</Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {regionStats.map((s, i) => (
              <div key={s.label} className={`rounded-3xl bg-white p-7 shadow-(--shadow-card) ${i === 0 ? 'sm:col-span-2' : ''}`}>
                <p className="font-display text-5xl font-extrabold text-wine-700">{s.value}</p>
                <p className="mt-2 text-[14.5px] font-semibold text-ink-600">{s.label}</p>
              </div>
            ))}
            <Link href="/gurgaon-sector-guide" className="group flex items-center justify-between rounded-3xl bg-gradient-to-br from-wine-700 to-wine-900 p-7 text-white sm:col-span-2">
              <span>
                <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-gold-300">Sector guide</span>
                <span className="mt-1 block font-display text-xl font-bold">Which sector belongs to which corridor?</span>
              </span>
              <ArrowUpRight className="transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================ CALCULATORS ================================ */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Buyer’s toolkit" title="Plan your purchase with *calculators*" action={<Link href="/calculators" className="btn-outline shrink-0">All calculators <ArrowRight size={16} /></Link>} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CALCULATORS.map((k) => {
              const Icon = CALC_ICONS[k.slug] || Calculator;
              return (
                <Link key={k.slug} href={`/calculators/${k.slug}`} className="group card flex gap-5 p-6 transition hover:-translate-y-1 hover:shadow-(--shadow-lift)">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-wine-50 text-wine-700 transition group-hover:bg-wine-700 group-hover:text-white"><Icon size={22} /></span>
                  <span>
                    <span className="block text-[16px] font-bold text-ink-900">{k.label}</span>
                    <span className="mt-1 block text-[13.5px] leading-relaxed text-ink-500">{k.text}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================ TESTIMONIALS (real, admin-approved only) ================================ */}
      {hp.showTestimonials !== false && testimonials.length > 0 && (
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-wine-800 to-wine-950 py-20 text-white sm:py-28">
          <div aria-hidden="true" className="dots absolute inset-0 -z-10" />
          <div className="container-x">
            <SectionHeading align="center" eyebrow="Client words" title={hp.testimonialsHeading || 'Customer *testimonials*'} light />
            <div className="mt-12"><Testimonials items={testimonials} /></div>
          </div>
        </section>
      )}

      {/* ================================ DEVELOPERS ================================ */}
      {devs.length > 0 && (
        <section className="border-y border-line bg-white py-20">
          <div className="container-x">
            <SectionHeading align="center" eyebrow="Developers" title="Projects from *leading developers*" intro="Browse inventory by developer – from national names to regional specialists." />
            <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {devs.slice(0, 18).map((d) => (
                <li key={d.slug}>
                  <Link href={`/developers/${d.slug}`} className="group flex h-full flex-col items-center justify-center rounded-2xl border border-line px-3 py-5 text-center transition hover:border-wine-300 hover:bg-wine-50">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pearl font-display text-[15px] font-extrabold text-wine-700 group-hover:bg-white">
                      {d.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                    </span>
                    <span className="mt-3 text-[13.5px] font-bold leading-tight text-ink-900">{d.name}</span>
                    <span className="mt-1 text-[12px] text-ink-500">{d.count} {d.count === 1 ? 'project' : 'projects'}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-10 text-center"><Link href="/developers" className="link-arrow">All {devs.length} developers <ArrowRight size={14} /></Link></div>
          </div>
        </section>
      )}

      {/* ================================ TRUST + ENQUIRY ================================ */}
      <section className="py-20 sm:py-28" aria-labelledby="visit-h">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="card overflow-hidden">
            <div className="p-7 sm:p-10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-gold-100 px-4 py-2 text-[13px] font-bold text-gold-700"><Users size={15} /> Serving buyers since {year}</span>
                {site.company?.reraNumber && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-wine-50 px-4 py-2 text-[13px] font-bold text-wine-700"><ShieldCheck size={15} /> {site.company.reraLabel || 'RERA No.'} {site.company.reraNumber}</span>
                )}
              </div>
              <h2 id="visit-h" className="mt-6 text-3xl font-extrabold sm:text-4xl">Visit our <span className="accent">office</span></h2>
              {site.about?.intro && <p className="mt-4 text-[15px] leading-relaxed text-ink-600">{site.about.intro}</p>}
              <ul className="mt-8 space-y-4 text-[15px]">
                <li className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-wine-50 text-wine-700"><MapPin size={19} /></span>
                  <address className="not-italic leading-relaxed text-ink-700">{c.address}</address>
                </li>
                <li className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-wine-50 text-wine-700"><Phone size={19} /></span>
                  <a href={telHref(c.phone)} className="font-bold text-ink-900 hover:text-wine-700">{c.phone}</a>
                </li>
                <li className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-wine-50 text-wine-700"><Mail size={19} /></span>
                  <a href={`mailto:${c.email}`} className="font-semibold text-ink-900 hover:text-wine-700">{c.email}</a>
                </li>
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/about" className="btn-primary">Read more <ArrowRight size={16} /></Link>
                {c.directionsUrl && <a href={c.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline"><Navigation size={16} /> Get directions</a>}
              </div>
            </div>
            <div className="h-[280px] border-t border-line">{c.mapEmbedUrl ? <MapEmbed src={c.mapEmbedUrl} title="Propzar Realtors office location" className="!min-h-[280px]" /> : <div className="h-full bg-pearl" />}</div>
          </div>

          <div className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-wine-800 via-wine-900 to-ink-950 p-7 text-white sm:p-10">
            <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
            <p className="eyebrow eyebrow-light">Drop a query</p>
            <h2 className="mt-4 text-3xl font-extrabold !text-white sm:text-4xl"><Accent text={site.cta?.heading || 'Looking for property in *Gurugram*?'} light /></h2>
            <p className="mt-3 text-white/70">{site.cta?.text || 'Tell us what you need – our consultant will call you back with a shortlist.'}</p>
            <div className="mt-8"><EnquiryForm source="homepage" dark /></div>
          </div>
        </div>
      </section>

      {/* ================================ INSIGHTS ================================ */}
      {hp.showInsights !== false && home.latestBlogs?.length > 0 && (
        <section className="bg-pearl py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Journal" title={hp.insightsHeading || 'Real estate *insights*'} action={<Link href="/blog" className="btn-outline shrink-0">All articles <ArrowRight size={16} /></Link>} />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{home.latestBlogs.map((b) => <BlogCard key={b._id} post={b} />)}</div>
          </div>
        </section>
      )}

      <CtaBand site={site} />
    </>
  );
}

