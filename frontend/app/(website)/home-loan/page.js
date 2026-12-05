import Link from 'next/link';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { EmiCalculator, EligibilityCalculator } from '@/components/calculators/Calculators';
import GuidePage, { H2, P, UL, Table, Note } from '@/components/site/GuidePage';

export async function generateMetadata() {
  return buildMetadata({ key: 'home-loan', title: 'Home Loan Guide – EMI, Eligibility, Documents & Balance Transfer', description: 'Home loan help for property buyers in Gurugram: EMI and eligibility calculators, documents checklist, tax benefits and balance transfer.', path: '/home-loan' });
}

const FAQS = [
  { question: 'How much down payment do I need?', answer: 'RBI caps the loan at 90% of the property cost up to ₹30 lakh, 80% up to ₹75 lakh and 75% above that – so plan for 10–25% plus stamp duty, registration and other charges, which banks do not fund.' },
  { question: 'Can I get a loan for an under-construction project?', answer: 'Yes, if the project is approved by the lender. Disbursement happens in stages linked to construction; you pay only interest (pre-EMI) on the disbursed amount until full EMIs start.' },
  { question: 'Does Propzar charge for loan assistance?', answer: 'Loan assistance for buyers who purchase through us is part of our service. The lender’s own processing fee is payable to the lender.' },
];

export default async function HomeLoanPage() {
  const { seo } = await getSettings();
  return (
    <GuidePage title="Home *loan* guide" intro="Calculate your EMI and eligibility, keep the right documents ready and understand balance transfers – before you apply." crumbs={[{ label: 'Buyer guide' }, { label: 'Home loan' }]} siteUrl={seo.siteUrl} current="/home-loan" faqs={FAQS} source="home-loan" wide>
      <H2 id="emi">Home loan EMI calculator</H2>
      <div className="mt-6"><EmiCalculator /></div>

      <H2 id="loan-amount">Deciding the loan amount</H2>
      <P>Borrow what keeps your total EMIs comfortably within 40–50% of take-home pay. A slightly larger down payment lowers both the EMI and the interest outgo, and often gets you a better rate.</P>

      <H2 id="eligibility">Eligibility calculator</H2>
      <div className="mt-6"><EligibilityCalculator /></div>

      <H2 id="documents">Documents required for a home loan</H2>
      <Table
        head={['Document', 'Salaried', 'Self-employed professional', 'Self-employed business']}
        rows={[
          ['Application form with photograph', '✓', '✓', '✓'],
          ['Identity & address proof (PAN, Aadhaar, passport)', '✓', '✓', '✓'],
          ['Salary slips – last 3 months', '✓', '–', '–'],
          ['Form 16 / ITR – last 2 years', '✓', '✓ (3 years)', '✓ (3 years)'],
          ['Bank statements – last 6 months', '✓', '✓ (12 months)', '✓ (12 months)'],
          ['Professional qualification certificate', '–', '✓', '–'],
          ['Business proof (GST, registration, partnership deed)', '–', '–', '✓'],
          ['Audited P&L and balance sheet', '–', '✓', '✓'],
          ['Property documents (allotment letter, BBA, approvals)', '✓', '✓', '✓'],
        ]}
      />

      <H2 id="tax">Tax benefits (old tax regime)</H2>
      <UL
        items={[
          'Section 80C – principal repayment, stamp duty and registration up to ₹1.5 lakh a year (within the overall 80C limit).',
          'Section 24(b) – interest up to ₹2 lakh a year on a self-occupied home; pre-construction interest is claimed in five equal instalments after possession.',
          'Joint borrowers who are also co-owners can each claim these limits.',
        ]}
      />
      <Note>The new tax regime does not allow these deductions for a self-occupied home. Confirm with your tax adviser before choosing a regime.</Note>

      <H2 id="balance-transfer">Balance transfer</H2>
      <P>A balance transfer moves your outstanding loan to another lender offering a lower rate. Borrowers usually switch when the rate gap is significant, when they want a top-up loan, or for better service.</P>
      <UL items={['Lower EMI or shorter tenure at the same EMI.', 'Option of a top-up loan at home-loan rates.', 'No foreclosure charge on floating-rate home loans to individuals.']} />
      <P>Documents typically needed: sanction letter and loan account statement from the current lender, list of property documents held by the lender, foreclosure letter, plus your KYC and income documents.</P>
      <P><Link href="/calculators/balance-transfer-calculator" className="font-bold text-wine-700">Use the balance transfer calculator →</Link> · <Link href="/calculators/amortization-schedule" className="font-bold text-wine-700">See your amortization schedule →</Link></P>
    </GuidePage>
  );
}
