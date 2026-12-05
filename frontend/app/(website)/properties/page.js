import { getSettings, getProperties, getCategories, getLocations } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import PropertyCard from '@/components/site/PropertyCard';
import ListingFilters from '@/components/site/ListingFilters';
import Pagination from '@/components/site/Pagination';
import { EnquireButton } from '@/components/site/EnquiryProvider';
import { PageHero, EmptyState } from '@/components/site/ui';

const KEYS = ['q', 'location', 'type', 'projectType', 'developer', 'city', 'segment', 'minPrice', 'maxPrice', 'status', 'luxury', 'sort', 'view', 'page'];

const pick = (sp) => {
  const out = {};
  for (const k of KEYS) {
    const v = sp?.[k];
    if (typeof v === 'string' && v) out[k] = v.slice(0, 80);
  }
  return out;
};

export async function generateMetadata({ searchParams }) {
  const params = pick(await searchParams);
  const filtered = Object.keys(params).some((k) => k !== 'page');
  const page = Number(params.page) || 1;
  const meta = await buildMetadata({ key: 'properties', path: page > 1 && !filtered ? `/properties?page=${page}` : '/properties' });
  // Filter combinations are not indexed (avoids thin/duplicate pages); page 2+ is self-canonical
  if (filtered) meta.robots = { index: false, follow: true };
  return meta;
}

export default async function PropertiesPage({ searchParams }) {
  const params = pick(await searchParams);
  const [{ seo }, result, categories, locations] = await Promise.all([
    getSettings(),
    getProperties({ ...params, view: undefined, limit: 12 }),
    getCategories(),
    getLocations(),
  ]);
  const list = result.data || [];
  const meta = result.meta || { total: 0, page: 1, pages: 1 };

  const loc = locations.find((l) => l.slug === params.location);
  const cat = categories.find((c) => c.slug === params.type);
  const heading = [cat?.name || (params.segment ? `${params.segment[0].toUpperCase()}${params.segment.slice(1)} properties` : 'Properties'), loc ? `in ${loc.name}` : 'in Gurugram & Delhi NCR'].join(' ');

  return (
    <>
      <PageHero
        eyebrow="Listings"
        title={heading}
        intro="Browse current residential and commercial properties. Every listing can be discussed in detail with a Propzar consultant."
        crumbs={[{ label: 'Properties' }]}
        siteUrl={seo.siteUrl}
      />
      <section className="container-x py-14 sm:py-20">
        <ListingFilters params={params} locations={locations} categories={categories} total={meta.total}>
          {list.length ? (
            params.view === 'list' ? (
              <div className="space-y-6">
                {list.map((p) => (
                  <PropertyCard key={p._id} p={p} variant="list" />
                ))}
              </div>
            ) : (
              <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 2xl:grid-cols-3">
                {list.map((p, i) => (
                  <PropertyCard key={p._id} p={p} priority={i < 2} />
                ))}
              </div>
            )
          ) : (
            <EmptyState
              title="No properties match these filters"
              text="Try widening your search — or tell us exactly what you need and our consultant will look beyond the current listings."
              action={<EnquireButton source="listing-empty">Share your requirement</EnquireButton>}
            />
          )}
          <Pagination page={meta.page} pages={meta.pages} basePath="/properties" params={params} />
        </ListingFilters>
      </section>
    </>
  );
}
