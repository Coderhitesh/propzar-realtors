import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getSettings, getExplore } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PROJECT_TYPE } from '@/lib/site-nav';
import { PageHero, EmptyState } from '@/components/site/ui';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'developers', title: 'Our Partners – Real Estate Developers in Gurugram', description: 'Browse residential, commercial and plotted projects by developer across Gurugram and Delhi NCR.', path: '/developers' });
}

export default async function DevelopersPage() {
  const [{ seo }, explore] = await Promise.all([getSettings(), getExplore()]);
  const devs = [...(explore.developers || [])].sort((a, b) => a.name.localeCompare(b.name));
  const groups = devs.reduce((acc, d) => {
    const k = /[a-z]/i.test(d.name[0]) ? d.name[0].toUpperCase() : '#';
    (acc[k] ||= []).push(d);
    return acc;
  }, {});

  return (
    <>
      <PageHero eyebrow="Our partners" title="Developers we *work with*" intro="Projects from established national developers and regional specialists – pick a developer to see every project we currently list." crumbs={[{ label: 'About', href: '/about' }, { label: 'Our partners' }]} siteUrl={seo.siteUrl} />
      <section className="container-x py-14 sm:py-20">
        {devs.length === 0 ? (
          <EmptyState title="Developer directory coming soon" text="Projects are being added – check back shortly." />
        ) : (
          <>
            <nav aria-label="Jump to letter" className="mb-10 flex flex-wrap gap-1.5">
              {Object.keys(groups).map((k) => (
                <a key={k} href={`#dev-${k}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[13px] font-bold text-ink-700 ring-1 ring-line hover:bg-wine-700 hover:text-white">{k}</a>
              ))}
            </nav>
            <div className="space-y-12">
              {Object.entries(groups).map(([k, list]) => (
                <section key={k} id={`dev-${k}`} className="scroll-mt-32">
                  <h2 className="font-display text-3xl font-extrabold text-wine-700">{k}</h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {list.map((d) => (
                      <li key={d.slug}>
                        <Link href={`/developers/${d.slug}`} className="group card flex h-full items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-(--shadow-lift)">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-wine-50 font-display font-extrabold text-wine-700">{d.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-bold text-ink-900">{d.name}</span>
                            <span className="block truncate text-[12.5px] text-ink-500">{d.count} {d.count === 1 ? 'project' : 'projects'} · {d.types.map((t) => PROJECT_TYPE[t]?.short).filter(Boolean).join(', ')}</span>
                          </span>
                          <ArrowUpRight size={16} className="text-ink-300 group-hover:text-wine-700" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}
