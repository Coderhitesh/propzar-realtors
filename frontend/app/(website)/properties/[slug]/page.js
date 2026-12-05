import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Check, Download, Phone, ArrowRight, Building2, CalendarClock, Layers } from 'lucide-react';
import { getSettings, getProperty, getSimilarProperties } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { propertySchema } from '@/lib/schema';
import { STATUS_LABELS } from '@/lib/config';
import { PROJECT_TYPE, projectHref } from '@/lib/site-nav';
import { EmiCalculator } from '@/components/calculators/Calculators';
import ProjectArt from '@/components/site/ProjectArt';
import { slugify } from '@/lib/slug';
import { areaLabel, mediaUrl, priceLabel, stripHtml, telHref, truncate, whatsappHref } from '@/lib/format';
import Gallery from '@/components/site/Gallery';
import EnquiryForm from '@/components/site/EnquiryForm';
import PropertyCard from '@/components/site/PropertyCard';
import JsonLd from '@/components/site/JsonLd';
import { WhatsAppIcon } from '@/components/site/ContactDock';
import { Breadcrumbs, RichText, MapEmbed, SectionHeading } from '@/components/site/ui';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProperty(slug);
  if (!p) return { title: 'Property not found', robots: { index: false } };
  const loc = p.location?.name ? ` in ${p.location.name}` : '';
  return buildMetadata({
    title: `${p.title}${loc}`,
    description: p.shortDescription || truncate(stripHtml(p.description), 160) || `${p.title}${loc} – enquire with Propzar Realtors.`,
    path: `/properties/${p.slug}`,
    image: p.images?.[0]?.url,
    seo: p.seo,
  });
}

