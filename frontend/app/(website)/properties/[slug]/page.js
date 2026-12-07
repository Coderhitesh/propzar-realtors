import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Check, Download, Phone, ArrowRight, Building2, CalendarClock, Layers, Sparkles, Landmark } from 'lucide-react';
import { EnquireButton } from '@/components/site/EnquiryProvider';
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
    { label: 'Floors', value: p.projectDetails?.floors },
    { label: 'Launch', value: p.projectDetails?.launchDate },
    { label: 'Possession', value: p.projectDetails?.possession },
  ].filter((f) => f.value);

  const tabs = [
    (p.shortDescription || p.description) && ['overview', 'Overview'],
    p.highlights?.length && ['highlights', 'Highlights'],
    p.priceList?.length && ['price', 'Price & Floor Plan'],
    p.amenities?.length && ['amenities', 'Amenities'],
    p.specifications?.length && ['specifications', 'Specifications'],
    p.banks?.length && ['loans', 'Loans Approved By'],
    (p.locationInfo || p.nearby?.length || p.mapEmbedUrl) && ['location', 'Location'],
    p.segment === 'residential' && ['emi', 'EMI Calculator'],
  ].filter(Boolean);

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

      {tabs.length > 2 && (
        <nav aria-label="Property sections" className="sticky top-[72px] z-30 border-b border-line bg-white/95 backdrop-blur lg:top-[78px]">
          <ul className="container-x no-scrollbar flex gap-1 overflow-x-auto py-2">
            {tabs.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-semibold text-ink-600 transition hover:bg-wine-50 hover:text-wine-700">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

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
            <section id="overview" aria-labelledby="overview-h" className="scroll-mt-32">
              <h2 id="overview-h" className="font-display text-3xl font-bold text-ink-900">Overview</h2>
              {p.shortDescription && <p className="lede mt-5">{p.shortDescription}</p>}
              <RichText html={p.description} className="mt-6" />
            </section>
          )}

          {p.highlights?.length > 0 && (
            <section id="highlights" aria-labelledby="hl-h" className="scroll-mt-32">
              <h2 id="hl-h" className="font-display text-3xl font-bold text-ink-900">Project highlights</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {p.highlights.map((h, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl bg-pearl p-4 text-[15px] leading-relaxed text-ink-700">
                    <Sparkles size={17} className="mt-0.5 shrink-0 text-gold-600" /> {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.priceList?.length > 0 && (
            <section id="price" aria-labelledby="price-h" className="scroll-mt-32">
              <h2 id="price-h" className="font-display text-3xl font-bold text-ink-900">Price &amp; floor plan</h2>
              <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[520px] text-left text-[15px]">
                  <thead className="bg-wine-900 text-[12px] uppercase tracking-[0.1em] text-white/80">
                    <tr>
                      <th className="px-5 py-3.5 font-bold">Unit type</th>
                      <th className="px-5 py-3.5 font-bold">Size</th>
                      <th className="px-5 py-3.5 font-bold">Price</th>
                      <th className="px-5 py-3.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line bg-white">
                    {p.priceList.map((r, i) => (
                      <tr key={i}>
                        <td className="px-5 py-4 font-semibold text-ink-900">{r.type}</td>
                        <td className="px-5 py-4 text-ink-600">{r.size || '—'}</td>
                        <td className="px-5 py-4 font-bold text-wine-700">{r.price || 'On Request'}</td>
                        <td className="px-5 py-4 text-right">
                          <EnquireButton source={`price-list:${p.slug}`} property={{ _id: p._id, title: `${p.title} – ${r.type}` }} className="btn-outline !px-4 !py-2 !text-[12.5px]">
                            Get price sheet
                          </EnquireButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-ink-500">Prices are indicative and exclude stamp duty, registration and other charges. Ask us for the latest cost sheet.</p>
            </section>
          )}

          {p.specifications?.length > 0 && (
            <section id="specifications" aria-labelledby="spec-h" className="scroll-mt-32">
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
            <section id="amenities" aria-labelledby="amen-h" className="scroll-mt-32">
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

          {p.banks?.length > 0 && (
            <section id="loans" aria-labelledby="bank-h" className="scroll-mt-32">
              <h2 id="bank-h" className="font-display text-3xl font-bold text-ink-900">Loans approved by</h2>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {p.banks.map((b) => (
                  <li key={b} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 text-[14.5px] font-semibold text-ink-800">
                    <Landmark size={17} className="shrink-0 text-wine-700" /> {b}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-ink-500">Need help with your home loan? <Link href="/home-loan" className="font-semibold text-wine-700">Check eligibility →</Link></p>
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
            <section id="location" aria-labelledby="loc-h" className="scroll-mt-32">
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
            <section id="emi" aria-labelledby="emi-h" className="scroll-mt-32">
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
