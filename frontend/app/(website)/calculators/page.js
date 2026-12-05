import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { CALCULATORS } from '@/lib/site-nav';
import { EmiCalculator } from '@/components/calculators/Calculators';
import GuidePage from '@/components/site/GuidePage';

export async function generateMetadata() {
  return buildMetadata({ key: 'calculators', title: 'Property & Home Loan Calculators', description: 'EMI, loan eligibility, amortization schedule, Haryana stamp duty, balance transfer and area conversion calculators.', path: '/calculators' });
}

export default async function CalculatorsPage() {
  const { seo } = await getSettings();
  return (
    <GuidePage title="Property & home loan *calculators*" intro="Quick, private calculations – nothing you type here is stored." crumbs={[{ label: 'Calculators' }]} siteUrl={seo.siteUrl} current="/calculators" source="calculators" sidebar={false}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CALCULATORS.map((k) => (
          <li key={k.slug}>
            <Link href={`/calculators/${k.slug}`} className="group card flex h-full flex-col p-6 transition hover:-translate-y-1 hover:shadow-(--shadow-lift)">
              <span className="flex items-center justify-between text-lg font-bold text-ink-900">{k.label} <ArrowUpRight size={18} className="text-ink-300 group-hover:text-wine-700" /></span>
              <span className="mt-2 text-[14px] leading-relaxed text-ink-500">{k.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-16 font-display text-3xl font-bold">Home loan EMI calculator</h2>
      <div className="mt-6"><EmiCalculator /></div>
    </GuidePage>
  );
}
