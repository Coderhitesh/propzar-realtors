import { notFound } from 'next/navigation';
import { getSettings, getProperties, getCategories, getLocations, getExplore, getLocation } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PROJECT_TYPE, projectHref } from '@/lib/site-nav';
import ProjectListing, { pickParams } from '@/components/site/ProjectListing';

export const revalidate = 300;

const heading = (t, loc) => `${t.label} in ${loc.name}${loc.city && loc.city !== loc.name ? `, ${loc.city}` : ''}`;

export async function generateMetadata({ params, searchParams }) {
  const { type, location } = await params;
  const t = PROJECT_TYPE[type];
  const loc = t && (await getLocation(location));
  if (!t || !loc) return { title: 'Not found', robots: { index: false } };
  const sp = pickParams(await searchParams);
  const meta = await buildMetadata({
    title: heading(t, loc),
    description: `${t.label} in ${loc.name}: current projects with configurations, sizes and indicative prices. ${loc.summary || ''}`,
    path: projectHref(type, location),
  });
  if (Object.keys(sp).some((k) => k !== 'page')) meta.robots = { index: false, follow: true };
  return meta;
}

export default async function ProjectTypeLocationPage({ params, searchParams }) {
  const { type, location } = await params;
  const t = PROJECT_TYPE[type];
  if (!t) notFound();
  const sp = pickParams(await searchParams);
  const [{ seo }, loc, result, categories, locations, explore] = await Promise.all([
    getSettings(),
    getLocation(location),
    getProperties({ ...sp, view: undefined, projectType: type, location, limit: 12 }),
    getCategories(),
    getLocations(),
    getExplore(),
  ]);
  if (!loc) notFound();
  const locs = explore.matrix?.[type] || [];

  return (
    <ProjectListing
      hero={{
        eyebrow: t.label,
        title: heading(t, loc),
        intro: loc.summary || t.intro,
        crumbs: [{ label: 'Projects', href: '/properties' }, { label: t.label, href: projectHref(type) }, { label: loc.name }],
        siteUrl: seo.siteUrl,
        image: loc.image?.url ? loc.image : undefined,
      }}
      params={{ ...sp, projectType: type, location }}
      lockProjectType
      locationBase={projectHref(type)}
      result={result}
      locations={locations}
      categories={categories}
      basePath={projectHref(type, location)}
      chips={[
        { href: projectHref(type), label: 'All locations', count: explore.types?.[type], icon: false },
        ...locs.map((l) => ({ href: projectHref(type, l.slug), label: l.name, count: l.count, active: l.slug === location })),
      ]}
    />
  );
}
