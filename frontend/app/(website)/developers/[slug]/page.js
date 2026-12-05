import { notFound } from 'next/navigation';
import { getSettings, getProperties, getCategories, getLocations, getExplore } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PROJECT_TYPES } from '@/lib/site-nav';
import ProjectListing, { pickParams } from '@/components/site/ProjectListing';

export const revalidate = 300;

async function findDev(slug) {
  const explore = await getExplore();
  return { dev: (explore.developers || []).find((d) => d.slug === slug), explore };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { dev } = await findDev(slug);
  if (!dev) return { title: 'Developer not found', robots: { index: false } };
  return buildMetadata({
    title: `${dev.name} Projects in Gurugram`,
    description: `${dev.count} ${dev.name} projects listed with Propzar Realtors – configurations, sizes, indicative prices and site visits.`,
    path: `/developers/${slug}`,
  });
}

export default async function DeveloperPage({ params, searchParams }) {
  const { slug } = await params;
  const { dev } = await findDev(slug);
  if (!dev) notFound();
  const sp = pickParams(await searchParams);
  const [{ seo }, result, categories, locations] = await Promise.all([
    getSettings(),
    getProperties({ ...sp, view: undefined, developer: slug, limit: 12 }),
    getCategories(),
    getLocations(),
  ]);

  return (
    <ProjectListing
      hero={{
        eyebrow: 'Developer',
        title: `${dev.name} *projects*`,
        intro: `${dev.count} ${dev.count === 1 ? 'project' : 'projects'} by ${dev.name} currently listed – ${PROJECT_TYPES.filter((t) => dev.types.includes(t.key)).map((t) => t.label.toLowerCase()).join(', ')}.`,
        crumbs: [{ label: 'Our partners', href: '/developers' }, { label: dev.name }],
        siteUrl: seo.siteUrl,
      }}
      params={sp}
      result={result}
      locations={locations}
      categories={categories}
      basePath={`/developers/${slug}`}
    />
  );
}
