import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, MapPin, Phone, Mail, Navigation, UserRoundCheck, Compass, MessagesSquare, SearchCheck, Handshake,
  Building, Building2, Home as HomeIcon, LandPlot, Store, Gem, Layers,
} from 'lucide-react';
import { getSettings, getHome, getCategories, getLocations, getTestimonials } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { mediaUrl, telHref } from '@/lib/format';
import HeroSlider from '@/components/site/HeroSlider';
import PropertySearch from '@/components/site/PropertySearch';
import PropertyCard from '@/components/site/PropertyCard';
import BlogCard from '@/components/site/BlogCard';
import Testimonials from '@/components/site/Testimonials';
import CtaBand from '@/components/site/CtaBand';
import EnquiryForm from '@/components/site/EnquiryForm';
import SafeImage from '@/components/site/SafeImage';
import Accent from '@/components/site/Accent';
import { EnquireButton } from '@/components/site/EnquiryProvider';
import { SectionHeading, MapEmbed, EmptyState } from '@/components/site/ui';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'home', path: '/' });
}

const WHY_ICONS = [UserRoundCheck, Compass, MessagesSquare, SearchCheck, Handshake];
const TYPE_ICONS = { apartments: Building, 'independent-floors': HomeIcon, plots: LandPlot, villas: Gem, 'shops-retail': Store, 'office-spaces': Building2 };

/** Turn legacy single-hero settings into slides */
function heroSlides(hero = {}) {
  if (hero.slides?.length) return hero.slides;
  const imgs = hero.images?.length ? hero.images : [null];
  return imgs.map((image) => ({
    image,
    eyebrow: hero.eyebrow,
    heading: hero.heading || 'Find your *dream address* in Sohna',
    description: hero.description,
    ctaLabel: hero.primaryCta?.label,
    ctaHref: hero.primaryCta?.href,
  }));
}