export default async function PropertyPage({ params }) {
  const { slug } = await params;
  const [p, { site, seo }] = await Promise.all([getProperty(slug), getSettings()]);
  if (!p) notFound();
  const similar = await getSimilarProperties(slug);

  const price = priceLabel(p.price);
  const area = areaLabel(p.area);
  const loc = [p.locality, p.location?.name, p.location?.city].filter(Boolean).join(', ');
  const c = site.contact || {};
  const waText = `Hello Propzar Realtors, I'm interested in "${p.title}". Please share more details.`;

  const facts = [
    { label: 'Property type', value: p.category?.name },
    { label: 'Category', value: PROJECT_TYPE[p.projectType]?.label || (p.segment === 'commercial' ? 'Commercial' : 'Residential') },
    { label: 'Configuration', value: p.configurations?.join(', ') },
    { label: 'Size', value: area },
    { label: 'Status', value: STATUS_LABELS[p.status] },
    { label: 'Developer', value: p.developer && <Link href={`/developers/${slugify(p.developer)}`} className="text-wine-700 hover:underline">{p.developer}</Link> },
    { label: 'Possession', value: p.projectDetails?.possession },
  ].filter((f) => f.value);

  const project = [
    { label: 'RERA No.', value: p.projectDetails?.reraNumber },
    { label: 'Land area', value: p.projectDetails?.totalLandArea },
    { label: 'Towers', value: p.projectDetails?.towers },
    { label: 'Units', value: p.projectDetails?.units },
    { label: 'Launch', value: p.projectDetails?.launchDate },
    { label: 'Possession', value: p.projectDetails?.possession },
  ].filter((f) => f.value);

  return (
    <>
      <JsonLd data={propertySchema(p, seo.siteUrl)} />

      <div className="pt-[72px] lg:pt-[118px]">
        <div className="container-x pb-8 pt-8">
          <Breadcrumbs
            siteUrl={seo.siteUrl}
            items={[
              PROJECT_TYPE[p.projectType] ? { label: PROJECT_TYPE[p.projectType].label, href: projectHref(p.projectType) } : { label: 'Properties', href: '/properties' },
              ...(p.location ? [{ label: p.location.name, href: PROJECT_TYPE[p.projectType] ? projectHref(p.projectType, p.location.slug) : `/properties?location=${p.location.slug}` }] : []),
              { label: p.title },
            ]}
          />
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow">{[p.category?.name, STATUS_LABELS[p.status]].filter(Boolean).join(' · ')}</p>
              <h1 className="mt-4 font-display text-[2.3rem] font-bold leading-[1.05] text-ink-900 sm:text-5xl lg:text-6xl">{p.title}</h1>
              {p.projectName && p.projectName !== p.title && <p className="mt-3 text-lg text-ink-600">{p.projectName}{p.developer ? ` by ${p.developer}` : ''}</p>}
              {loc && (
                <p className="mt-4 flex items-center gap-2 text-ink-600">
                  <MapPin size={16} className="text-wine-700" /> {loc}
                </p>
              )}
            </div>
            {price && (
              <div className="lg:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">{p.price?.onRequest && !p.price?.display ? 'Pricing' : 'Starting from'}</p>
                <p className="mt-1 font-display text-4xl font-bold text-wine-800">{price}</p>
              </div>
            )}
          </div>
        </div>

        <div className="container-x">
          {p.images?.length ? (
            <Gallery images={p.images} title={p.title} />
          ) : (
            <div className="relative aspect-[16/7] min-h-[260px] overflow-hidden rounded-3xl">
              <ProjectArt p={p} size="lg" />
            </div>
          )}
        </div>
      </div>

      <div className="container-x grid gap-14 py-14 lg:grid-cols-12 lg:py-20">
        <div className="space-y-16 lg:col-span-8">
          {/* Key facts */}
          {facts.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="rounded-2xl bg-white p-5 shadow-(--shadow-card)">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-500">{f.label}</dt>
                  <dd className="mt-2 text-[15px] font-medium text-ink-900">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {(p.shortDescription || p.description) && (
            <section aria-labelledby="overview-h">
              <h2 id="overview-h" className="font-display text-3xl font-bold text-ink-900">Overview</h2>
              {p.shortDescription && <p className="lede mt-5">{p.shortDescription}</p>}
              <RichText html={p.description} className="mt-6" />
            </section>
          )}

          {p.specifications?.length > 0 && (
            <section aria-labelledby="spec-h">
              <h2 id="spec-h" className="font-display text-3xl font-bold text-ink-900">Specifications</h2>
              <dl className="mt-6 divide-y divide-line border-y border-line">
                {p.specifications.map((s, i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 py-4">
                    <dt className="text-[14px] text-ink-500">{s.label}</dt>
                    <dd className="text-[15px] text-ink-900">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {p.amenities?.length > 0 && (
            <section aria-labelledby="amen-h">
              <h2 id="amen-h" className="font-display text-3xl font-bold text-ink-900">Amenities</h2>
              <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {p.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-3 text-[15px] text-ink-700">
                    <Check size={16} className="shrink-0 text-wine-700" /> {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.floorPlans?.length > 0 && (
            <section aria-labelledby="plans-h">
              <h2 id="plans-h" className="font-display text-3xl font-bold text-ink-900">Floor plans</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {p.floorPlans.map((fp, i) => (
                  <figure key={i} className="card p-4">
                    <div className="relative aspect-[4/3]">
                      <Image src={mediaUrl(fp.url)} alt={fp.alt || `${p.title} floor plan ${fp.title || i + 1}`} fill sizes="(min-width:640px) 40vw, 100vw" className="object-contain" />
                    </div>
                    {fp.title && <figcaption className="mt-3 text-center text-sm text-ink-600">{fp.title}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {project.length > 0 && (
            <section aria-labelledby="project-h">
              <h2 id="project-h" className="font-display text-3xl font-bold text-ink-900">Project details</h2>
              <dl className="mt-6 grid gap-px bg-line sm:grid-cols-3">
                {project.map((f) => (
                  <div key={f.label} className="bg-ivory p-5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-500">{f.label}</dt>
                    <dd className="mt-2 text-[15px] text-ink-900">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {p.projectDetails?.reraNumber && (
                <p className="mt-3 text-xs text-ink-500">Verify registration details on the official HRERA website before booking.</p>
              )}
            </section>
          )}

          {(p.locationInfo || p.nearby?.length > 0 || p.mapEmbedUrl) && (
            <section aria-labelledby="loc-h">
              <h2 id="loc-h" className="font-display text-3xl font-bold text-ink-900">Location</h2>
              <RichText html={p.locationInfo} className="mt-5" />
              {p.nearby?.length > 0 && (
                <ul className="mt-6 grid gap-px bg-line sm:grid-cols-2">
                  {p.nearby.map((n, i) => (
                    <li key={i} className="flex items-center justify-between gap-4 bg-ivory px-5 py-4 text-[15px]">
                      <span className="text-ink-800">{n.name}</span>
                      {n.distance && <span className="text-ink-500">{n.distance}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {p.mapEmbedUrl && (
                <div className="mt-6 h-[380px] overflow-hidden rounded-2xl border border-line">
                  <MapEmbed src={p.mapEmbedUrl} title={`${p.title} location map`} />
                </div>
              )}
            </section>
          )}
          {p.segment === 'residential' && (
            <section aria-labelledby="emi-h">
              <h2 id="emi-h" className="font-display text-3xl font-bold text-ink-900">EMI calculator</h2>
              <p className="mt-2 text-ink-600">Estimate the monthly instalment for this property.</p>
              <div className="mt-6"><EmiCalculator defaultAmount={Math.round(((p.price?.min || 10000000) * 0.8) / 100000) * 100000} compact /></div>
            </section>
          )}
        </div>

        {/* Sticky enquiry column */}
        <aside className="lg:col-span-4">
          <div className="sticky top-[110px] space-y-4">
            <div className="card p-7">
              <p className="eyebrow">Enquire about this property</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">Get pricing, floor plans and a site visit slot from our consultant.</p>
              <div className="mt-6">
                <EnquiryForm propertyId={p._id} source="property-detail" compact showBudget={false} defaultMessage={`I'm interested in ${p.title}.`} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a href={telHref(c.phone)} className="btn-outline !px-3">
                <Phone size={15} /> Call
              </a>
              {c.whatsapp && (
                <a href={whatsappHref(c.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn !px-3 bg-[#1f7a4d] text-white hover:bg-[#186640]">
                  <WhatsAppIcon size={16} /> WhatsApp
                </a>
              )}
            </div>
            {p.brochureUrl && (
              <a href={p.brochureUrl.startsWith('/') ? mediaUrl(p.brochureUrl) : p.brochureUrl} target="_blank" rel="noopener noreferrer" className="btn-dark w-full">
                <Download size={15} /> Download brochure
              </a>
            )}
            <ul className="space-y-2 border-t border-line pt-5 text-[13px] text-ink-500">
              <li className="flex items-center gap-2"><Building2 size={14} /> Propzar Realtors · Gurugram</li>
              <li className="flex items-center gap-2"><CalendarClock size={14} /> Site visits arranged on request</li>
              <li className="flex items-center gap-2"><Layers size={14} /> Details subject to developer updates</li>
            </ul>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="border-t border-line bg-pearl py-20">
          <div className="container-x">
            <SectionHeading
              eyebrow="You may also like"
              title="Similar properties"
              action={<Link href="/properties" className="link-arrow shrink-0">All properties <ArrowRight size={14} /></Link>}
            />
            <div className="mt-12 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <PropertyCard key={s._id} p={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      {site.legal?.disclaimer && (
        <p className="container-x py-8 text-[12px] leading-relaxed text-ink-500">{site.legal.disclaimer}</p>
      )}
    </>
  );
}
