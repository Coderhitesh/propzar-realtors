import Link from 'next/link';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { StampDutyCalculator } from '@/components/calculators/Calculators';
import GuidePage, { H2, P, UL, Table, Note } from '@/components/site/GuidePage';
import { HARYANA_REGISTRATION_SLABS } from '@/lib/finance';

export async function generateMetadata() {
  return buildMetadata({ key: 'stamp-duty', title: 'Stamp Duty & Registration Charges in Gurugram (Haryana)', description: 'Haryana stamp duty for male, female and joint buyers, registration fee slabs, circle-rate valuation and how to pay online – with calculator.', path: '/stamp-duty-and-registration' });
}

const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

export default async function StampDutyPage() {
  const { seo } = await getSettings();
  let prev = 0;
  const slabRows = HARYANA_REGISTRATION_SLABS.map(([upto, fee]) => {
    const row = [upto === Infinity ? `Above ${inr(prev)}` : prev ? `${inr(prev + 1)} – ${inr(upto)}` : `Up to ${inr(upto)}`, inr(fee)];
    prev = upto;
    return row;
  });

  return (
    <GuidePage title="Stamp duty & *registration* in Gurugram" intro="Rates, registration slabs, how the property value is assessed and how to pay – plus a calculator." crumbs={[{ label: 'Buyer guide' }, { label: 'Stamp duty & registration' }]} siteUrl={seo.siteUrl} current="/stamp-duty-and-registration" source="stamp-duty" wide>
      <StampDutyCalculator />

      <H2>Stamp duty rates in Haryana</H2>
      <Table head={['Buyer', 'Within municipal limits', 'Outside municipal limits']} rows={[['Male', '7%', '5%'], ['Female', '5%', '3%'], ['Joint (male + female)', '6%', '4%']]} />

      <H2>Registration fee</H2>
      <Table head={['Transaction value', 'Registration fee']} rows={slabRows} />
      <P>An additional nominal fee for scanning/processing may be charged at the sub-registrar office.</P>

      <H2>How the value is assessed</H2>
      <P>Duty is charged on the higher of the transaction value and the minimum value worked out from the collector (circle) rate for that locality and property type.</P>
      <UL
        items={[
          'Apartment / builder floor: area × circle rate per sq.ft. for that sector.',
          'Plot: plot area in sq.yd. × circle rate per sq.yd.',
          'House on a plot: land value at the circle rate plus construction at the notified minimum construction cost.',
          'Commercial units have separate, higher circle rates.',
        ]}
      />
      <Note>Circle rates for Gurugram district are revised by the district administration – check the current list before the registry appointment.</Note>

      <H2>How to pay and book the registry</H2>
      <UL items={['Buy an e-stamp paper (via the Haryana e-GRAS portal or authorised SHCIL centres) for the computed duty.', 'Pay the registration fee online through e-GRAS.', 'Book an appointment with the sub-registrar through the Haryana Jamabandi / web-HALRIS system.', 'Attend with the seller, two witnesses, original ID proofs, PAN, photographs and the drafted sale deed.']} />
      <P>Need the full cost of buying? Try the <Link href="/calculators/emi-calculator" className="font-bold text-wine-700">EMI calculator</Link> or ask us for a cost sheet for any project.</P>
    </GuidePage>
  );
}
