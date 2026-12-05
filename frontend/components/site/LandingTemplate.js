import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PropertyCard from './PropertyCard';
import EnquiryForm from './EnquiryForm';
import CtaBand from './CtaBand';
import JsonLd from './JsonLd';
import { EnquireButton } from './EnquiryProvider';
import { PageHero, RichText, Faq, EmptyState, SectionHeading } from './ui';
import { faqSchema } from '@/lib/schema';
import { mediaUrl } from '@/lib/format';

/** Shared layout for SEO landing pages and location pages */
export default function LandingTemplate({
  site,
  siteUrl,
  crumbs,
  eyebrow,
  heading,
  intro,
  heroImage,
  highlights = [],
  content,
  properties = [],
  totalProperties = 0,
  viewAllHref = '/properties',
  faqs = [],
  relatedLinks = [],
  source,
  locationName = 'Gurugram',
}) {
  const faq = faqSchema(faqs);
  return (
    <>
      {faq && <JsonLd data={faq} />}
      <PageHero eyebrow={eyebrow} title={heading} intro={intro} crumbs={crumbs} siteUrl={siteUrl} image={heroImage?.url ? heroImage : undefined}>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href="#listings" className="btn-gold">
            View properties <ArrowRight size={15} />
          </a>
          <EnquireButton source={source} className="btn-ghost-light">Talk to a consultant</EnquireButton>
        </div>
      </PageHero>

      {highlights.length > 0 && (
        <section className="container-x relative z-10 -mt-10">
          <ul className="grid gap-4 sm:grid-cols-3">
            {highlights.map((h, i) => (
              <li key={i} className="card flex items-start gap-4 p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-wine-600 to-gold-300 font-display font-extrabold text-ink-900">{i + 1}</span>
                <span>
                  <span className="block text-[1.05rem] font-bold text-ink-900">{h.title || h}</span>
                  {h.text && <span className="mt-1 block text-[14px] text-ink-500">{h.text}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="listings" className="scroll-mt-28 py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Current listings"
            title={`Available in ${locationName}`}
            action={
              totalProperties > properties.length ? (
                <Link href={viewAllHref} className="link-arrow shrink-0">
                  View all {totalProperties} <ArrowRight size={14} />
                </Link>
              ) : null
            }
          />
          <div className="mt-12">
            {properties.length ? (
              <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
                {properties.map((p) => (
                  <PropertyCard key={p._id} p={p} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Listings for this search are being updated"
                text="New inventory comes in regularly. Share your requirement and we will send you matching options as soon as they’re available."
                action={<EnquireButton source={`${source}-empty`}>Share your requirement</EnquireButton>}
              />
            )}
          </div>
        </div>
      </section>

      {(content || heroImage?.url) && (
        <section className="bg-pearl py-20 sm:py-24">
          <div className="container-x grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RichText html={content} />
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              {heroImage?.url && (
                <div className="relative mb-8 aspect-[4/5] overflow-hidden rounded-3xl">
                  <Image src={mediaUrl(heroImage.url)} alt={heroImage.alt || heading} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
                </div>
              )}
              {relatedLinks.length > 0 && (
                <nav aria-label="Related pages" className="border-t border-ink-300 pt-6">
                  <p className="field-label">Related</p>
                  <ul className="mt-3 space-y-3">
                    {relatedLinks.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="link-arrow !normal-case !tracking-normal !text-[15px]">
                          {l.label} <ArrowRight size={14} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="py-20 sm:py-24">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">FAQs</p>
              <h2 className="h-section mt-4">Questions buyers <span className="accent">ask</span></h2>
            </div>
            <div className="lg:col-span-8">
              <Faq items={faqs} />
            </div>
          </div>
        </section>
      )}

      <section className="relative isolate overflow-hidden bg-gradient-to-br from-wine-800 via-wine-900 to-ink-950 py-20 text-white">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow eyebrow-light">Enquire</p>
            <h2 className="mt-5 font-display text-4xl font-extrabold leading-tight !text-white">Tell us what you’re looking for in {locationName}</h2>
            <p className="mt-4 text-white/65">A consultant will call you back with suitable options.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <EnquiryForm source={source} dark />
          </div>
        </div>
      </section>

      <CtaBand site={site} />
    </>
  );
}
