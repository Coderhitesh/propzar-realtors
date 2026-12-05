import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import GuidePage, { H2, P, UL, Table, Note } from '@/components/site/GuidePage';

export async function generateMetadata() {
  return buildMetadata({ key: 'legal-and-tax', title: 'Legal & Tax Guide for Property Buyers in Haryana', description: 'Due-diligence checklist, TDS, GST, capital gains and tax deductions for buying and selling property in Gurugram.', path: '/legal-and-tax' });
}

const FAQS = [
  { question: 'Is GST payable on ready-to-move property?', answer: 'No GST applies to a completed property for which the occupation certificate has been issued before the sale. GST applies to under-construction property.' },
  { question: 'Who files Form 26QB?', answer: 'The buyer. When the price is ₹50 lakh or more and the seller is resident, the buyer deducts 1% TDS, deposits it with Form 26QB within 30 days of the end of the month of deduction, and gives the seller Form 16B.' },
  { question: 'What is a freehold property?', answer: 'A property where the owner holds full ownership of the land and building without a lease term or lessor’s conditions. Most licensed colony projects in Gurugram are freehold.' },
];

export default async function LegalTaxPage() {
  const { seo } = await getSettings();
  return (
    <GuidePage title="Legal & *tax* guide" intro="What to verify before you pay, and the taxes that apply when you buy, own and sell property in Haryana." crumbs={[{ label: 'Buyer guide' }, { label: 'Legal & tax' }]} siteUrl={seo.siteUrl} current="/legal-and-tax" faqs={FAQS} source="legal-and-tax">
      <H2>Due-diligence checklist</H2>
      <UL
        items={[
          'RERA registration – check the project on the Haryana RERA portal (HRERA Gurugram for projects in Gurugram district).',
          'DTCP licence and approved building plans for the colony / group housing.',
          'Title documents and a non-encumbrance certificate; confirm any existing mortgage is disclosed and has a NOC.',
          'Builder–buyer agreement: carpet area, payment plan, possession date, delay compensation and cancellation terms.',
          'For resale: sale deed chain, mutation, conveyance, society / maintenance NOC and paid-up property tax.',
          'Occupation certificate for ready-to-move units.',
        ]}
      />

      <H2>Taxes when you buy</H2>
      <Table
        head={['Item', 'What applies']}
        rows={[
          ['Stamp duty (Haryana)', 'Urban: male 7%, female 5%, joint 6% · Rural: 5% / 3% / 4% – on the higher of agreement and circle-rate value'],
          ['Registration fee', 'Fixed slab by value, maximum ₹50,000'],
          ['GST – under-construction residential', '5% without input tax credit; 1% for affordable housing (carpet area up to 60 sq.m. in metros / 90 sq.m. elsewhere and value up to ₹45 lakh)'],
          ['GST – ready property with OC', 'Not applicable'],
          ['TDS (Section 194-IA)', '1% of the consideration when it is ₹50 lakh or more and the seller is resident'],
        ]}
      />
      <Note>GST on commercial units and on preferential location, parking and club charges can differ – confirm the current rate on the developer’s demand letter.</Note>

      <H2>Tax benefits while you own</H2>
      <UL items={['Section 80C: principal repayment, stamp duty and registration (old regime, within the ₹1.5 lakh limit).', 'Section 24(b): home-loan interest up to ₹2 lakh a year for a self-occupied home (old regime). For a let-out property interest is deductible against rent, with set-off limits.', 'Rental income is taxed after a 30% standard deduction on net annual value.']} />

      <H2>Capital gains when you sell</H2>
      <UL
        items={[
          'Held for more than 24 months: long-term capital gain, taxed at 12.5% without indexation (transfers from 23 July 2024). Resident individuals and HUFs who bought before that date may instead pay 20% with indexation if lower.',
          'Held for 24 months or less: short-term gain added to income and taxed at slab rates.',
          'Section 54: reinvest the long-term gain in one residential house (bought within 1 year before / 2 years after, or constructed within 3 years) – exemption capped at ₹10 crore.',
          'Section 54EC: invest up to ₹50 lakh in specified bonds within 6 months of sale (5-year lock-in).',
        ]}
      />
      <P>This is general information, not legal or tax advice. Laws and rates change; consult an advocate and chartered accountant for your transaction.</P>
    </GuidePage>
  );
}
