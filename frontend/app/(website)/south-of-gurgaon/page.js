import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { getSettings, getExplore } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PROJECT_TYPES, projectHref } from '@/lib/site-nav';
import { DEFAULT_REGION } from '@/lib/content-defaults';
import GuidePage, { H2, P, UL } from '@/components/site/GuidePage';
import { RichText } from '@/components/site/ui';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'south-of-gurgaon', title: 'About South of Gurgaon – Sohna & Sohna Road Real Estate', description: 'Why South of Gurgaon – Sohna, Sohna Road and the Southern Peripheral Road – is drawing home buyers and investors, with live project counts.', path: '/south-of-gurgaon' });
}

const AREAS = ['sohna', 'sohna-road', 'southern-peripheral-road'];

export default async function SouthOfGurgaonPage() {
  const [{ site, seo }, explore] = await Promise.all([getSettings(), getExplore()]);
  const region = { ...DEFAULT_REGION, ...(site.region || {}) };
  const rows = AREAS.map((slug) => {
    const counts = PROJECT_TYPES.map((t) => ({ t, l: (explore.matrix?.[t.key] || []).find((x) => x.slug === slug) })).filter((x) => x.l);
    return { slug, name: counts[0]?.l.name, counts };
  }).filter((r) => r.counts.length);

  return (
    <GuidePage title={region.heading.replace('South of Gurgaon', 'South of *Gurgaon*')} intro={region.intro} crumbs={[{ label: 'Buyer guide' }, { label: 'South of Gurgaon' }]} siteUrl={seo.siteUrl} current="/south-of-gurgaon" source="south-of-gurgaon">
      {region.body ? (
        <RichText html={region.body} />
      ) : (
        <>
          <H2>The area at a glance</H2>
          <P>South of Gurgaon describes the belt that runs from the established Sohna Road sectors through the Southern Peripheral Road (SPR) to Sohna town at the foot of the Aravallis. Sohna itself is an old town known for its hot sulphur springs and the nearby Damdama lake, and is now part of Gurugram’s planned urban expansion.</P>
          <H2>Why buyers are looking here</H2>
          <UL
            items={[
              'Road links – the Gurugram–Sohna elevated corridor and the Delhi–Mumbai Expressway, which starts near Sohna, improve access to Gurugram and beyond.',
              'Choice of formats – licensed plotted townships, affordable housing, mid-segment group housing and independent floors in one belt.',
              'Lower entry prices than central Gurugram for comparable configurations.',
              'Green surroundings with Aravalli views, while staying within reach of Gurugram’s offices and schools.',
            ]}
          />
          <H2>Things to check</H2>
          <UL items={['Distance from the main road and the actual condition of sector roads.', 'Water, sewer and power connections for the specific sector.', 'Delivery track record of the developer and RERA status of the phase you are buying.']} />
        </>
      )}

      {rows.length > 0 && (
        <>
          <H2>Projects listed in this belt</H2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {rows.map((r) => (
              <div key={r.slug} className="card p-6">
                <p className="flex items-center gap-2 font-display text-xl font-bold"><MapPin size={17} className="text-wine-700" /> {r.name}</p>
                <ul className="mt-4 space-y-2 text-[14.5px]">
                  {r.counts.map(({ t, l }) => (
                    <li key={t.key}>
                      <Link href={projectHref(t.key, r.slug)} className="flex justify-between text-ink-700 hover:text-wine-700"><span>{t.label}</span><b>{l.count}</b></Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
      <Link href="/gurgaon-sector-guide" className="btn-primary mt-10">Gurgaon sector guide <ArrowRight size={16} /></Link>
    </GuidePage>
  );
}
