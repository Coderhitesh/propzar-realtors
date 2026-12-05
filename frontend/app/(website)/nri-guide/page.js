import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import GuidePage, { H2, P, UL, Note } from '@/components/site/GuidePage';

export async function generateMetadata() {
  return buildMetadata({ key: 'nri-guide', title: 'NRI Guide to Buying Property in Gurugram', description: 'What NRIs and OCIs can buy in India, how to pay, repatriation, taxes and documents – a practical guide for Gurugram and Delhi NCR property.', path: '/nri-guide' });
}

const FAQS = [
  { question: 'Who is an NRI?', answer: 'For property purposes under FEMA, a Non-Resident Indian is an Indian citizen who lives outside India for employment, business or any other purpose indicating an intention to stay abroad for an uncertain period.' },
  { question: 'Who is an OCI / PIO?', answer: 'An Overseas Citizen of India is a foreign citizen of Indian origin registered as an OCI cardholder. The earlier PIO card scheme was merged into OCI in 2015, and OCI cardholders are treated on par with NRIs for buying residential and commercial property.' },
  { question: 'What can NRIs and OCIs buy?', answer: 'Any number of residential or commercial properties. They cannot buy agricultural land, plantation property or farmhouses, except by inheritance.' },
  { question: 'Is RBI permission required?', answer: 'No. Purchases that follow FEMA rules on eligible property and payment channels do not need RBI approval.' },
  { question: 'Is there a lock-in period?', answer: 'There is no lock-in for resale. Capital-gains tax and repatriation limits apply when you sell.' },
  { question: 'Can I let out the property?', answer: 'Yes. Rent is taxable in India; tenants are generally required to deduct TDS before paying rent to a non-resident landlord, and the net rent can be credited to your NRO account.' },
];

export default async function NriGuidePage() {
  const { seo } = await getSettings();
  return (
    <GuidePage title="NRI guide to *property* in India" intro="Buying in Gurugram or Delhi NCR from abroad? Here is what is allowed, how to pay, and what to plan for when you sell." crumbs={[{ label: 'Buyer guide' }, { label: 'NRI guide' }]} siteUrl={seo.siteUrl} current="/nri-guide" faqs={FAQS} source="nri-guide">
      <H2>NRI property management with Propzar</H2>
      <P>We handle shortlisting, video site visits, document checks, home-loan coordination and registration on your behalf, so that you only need to travel – if at all – for the registry.</P>
      <UL items={['Live video walkthroughs of shortlisted projects and units', 'Verification of RERA registration, licence and approvals', 'Coordination with NRI home-loan desks of banks', 'Power-of-attorney guidance for registry in your absence', 'Rental and resale assistance after possession']} />

      <H2>How to pay</H2>
      <UL items={['Inward remittance from abroad through normal banking channels', 'Funds held in your NRE, FCNR(B) or NRO account in India', 'Home loan from an Indian bank or housing finance company (EMIs from NRE/NRO accounts or remittances)']} />
      <Note>Payments cannot be made in foreign currency cash or travellers’ cheques. Keep foreign-inward-remittance proofs – they are needed for repatriation later.</Note>

      <H2>Selling and repatriation</H2>
      <UL
        items={[
          'You can sell to a resident Indian, an NRI or an OCI without RBI permission.',
          'Sale proceeds of up to two residential properties can be repatriated, up to the amount originally paid in foreign exchange.',
          'Other balances in the NRO account can be remitted within the annual limit (currently USD 1 million per financial year) after taxes, with a CA certificate.',
          'The buyer must deduct TDS on the capital gains of a non-resident seller – apply for a lower-deduction certificate if your actual gain is lower.',
        ]}
      />

      <H2>Area terms you will see</H2>
      <UL items={['Carpet area – usable floor area inside the walls, excluding external walls and balconies; RERA requires sale on carpet area.', 'Built-up area – carpet area plus wall thickness and balconies.', 'Super area – built-up area plus a share of common areas such as lobbies, lifts and clubhouse.']} />

      <H2>Documents to verify (with an advocate)</H2>
      <UL items={['Title chain and non-encumbrance certificate', 'DTCP licence and approved building plans', 'RERA registration and quarterly progress updates', 'Builder–buyer agreement terms, payment plan and possession date', 'Occupation certificate (for ready properties)']} />
      <P>This guide is general information and not legal or tax advice. FEMA and tax rules change – confirm specifics with your bank and chartered accountant.</P>
    </GuidePage>
  );
}