export default async function HomePage() {
  const [{ site }, home, categories, locations, testimonials] = await Promise.all([getSettings(), getHome(), getCategories(), getLocations(), getTestimonials()]);
  const hp = site.homepage || {};
  const c = site.contact || {};
  const year = site.establishedYear || 2022;
  const homeLocations = locations.filter((l) => l.showOnHome !== false);
  const homeCats = categories.filter((x) => x.showOnHome !== false);
  const stats = [
    { value: `${year}`, label: 'Established in Sohna' },
    home.stats?.listings ? { value: `${home.stats.listings}`, label: 'Active listings' } : null,
    { value: `${home.stats?.types || homeCats.length || 6}`, label: 'Property types' },
    { value: `${home.stats?.locations || locations.length || 3}`, label: 'Locations covered' },
  ].filter(Boolean);

  return (
    <>
      {/* ================================ HERO SLIDER ================================ */}
      <HeroSlider slides={heroSlides(site.hero)} autoplaySeconds={site.hero?.autoplaySeconds || 6} secondaryLabel={site.hero?.secondaryCta?.label || 'Talk to a consultant'}>
        <PropertySearch locations={locations} categories={categories} />
      </HeroSlider>

      {/* ================================ STATS ================================ */}
      <section className="relative z-10 -mt-px bg-wine-900 text-white">
        <div className="container-x grid grid-cols-2 divide-white/10 py-8 md:grid-cols-4 md:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="px-4 py-3 text-center">
              <p className="font-display text-3xl font-extrabold text-gold-300 sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-[13px] font-semibold text-white/70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================ FEATURED ================================ */}
      <section className="py-20 sm:py-28" aria-labelledby="featured-h">
        <div className="container-x">
          <SectionHeading
            eyebrow="Handpicked for you"
            title={<span id="featured-h"><Accent text={hp.featuredHeading || 'Featured properties'} auto /></span>}
            intro={hp.featuredIntro}
            action={<Link href="/properties" className="btn-outline shrink-0">View all properties <ArrowRight size={16} /></Link>}
          />
          <div className="mt-12">
            {home.featured?.length ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {home.featured.map((p, i) => (
                  <PropertyCard key={p._id} p={p} priority={i < 3} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="New listings are being curated"
                text="Share your requirement and we’ll send matching options in Sohna directly."
                action={<EnquireButton source="featured-empty">Share your requirement</EnquireButton>}
              />
            )}
          </div>
        </div>
      </section>

      {/* ================================ CATEGORIES ================================ */}
      <section className="bg-pearl py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Browse by type" title={hp.categoriesHeading || 'Explore *property types*'} intro="Residential homes, plots and commercial spaces across Sohna and South of Gurugram." />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Residential', href: '/residential-properties-in-sohna', icon: HomeIcon, note: 'Homes for every stage of life', image: homeCats.find((x) => x.slug === 'apartments')?.image, big: true },
              { name: 'Commercial', href: '/commercial-properties-in-sohna', icon: Store, note: 'Shops, SCOs & offices', image: homeCats.find((x) => x.slug === 'office-spaces')?.image, big: true },
              ...homeCats.slice(0, 6).map((x) => ({ name: x.name, href: `/properties?type=${x.slug}`, icon: TYPE_ICONS[x.slug] || Layers, note: x.count ? `${x.count} listed` : x.description, image: x.image })),
            ].map((t) => (
              <Link
                key={t.name}
                href={t.href}
                className={`group relative isolate flex min-h-[220px] flex-col justify-end overflow-hidden rounded-3xl bg-wine-900 p-6 text-white ${t.big ? 'sm:min-h-[280px] lg:col-span-2' : ''}`}
              >
                {t.image?.url && (
                  <SafeImage src={mediaUrl(t.image.url)} alt={t.image.alt || t.name} fill sizes="(min-width:1024px) 50vw, 100vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />
                )}
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950/90 via-ink-950/35 to-transparent" />
                <span className="absolute left-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur transition group-hover:bg-gold-500 group-hover:text-ink-900">
                  <t.icon size={22} />
                </span>
                <span className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-900 opacity-0 transition group-hover:opacity-100">
                  <ArrowUpRight size={18} />
                </span>
                <span className={`font-display font-extrabold ${t.big ? 'text-3xl' : 'text-xl'}`}>{t.name}</span>
                {t.note && <span className="mt-1 line-clamp-1 text-[14px] text-white/75">{t.note}</span>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================ ABOUT ================================ */}
      <section className="overflow-hidden py-20 sm:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-wine-800 sm:aspect-[5/5]">
              {site.about?.image?.url ? (
                <SafeImage src={mediaUrl(site.about.image.url)} alt={site.about.image.alt || 'Propzar Realtors'} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
              ) : (
                <div className="dots absolute inset-0" />
              )}
            </div>
            <div className="absolute -bottom-6 right-4 rounded-3xl bg-gradient-to-br from-wine-700 to-wine-900 p-6 text-white shadow-(--shadow-lift) sm:-right-6 sm:p-8">
              <p className="font-display text-5xl font-extrabold text-gold-300">{year}</p>
              <p className="mt-1 text-sm font-semibold text-white/80">Serving Sohna since</p>
            </div>
            <div className="absolute -left-4 top-8 hidden rounded-2xl bg-white p-4 shadow-(--shadow-card) sm:flex sm:items-center sm:gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-wine-50 text-wine-700"><MapPin size={20} /></span>
              <span className="text-[13px] font-bold leading-tight text-ink-900">Office in<br /><span className="font-semibold text-ink-500">Sector 36, Sohna</span></span>
            </div>
          </div>
          <div>
            <p className="eyebrow">{site.about?.eyebrow || 'About Propzar Realtors'}</p>
            <h2 className="h-section mt-4"><Accent text={site.about?.heading || 'A Sohna-based property consultancy'} highlight="Sohna-based" /></h2>
            {site.about?.intro && <p className="lede mt-6">{site.about.intro}</p>}
            {site.about?.philosophy && (
              <blockquote className="mt-8 rounded-2xl border-l-4 border-gold-500 bg-pearl p-6 font-serif text-xl italic leading-relaxed text-ink-800">{site.about.philosophy}</blockquote>
            )}
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/about" className="btn-primary">More about us <ArrowRight size={16} /></Link>
              <a href={telHref(c.phone)} className="btn-outline"><Phone size={16} /> {c.phone}</a>
            </div>
          </div>
        </div>
      </section>

      {/* ================================ WHY CHOOSE ================================ */}
      {site.whyChoose?.items?.length > 0 && (
        <section className="relative isolate overflow-hidden bg-ink-950 py-20 text-white sm:py-28">
          <div aria-hidden="true" className="dots absolute inset-0 -z-10 opacity-60" />
          <div aria-hidden="true" className="absolute -right-40 top-10 -z-10 h-[500px] w-[500px] rounded-full bg-wine-700/40 blur-3xl" />
          <div className="container-x">
            <SectionHeading eyebrow="Why Propzar" title={site.whyChoose.heading || 'Why clients *choose us*'} intro={site.whyChoose.intro} light action={<EnquireButton source="why-choose" className="btn-gold shrink-0">Speak with a consultant</EnquireButton>} />
            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {site.whyChoose.items.map((it, i) => {
                const Icon = WHY_ICONS[i % WHY_ICONS.length];
                return (
                  <div key={i} className="group rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition duration-500 hover:-translate-y-1 hover:border-gold-500/40 hover:bg-white/[0.07]">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-500 to-gold-300 text-ink-900 shadow-lg">
                      <Icon size={24} />
                    </span>
                    <h3 className="mt-6 text-lg font-bold !text-white">{it.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-white/60">{it.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================================ LOCATIONS ================================ */}
      {homeLocations.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading
              eyebrow="Neighbourhoods"
              title={hp.locationsHeading || 'Explore *locations*'}
              intro="We focus on Sohna and the South of Gurugram corridor, so our advice stays specific and current."
              action={<Link href="/locations" className="btn-outline shrink-0">All locations <ArrowRight size={16} /></Link>}
            />
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {homeLocations.slice(0, 6).map((l, i) => (
                <Link key={l._id} href={`/locations/${l.slug}`} className={`group relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl bg-wine-900 p-7 text-white ${i === 0 ? 'md:col-span-2 lg:col-span-1 lg:row-span-2 lg:min-h-[660px]' : ''}`}>
                  {l.image?.url && <SafeImage src={mediaUrl(l.image.url)} alt={l.image.alt || l.name} fill sizes="(min-width:1024px) 33vw, 100vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />}
                  <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950/90 via-ink-950/30 to-transparent" />
                  <span className="mb-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-bold backdrop-blur">
                    <MapPin size={13} /> {l.count ? `${l.count} ${l.count === 1 ? 'property' : 'properties'}` : l.city || 'Gurugram'}
                  </span>
                  <h3 className="font-display text-3xl font-extrabold !text-white">{l.name}</h3>
                  {l.tagline && <p className="mt-2 max-w-sm text-[15px] text-white/75">{l.tagline}</p>}
                  <span className="mt-5 inline-flex items-center gap-2 text-[14px] font-bold text-gold-300">
                    Explore properties <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================ PROCESS ================================ */}
      {site.process?.steps?.length > 0 && (
        <section className="bg-pearl py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading align="center" eyebrow="How it works" title={site.process.heading || 'How we *help you*'} intro={site.process.intro} />
            <ol className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
              <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-8 hidden h-0.5 bg-gradient-to-r from-wine-100 via-gold-300 to-wine-100 lg:block" />
              {site.process.steps.map((s, i) => (
                <li key={i} className="relative text-center">
                  <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white font-display text-xl font-extrabold text-wine-700 shadow-(--shadow-card) ring-4 ring-pearl">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-5 text-[1.05rem] font-bold">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-[240px] text-[14px] leading-relaxed text-ink-600">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================================ TESTIMONIALS ================================ */}
      {hp.showTestimonials !== false && testimonials.length > 0 && (
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-wine-800 to-wine-950 py-20 text-white sm:py-28">
          <div aria-hidden="true" className="dots absolute inset-0 -z-10" />
          <div className="container-x">
            <SectionHeading align="center" eyebrow="Client words" title={hp.testimonialsHeading || 'What our *clients* say'} light />
            <div className="mt-12">
              <Testimonials items={testimonials} />
            </div>
          </div>
        </section>
      )}

      {/* ================================ ENQUIRY + MAP ================================ */}
      <section className="py-20 sm:py-28" aria-labelledby="visit-h">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="card overflow-hidden">
            <div className="p-7 sm:p-10">
              <p className="eyebrow">Visit our office</p>
              <h2 id="visit-h" className="mt-4 text-3xl font-extrabold sm:text-4xl">Meet us in <span className="accent">Sohna</span></h2>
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
                {c.directionsUrl && <a href={c.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary"><Navigation size={16} /> Get directions</a>}
                {c.googleBusinessUrl && <a href={c.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Google profile <ArrowUpRight size={15} /></a>}
              </div>
            </div>
            <div className="h-[300px] border-t border-line">{c.mapEmbedUrl ? <MapEmbed src={c.mapEmbedUrl} title="Propzar Realtors office location" className="!min-h-[300px]" /> : <div className="h-full bg-pearl" />}</div>
          </div>

          <div className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-wine-800 via-wine-900 to-ink-950 p-7 text-white sm:p-10">
            <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
            <p className="eyebrow eyebrow-light">Free consultation</p>
            <h2 className="mt-4 text-3xl font-extrabold !text-white sm:text-4xl"><Accent text={site.cta?.heading || 'Looking for property in *Sohna*?'} light /></h2>
            <p className="mt-3 text-white/70">{site.cta?.text}</p>
            <div className="mt-8">
              <EnquiryForm source="homepage" dark />
            </div>
          </div>
        </div>
      </section>

      {/* ================================ INSIGHTS ================================ */}
      {hp.showInsights !== false && home.latestBlogs?.length > 0 && (
        <section className="bg-pearl py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Journal" title={hp.insightsHeading || 'Real estate *insights*'} action={<Link href="/blog" className="btn-outline shrink-0">All articles <ArrowRight size={16} /></Link>} />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {home.latestBlogs.map((b) => <BlogCard key={b._id} post={b} />)}
            </div>
          </div>
        </section>
      )}

      <CtaBand site={site} />
    </>
  );
}
