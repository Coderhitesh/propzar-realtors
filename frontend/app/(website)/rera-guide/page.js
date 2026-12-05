import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import GuidePage, { H2, P, UL, Note } from '@/components/site/GuidePage';

export async function generateMetadata() {
  return buildMetadata({ key: 'rera-guide', title: 'All about RERA – Haryana RERA Guide for Buyers', description: 'What RERA means for home buyers in Gurugram: project registration, carpet area, escrow, delay interest, defect liability and how to file a complaint.', path: '/rera-guide' });
}

const FAQS = [
  { question: 'Which RERA authority covers Gurugram?', answer: 'Projects in Gurugram district fall under the Haryana Real Estate Regulatory Authority, Gurugram (HRERA Gurugram); the rest of Haryana is covered by HRERA Panchkula.' },
  { question: 'Does every project need RERA registration?', answer: 'Projects on more than 500 sq.m. of land or with more than eight apartments (including all phases) must be registered before they are advertised or sold. Ongoing projects without a completion certificate when the Act came into force also had to register.' },
  { question: 'What if possession is delayed?', answer: 'A buyer can withdraw and seek a refund with interest, or stay in the project and receive interest for every month of delay until possession – at the rate prescribed under the state rules.' },
];

export default async function ReraGuidePage() {
  const { seo } = await getSettings();
  return (
    <GuidePage title="All about *RERA*" intro="The Real Estate (Regulation and Development) Act, 2016 protects buyers of new projects. Here is what it means for you in Haryana." crumbs={[{ label: 'Buyer guide' }, { label: 'RERA' }]} siteUrl={seo.siteUrl} current="/rera-guide" faqs={FAQS} source="rera-guide">
      <H2>What RERA changed for buyers</H2>
      <UL
        items={[
          'Registration – projects must be registered with the state authority before advertising or selling; the registration number must appear on every advertisement.',
          'Carpet area – units are sold on carpet area, defined as the net usable floor area inside the walls.',
          'Escrow – 70% of money collected from buyers must be kept in a separate account and used only for that project’s land and construction cost.',
          'Advance limit – a developer cannot take more than 10% of the price before signing a registered agreement for sale.',
          'Defect liability – structural defects or poor workmanship reported within five years of possession must be fixed by the developer free of cost.',
          'Delay – buyers are entitled to interest for delayed possession, and developers to interest for delayed payments, at the same prescribed rate.',
          'Agents – real estate agents must be registered with RERA and quote their registration number.',
        ]}
      />

      <H2>How to check a project on Haryana RERA</H2>
      <UL items={['Go to the official Haryana RERA website and choose the Gurugram authority.', 'Search registered projects by name, promoter or registration number.', 'Open the project page to see the registration validity, approved plans, quarterly progress reports and promoter details.']} />
      <Note>Always compare the RERA-registered carpet area, possession date and promoter name with what is written in your agreement.</Note>

      <H2>Filing a complaint</H2>
      <P>Buyers can file a complaint with the authority (or with the adjudicating officer for compensation) online. Keep your allotment letter, agreement, payment receipts and correspondence ready. Many disputes are settled faster through the authority’s conciliation process.</P>
      <P>This page is a summary for buyers and not legal advice.</P>
    </GuidePage>
  );
}
