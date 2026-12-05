import { Award } from 'lucide-react';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { mediaUrl } from '@/lib/format';
import SafeImage from '@/components/site/SafeImage';
import { PageHero, EmptyState } from '@/components/site/ui';
import { EnquireButton } from '@/components/site/EnquiryProvider';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'awards', title: 'Awards & Recognition', description: 'Awards, certificates and recognition received by Propzar Realtors.', path: '/awards' });
}

export default async function AwardsPage() {
  const { site, seo } = await getSettings();
  const awards = (site.awards || []).filter((a) => a.title);

  return (
    <>
      <PageHero eyebrow="Recognition" title="Awards & *recognition*" intro="Certificates and recognition from developers and industry bodies." crumbs={[{ label: 'About', href: '/about' }, { label: 'Awards' }]} siteUrl={seo.siteUrl} />
      <section className="container-x py-14 sm:py-20">
        {awards.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {awards.map((a, i) => (
              <li key={i} className="card overflow-hidden">
                <div className="relative aspect-[4/3] bg-pearl">
                  {a.image?.url ? (
                    <SafeImage src={mediaUrl(a.image.url)} alt={a.image.alt || a.title} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-contain p-4" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-gold-600"><Award size={56} /></span>
                  )}
                </div>
                <div className="p-6">
                  {a.year && <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-wine-600">{a.year}</p>}
                  <h2 className="mt-1 text-lg font-bold">{a.title}</h2>
                  {a.issuer && <p className="mt-1 text-[14px] text-ink-500">{a.issuer}</p>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Our awards gallery is being updated" text="Recognition and certificates will appear here soon." action={<EnquireButton source="awards">Talk to us</EnquireButton>} />
        )}
      </section>
    </>
  );
}
