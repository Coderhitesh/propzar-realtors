import { notFound } from 'next/navigation';
import { getSettings, getProperties, getCategories, getLocations, getExplore } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PROJECT_TYPE, PROJECT_TYPES, projectHref } from '@/lib/site-nav';
import ProjectListing, { pickParams } from '@/components/site/ProjectListing';

export const revalidate = 300;

export function generateStaticParams() {
  return PROJECT_TYPES.map((t) => ({ type: t.key }));
}

export async function generateMetadata({ params, searchParams }) {
  const { type } = await params;
  const t = PROJECT_TYPE[type];
  if (!t) return { title: 'Not found', robots: { index: false } };
  const sp = pickParams(await searchParams);
  const meta = await buildMetadata({ key: `projects-${type}`, title: t.title, description: t.intro, path: projectHref(type) });
  if (Object.keys(sp).some((k) => k !== 'page')) meta.robots = { index: false, follow: true };
  return meta;
}

export default async function ProjectTypePage({ params, searchParams }) {
  const { type } = await params;
  const t = PROJECT_TYPE[type];
  if (!t) notFound();
  const sp = pickParams(await searchParams);
  const [{ seo }, result, categories, locations, explore] = await Promise.all([
    getSettings(),
    getProperties({ ...sp, view: undefined, projectType: type, limit: 12 }),
    getCategories(),
    getLocations(),
    getExplore(),
  ]);
  const locs = explore.matrix?.[type] || [];

  return (
    <ProjectListing
      hero={{ eyebrow: 'Projects', title: t.title, intro: t.intro, crumbs: [{ label: 'Projects', href: '/properties' }, { label: t.label }], siteUrl: seo.siteUrl }}
      params={{ ...sp, projectType: type }}
      lockProjectType
      locationBase={projectHref(type)}
      result={result}
      locations={locations}
      categories={categories}
      basePath={projectHref(type)}
      chips={[
        { href: projectHref(type), label: 'All locations', count: explore.types?.[type], active: true, icon: false },
        ...locs.map((l) => ({ href: projectHref(type, l.slug), label: l.name, count: l.count })),
      ]}
    />
  );
}
