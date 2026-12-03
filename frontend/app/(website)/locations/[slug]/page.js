import { notFound } from 'next/navigation';
import { getSettings, getLocation, getLocations, getProperties } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import LandingTemplate from '@/components/site/LandingTemplate';

export const revalidate = 300;

export async function generateStaticParams() {
  const locs = await getLocations();
  return locs.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const l = await getLocation(slug);
  if (!l) return { title: 'Location not found', robots: { index: false } };
  return buildMetadata({
    title: `Properties in ${l.name}, ${l.city || 'Gurugram'}`,
    description: l.summary || `Explore residential and commercial properties in ${l.name} with Propzar Realtors.`,
    path: `/locations/${l.slug}`,
    image: l.image?.url,
    seo: l.seo,
  });
}

export default async function LocationPage({ params }) {
  const { slug } = await params;
  const [l, { site, seo }] = await Promise.all([getLocation(slug), getSettings()]);
  if (!l) notFound();
  const result = await getProperties({ location: l.slug, limit: 6 });

  return (
    <LandingTemplate
      site={site}
      siteUrl={seo.siteUrl}
      crumbs={[{ label: 'Locations', href: '/locations' }, { label: l.name }]}
      eyebrow={`${l.city || 'Gurugram'}, ${l.state || 'Haryana'}`}
      heading={`Properties in ${l.name}`}
      intro={l.summary || l.tagline}
      heroImage={l.image}
      highlights={(l.highlights || []).slice(0, 3).map((h) => ({ title: h }))}
      content={l.description}
      properties={result.data}
      totalProperties={result.meta?.total || 0}
      viewAllHref={`/properties?location=${l.slug}`}
      faqs={l.faqs}
      source={`location:${l.slug}`}
      locationName={l.name}
    />
  );
}
