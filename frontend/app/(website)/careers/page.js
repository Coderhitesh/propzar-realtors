import { Briefcase, MapPin, Clock, Mail } from 'lucide-react';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import EnquiryForm from '@/components/site/EnquiryForm';
import { PageHero } from '@/components/site/ui';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'careers', title: 'Careers – Real Estate Jobs in Gurugram', description: 'Join Propzar Realtors – openings for property consultants, sales and marketing roles in Gurugram.', path: '/careers' });
}

export default async function CareersPage() {
  const { site, seo } = await getSettings();
  const k = site.careers || {};
  const openings = (k.openings || []).filter((o) => o.title);
  const email = k.email || site.contact?.email;

  return (
    <>
      <PageHero eyebrow="Careers" title="Build your career in *real estate*" intro={k.intro || 'We are always glad to meet people who enjoy helping families and investors make good property decisions.'} crumbs={[{ label: 'Careers' }]} siteUrl={seo.siteUrl} />
      <section className="container-x grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl font-bold">Current openings</h2>
          {openings.length ? (
            <ul className="mt-6 space-y-4">
              {openings.map((o, i) => (
                <li key={i} className="card p-6">
                  <h3 className="text-xl font-bold">{o.title}</h3>
                  <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-ink-500">
                    {o.location && <span className="flex items-center gap-1.5"><MapPin size={14} /> {o.location}</span>}
                    {o.type && <span className="flex items-center gap-1.5"><Clock size={14} /> {o.type}</span>}
                    {o.experience && <span className="flex items-center gap-1.5"><Briefcase size={14} /> {o.experience}</span>}
                  </p>
                  {o.description && <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink-600">{o.description}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-ink-300/70 bg-white p-8">
              <p className="text-lg font-bold">No open positions right now</p>
              <p className="mt-2 text-ink-600">We still welcome applications from property consultants, tele-callers and digital marketers. Send us your details and we will reach out when a suitable role opens.</p>
            </div>
          )}
          {email && (
            <p className="mt-8 flex items-center gap-2 text-ink-600"><Mail size={16} className="text-wine-700" /> Email your CV to <a href={`mailto:${email}?subject=Job%20application`} className="font-bold text-wine-700">{email}</a></p>
          )}
        </div>
        <aside className="lg:col-span-5">
          <div className="card sticky top-[110px] p-7">
            <p className="eyebrow">Apply now</p>
            <p className="mt-3 text-sm text-ink-600">Share your name, phone and the role you are interested in.</p>
            <div className="mt-6"><EnquiryForm source="careers" compact showBudget={false} defaultMessage="I would like to apply for: " /></div>
          </div>
        </aside>
      </section>
    </>
  );
}
