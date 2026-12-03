import Link from 'next/link';
import SiteShell from '@/components/site/SiteShell';
import { Ridge } from '@/components/site/ui';

export const metadata = { title: 'Page not found', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <SiteShell>
      <section className="relative overflow-hidden bg-pearl pt-[72px] lg:pt-[118px]">
        <div className="container-x relative py-24 sm:py-36">
          <p className="eyebrow">Error 404</p>
          <h1 className="h-display mt-6 max-w-3xl">This address doesn’t exist.</h1>
          <p className="lede mt-6 max-w-xl">The page may have moved or the property may no longer be listed. Let’s get you somewhere useful.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/properties" className="btn-primary">Browse properties</Link>
            <Link href="/" className="btn-outline">Back to home</Link>
            <Link href="/contact" className="btn-outline">Contact us</Link>
          </div>
        </div>
        <Ridge className="pointer-events-none absolute -bottom-px right-0 h-32 w-[70%] text-stone" />
      </section>
    </SiteShell>
  );
}
