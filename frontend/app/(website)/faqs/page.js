import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import GuidePage from '@/components/site/GuidePage';

export async function generateMetadata() {
  return buildMetadata({ key: 'faqs', title: 'Property Buying FAQs – Gurugram & Delhi NCR', description: 'Answers to common questions about buying new and resale property in Gurugram and Delhi NCR: payments, RERA, loans, registry and possession.', path: '/faqs' });
}

const FAQS = [
  { question: 'Do I pay any brokerage when buying a new project through Propzar?', answer: 'For primary (new-launch / developer) projects we are paid by the developer, so buyers usually pay no brokerage. For resale and rental deals, brokerage terms are agreed in writing before any visit.' },
  { question: 'Are the prices on the website final?', answer: 'No. Prices shown are indicative and change with developer price revisions, floor, view and payment plan. Ask us for the latest cost sheet before deciding.' },
  { question: 'Who do I make payments to?', answer: 'Always directly to the developer’s RERA-designated bank account (for new projects) or to the seller (for resale) – never to an individual or to a broker.' },
  { question: 'What is the difference between carpet, built-up and super area?', answer: 'Carpet area is the usable area inside the walls; built-up adds walls and balconies; super area adds a share of common areas. Under RERA, new units are sold on carpet area.' },
  { question: 'What is an affordable housing project in Haryana?', answer: 'Group housing built under the Haryana Affordable Housing Policy, with fixed carpet-area sizes, a government-fixed price per sq.ft. and allotment through a draw. Eligibility and resale rules apply.' },
  { question: 'Can I visit several projects on the same day?', answer: 'Yes. Share your shortlist and we plan an accompanied visit route, usually covering 3–4 projects in a half-day.' },
  { question: 'How long does a home loan take?', answer: 'Typically 1–3 weeks from a complete application, including legal and technical verification of the property.' },
  { question: 'What extra costs should I budget for?', answer: 'Stamp duty and registration, GST on under-construction units, maintenance deposits (IFMS), club membership, parking, utility connection charges and the loan processing fee where applicable.' },
  { question: 'What happens at possession?', answer: 'After the occupation certificate, the developer issues an offer of possession with final dues. You pay the balance, do a snag inspection, register the conveyance deed and take handover.' },
  { question: 'Can NRIs buy through you?', answer: 'Yes – see our NRI guide. We can run video visits and coordinate documentation and loans remotely.' },
];

export default async function FaqsPage() {
  const { seo } = await getSettings();
  return <GuidePage title="Frequently asked *questions*" intro="Straight answers to what buyers ask us most." crumbs={[{ label: 'Buyer guide' }, { label: 'FAQs' }]} siteUrl={seo.siteUrl} current="/faqs" faqs={FAQS} source="faqs" />;
}
