import { notFound } from 'next/navigation';
import { getSettings, getLandingPage, getLandingPages, getProperties } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import LandingTemplate from '@/components/site/LandingTemplate';

export const revalidate = 300;
export const dynamicParams = true;

/** Pre-render SEO landing pages managed in Admin → Landing Pages */
export async function generateStaticParams() {
  const pages = await getLandingPages();
  return pages.map((p) => ({ landing: p.slug }));
}

export async function generateMetadata({ params }) {
  const { landing } = await params;
  const page = await getLandingPage(landing);
  if (!page) return { title: 'Page not found', robots: { index: false } };
  return buildMetadata({ title: page.heading, description: page.intro, path: `/${page.slug}`, image: page.heroImage?.url, seo: page.seo });
}

export default async function LandingPage({ params }) {
  const { landing } = await params;
  if (!/^[a-z0-9-]+$/.test(landing)) notFound();
  const [page, { site, seo }] = await Promise.all([getLandingPage(landing), getSettings()]);
  if (!page) notFound();

  const f = page.filter || {};
  const query = {
    segment: f.segment || undefined,
    location: f.location?.slug,
    type: f.category?.slug,
    limit: 6,
  };
  const result = await getProperties(query);
  const sp = new URLSearchParams(Object.entries(query).filter(([k, v]) => v && k !== 'limit'));

  return (
    <LandingTemplate
      site={site}
      siteUrl={seo.siteUrl}
      crumbs={[{ label: page.heading }]}
      eyebrow={page.eyebrow}
      heading={page.heading}
      intro={page.intro}
      heroImage={page.heroImage}
      highlights={page.highlights}
      content={page.content}
      properties={result.data}
      totalProperties={result.meta?.total || 0}
      viewAllHref={`/properties${sp.toString() ? `?${sp}` : ''}`}
      faqs={page.faqs}
      relatedLinks={page.relatedLinks}
      source={`landing:${page.slug}`}
      locationName={f.location?.name || 'Gurugram'}
    />
  );
}
