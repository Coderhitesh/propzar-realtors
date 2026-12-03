import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getSettings, getLocations } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { mediaUrl } from '@/lib/format';
import { PageHero, EmptyState } from '@/components/site/ui';
import CtaBand from '@/components/site/CtaBand';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'locations', title: 'Locations – Sohna & South of Gurugram', path: '/locations' });
}

export default async function LocationsPage() {
  const [{ site, seo }, locations] = await Promise.all([getSettings(), getLocations()]);

  return (
    <>
      <PageHero
        eyebrow="Where we work"
        title="Locations"
        intro="Our focus is Sohna and the South of Gurugram corridor. Explore each area’s character and current listings."
        crumbs={[{ label: 'Locations' }]}
        siteUrl={seo.siteUrl}
      />
      <section className="container-x py-16 sm:py-24">
        {locations.length ? (
          <ul className="card divide-y divide-line px-6">
            {locations.map((l, i) => (
              <li key={l._id}>
                <Link href={`/locations/${l.slug}`} className="group grid items-center gap-6 py-8 sm:grid-cols-[80px_1fr_auto] lg:grid-cols-[80px_minmax(0,1fr)_320px_auto] lg:gap-10">
                  <span className="text-[12px] tabular-nums text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block font-display text-4xl font-bold text-ink-900 transition-colors group-hover:text-wine-700 sm:text-5xl">{l.name}</span>
                    {l.tagline && <span className="mt-2 block text-[15px] text-ink-500">{l.tagline}</span>}
                  </span>
                  <span className="relative hidden aspect-[16/10] overflow-hidden bg-stone lg:block">
                    {l.image?.url ? (
                      <Image src={mediaUrl(l.image.url)} alt={l.image.alt || l.name} fill sizes="320px" className="object-cover transition duration-700 group-hover:scale-105" />
                    ) : (
                      <span className="absolute inset-0 bg-gradient-to-br from-wine-700 to-wine-950" />
                    )}
                  </span>
                  <span className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-600">
                    {l.count ? `${l.count} listed` : 'Explore'}
                    <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Locations coming soon" text="Please check back shortly or contact us for current options." />
        )}
      </section>
      <CtaBand site={site} />
    </>
  );
}
