import { Quote } from 'lucide-react';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { mediaUrl } from '@/lib/format';
import SafeImage from '@/components/site/SafeImage';
import { PageHero, RichText } from '@/components/site/ui';
import { EnquireButton } from '@/components/site/EnquiryProvider';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'director-message', title: 'Director’s Message', description: 'A message from the leadership of Propzar Realtors, Gurugram.', path: '/director-message' });
}

export default async function DirectorMessagePage() {
  const { site, seo } = await getSettings();
  const d = site.director || {};
  const name = d.name || site.contact?.person;

  return (
    <>
      <PageHero eyebrow="Leadership" title={d.heading || 'Director’s *message*'} crumbs={[{ label: 'About', href: '/about' }, { label: 'Director’s message' }]} siteUrl={seo.siteUrl} />
      <section className="container-x grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="sticky top-[110px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-wine-900">
              {d.photo?.url ? <SafeImage src={mediaUrl(d.photo.url)} alt={d.photo.alt || name || 'Director'} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" /> : <span className="dots absolute inset-0" />}
            </div>
            {name && <p className="mt-6 font-display text-2xl font-bold">{name}</p>}
            <p className="text-ink-500">{d.designation || 'Founder & Director, Propzar Realtors'}</p>
          </div>
        </div>
        <div className="lg:col-span-8">
          <Quote size={44} className="text-gold-500" />
          {d.message ? (
            <RichText html={d.message} className="mt-6" />
          ) : (
            <div className="prose-propzar mt-6">
              <p>Buying property is one of the biggest decisions a family makes. When we started Propzar Realtors, our aim was simple: give every buyer honest, local advice – the kind we would want for our own families.</p>
              <p>That means recommending only what fits your budget and timeline, checking approvals and RERA status before you commit, and staying with you through loan, registry and possession.</p>
              <p>Gurugram and Delhi NCR are changing quickly. We will keep learning every sector, every project and every developer so that you can decide with confidence. Thank you for trusting us.</p>
            </div>
          )}
          <EnquireButton source="director-message" className="btn-primary mt-10">Speak with our team</EnquireButton>
        </div>
      </section>
    </>
  );
}
