import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { CALCULATORS } from '@/lib/site-nav';
import { CalculatorBySlug } from '@/components/calculators/Calculators';
import GuidePage, { H2, P, UL } from '@/components/site/GuidePage';

const COPY = {
  'emi-calculator': {
    title: 'Home Loan *EMI* Calculator',
    intro: 'Work out your monthly instalment, total interest and the principal–interest split before you speak to a bank.',
    body: (
      <>
        <H2>How the EMI is calculated</H2>
        <P>An EMI (equated monthly instalment) repays part of the principal and the interest due for that month. Early EMIs are mostly interest; the principal share grows every month as the balance falls.</P>
        <UL items={['A longer tenure lowers the EMI but raises the total interest paid.', 'Even a 0.25% lower rate saves a meaningful amount on a 20-year loan – compare lenders.', 'Part-prepayments in the early years cut interest the most.']} />
      </>
    ),
    faqs: [
      { question: 'Is the EMI fixed for the whole tenure?', answer: 'Only on fixed-rate loans. Most home loans are floating-rate and linked to an external benchmark, so either the EMI or the tenure changes when the benchmark rate moves.' },
      { question: 'Does the calculator include processing fees?', answer: 'No. Processing fees, insurance and legal/technical charges are paid separately and vary by lender.' },
    ],
  },
  'loan-eligibility-calculator': {
    title: 'Home Loan *Eligibility* Calculator',
    intro: 'Estimate how much you can borrow from your income, existing EMIs, age and preferred tenure.',
    body: (
      <>
        <H2>What lenders look at</H2>
        <UL items={['Net monthly income and stability of employment or business.', 'Existing EMIs – banks cap total EMIs at roughly 50–60% of net income (FOIR).', 'Age – the loan must usually end by 60 (salaried) or 65 (self-employed).', 'Credit score – 750+ generally gets the best rates.', 'Property value – RBI limits the loan to 75–90% of the property cost (LTV).']} />
        <P>Adding an earning co-applicant (often a spouse or parent) is the simplest way to increase eligibility.</P>
      </>
    ),
  },
  'amortization-schedule': {
    title: 'Loan *Amortization* Schedule',
    intro: 'See exactly how each EMI is split between principal and interest – month by month or year by year – and download the schedule.',
    body: (
      <>
        <H2>Reading the schedule</H2>
        <P>The balance column shows what you still owe after each payment. Yearly totals are useful for tax planning: interest paid counts towards the Section 24(b) deduction and principal repaid towards Section 80C (old tax regime).</P>
      </>
    ),
  },
  'stamp-duty-calculator': {
    title: 'Haryana *Stamp Duty* Calculator',
    intro: 'Estimate stamp duty and registration charges for properties in Gurugram and the rest of Haryana.',
    body: (
      <>
        <H2>How stamp duty works in Haryana</H2>
        <P>Stamp duty is charged on the higher of the agreement value and the value calculated at the government circle rate. Women buyers pay 2 percentage points less than men; joint male–female ownership sits in between.</P>
        <P>
          For the full rate table, registration slabs and the payment process, read our <Link href="/stamp-duty-and-registration" className="font-bold text-wine-700">stamp duty & registration guide</Link>.
        </P>
      </>
    ),
  },
  'balance-transfer-calculator': {
    title: 'Home Loan *Balance Transfer* Calculator',
    intro: 'Find out whether moving your outstanding home loan to a lower interest rate is worth the switching cost.',
    body: (
      <>
        <H2>When a balance transfer makes sense</H2>
        <UL items={['The rate gap is meaningful (typically 0.5% or more).', 'A large part of the tenure is still left – savings shrink in the last few years.', 'Total switching costs (processing, legal, valuation, stamp duty on mortgage) are lower than the interest saved.']} />
        <P>Ask your current lender for a rate revision first – many lenders will match the market rate for a small conversion fee.</P>
      </>
    ),
  },
  'area-converter': {
    title: 'Land *Area* Converter',
    intro: 'Convert between square feet, square yards (gaj), square metres, acres, hectares, bigha, kanal, marla and more.',
    body: (
      <>
        <H2>Common conversions in Gurugram</H2>
        <UL items={['1 sq.yd. (gaj) = 9 sq.ft. ≈ 0.836 sq.m.', '1 acre = 4,840 sq.yd. = 43,560 sq.ft.', '1 kanal = 20 marla = 605 sq.yd. (Haryana)', 'Plots are usually sold in sq.yd.; apartments in sq.ft. (carpet / super area).']} />
      </>
    ),
  },
};

export function generateStaticParams() {
  return CALCULATORS.map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const k = CALCULATORS.find((c) => c.slug === slug);
  if (!k) return { title: 'Not found', robots: { index: false } };
  return buildMetadata({ title: k.label, description: COPY[slug]?.intro || k.text, path: `/calculators/${slug}` });
}

export default async function CalculatorPage({ params }) {
  const { slug } = await params;
  const k = CALCULATORS.find((c) => c.slug === slug);
  if (!k) notFound();
  const { seo } = await getSettings();
  const c = COPY[slug];
  return (
    <GuidePage
      eyebrow="Calculator"
      title={c.title}
      intro={c.intro}
      crumbs={[{ label: 'Calculators', href: '/calculators' }, { label: k.label }]}
      siteUrl={seo.siteUrl}
      current={`/calculators/${slug}`}
      faqs={c.faqs}
      source={slug}
      wide
    >
      <CalculatorBySlug slug={slug} />
      <div className="mt-14">{c.body}</div>
    </GuidePage>
  );
}
