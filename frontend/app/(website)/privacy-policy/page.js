import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero, RichText } from '@/components/site/ui';

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({ key: 'privacy', title: 'Privacy Policy', path: '/privacy-policy' });
}

export default async function PrivacyPage() {
  const { site, seo } = await getSettings();
  return (
    <>
      <PageHero title="Privacy Policy" crumbs={[{ label: 'Privacy Policy' }]} siteUrl={seo.siteUrl} />
      <section className="container-x max-w-[860px] py-16 sm:py-20">
        <RichText html={site.legal?.privacyHtml || '<p>Our privacy policy will be published here shortly.</p>'} />
      </section>
    </>
  );
}
