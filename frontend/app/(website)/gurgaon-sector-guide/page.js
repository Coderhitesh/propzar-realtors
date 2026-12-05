import Link from 'next/link';
import { getSettings, getExplore } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PROJECT_TYPES, projectHref } from '@/lib/site-nav';
import GuidePage, { H2, P, Note } from '@/components/site/GuidePage';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'sector-guide', title: 'Gurgaon Sector Guide – Which Sector is on Which Corridor', description: 'Sector-by-corridor guide to Gurugram: Dwarka Expressway, New Gurgaon, Golf Course Extension Road, SPR, Sohna Road and Sohna – with live project counts.', path: '/gurgaon-sector-guide' });
}

const CORRIDORS = [
  { slug: 'dwarka-expressway', name: 'Dwarka Expressway', sectors: '36A, 37C, 37D, 88A, 88B, 99, 99A, 102–114', note: 'Northern Peripheral Road linking Dwarka (Delhi) to NH-48; large group housing and plotted projects.' },
  { slug: 'new-gurgaon', name: 'New Gurgaon', sectors: '76–95, 95A, 95B', note: 'Along NH-48 towards Manesar; strong affordable and mid-segment supply.' },
  { slug: 'golf-course-extension-road', name: 'Golf Course Extension Road', sectors: '58–67, 63A, 67A', note: 'Premium high-rises and large retail developments.' },
  { slug: 'southern-peripheral-road', name: 'Southern Peripheral Road (SPR)', sectors: '68–75, 70A', note: 'Connects Golf Course Extension Road with NH-48; plots, villas and commercial.' },
  { slug: 'golf-course-road', name: 'Golf Course Road', sectors: '42, 43, 53–57, Gwal Pahari', note: 'Gurugram’s established luxury address.' },
  { slug: 'sohna-road', name: 'Sohna Road', sectors: '33, 46–50', note: 'Mature residential and office corridor.' },
  { slug: 'sohna', name: 'Sohna', sectors: 'Sohna Sectors 1–36 (incl. 2, 4, 5, 6, 11, 14, 32–36)', note: 'Sohna town and its planned sectors at the Aravalli foothills.' },
  { slug: 'central-gurugram', name: 'Central Gurugram', sectors: 'Old sectors along MG Road and NH-48', note: 'Established markets, offices and older residential sectors.' },
];

export default async function SectorGuidePage() {
  const [{ seo }, explore] = await Promise.all([getSettings(), getExplore()]);
  const count = (slug, key) => (explore.matrix?.[key] || []).find((l) => l.slug === slug)?.count || 0;

  return (
    <GuidePage title="Gurgaon *sector* guide" intro="Gurugram’s sectors are grouped into corridors. Use this table to understand where a project sits and jump straight to live listings." crumbs={[{ label: 'Buyer guide' }, { label: 'Sector guide' }]} siteUrl={seo.siteUrl} current="/gurgaon-sector-guide" source="sector-guide" wide>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead className="bg-pearl text-[11.5px] uppercase tracking-[0.08em] text-ink-500">
            <tr>
              <th className="px-4 py-3">Corridor</th>
              <th className="px-4 py-3">Sectors</th>
              {PROJECT_TYPES.map((t) => <th key={t.key} className="px-3 py-3 text-center">{t.short}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {CORRIDORS.map((c) => (
              <tr key={c.slug} className="align-top">
                <td className="px-4 py-4">
                  <p className="font-bold text-ink-900">{c.name}</p>
                  <p className="mt-1 max-w-[260px] text-[12.5px] leading-relaxed text-ink-500">{c.note}</p>
                </td>
                <td className="px-4 py-4 text-ink-600">{c.sectors}</td>
                {PROJECT_TYPES.map((t) => {
                  const n = count(c.slug, t.key);
                  return (
                    <td key={t.key} className="px-3 py-4 text-center">
                      {n ? <Link href={projectHref(t.key, c.slug)} className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-wine-50 px-2 font-bold text-wine-700 hover:bg-wine-700 hover:text-white">{n}</Link> : <span className="text-ink-300">–</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note>Corridor boundaries are informal and used by the market for convenience. Official sector boundaries and land use are defined in the Gurugram–Manesar Urban Complex and Sohna development plans published by the Department of Town & Country Planning, Haryana.</Note>
      <H2>Gurugram master plan</H2>
      <P>
        The current development plans, zoning and sector maps are available from the Department of Town & Country Planning, Haryana. <a href="https://tcpharyana.gov.in" target="_blank" rel="noopener noreferrer" className="font-bold text-wine-700">Visit the DTCP website →</a>
      </P>
    </GuidePage>
  );
}
