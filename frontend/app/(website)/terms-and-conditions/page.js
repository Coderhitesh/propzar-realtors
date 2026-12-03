import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero, RichText } from '@/components/site/ui';

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({ key: 'terms', title: 'Terms & Conditions', path: '/terms-and-conditions' });
}

export default async function TermsPage() {
  const { site, seo } = await getSettings();
  return (
    <>
      <PageHero title="Terms & Conditions" crumbs={[{ label: 'Terms & Conditions' }]} siteUrl={seo.siteUrl} />
      <section className="container-x max-w-[860px] py-16 sm:py-20">
        <RichText html={site.legal?.termsHtml || '<p>Our terms will be published here shortly.</p>'} />
      </section>
    </>
  );
}
