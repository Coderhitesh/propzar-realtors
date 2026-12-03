import { MapPin, Phone, Mail, Clock, Navigation, ArrowUpRight } from 'lucide-react';
import { getSettings } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { telHref, whatsappHref } from '@/lib/format';
import { PageHero, MapEmbed } from '@/components/site/ui';
import EnquiryForm from '@/components/site/EnquiryForm';
import { WhatsAppIcon } from '@/components/site/ContactDock';

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({ key: 'contact', title: 'Contact Us', path: '/contact' });
}

const fmt = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`;
};

function Hours({ hours }) {
  if (!hours || hours.mode === 'hidden') {
    return hours?.note ? <p className="text-[15px] text-ink-600">{hours.note}</p> : <p className="text-[15px] text-ink-600">Please call ahead to schedule a meeting.</p>;
  }
  if (hours.mode === '24x7') return <p className="text-[15px] text-ink-800">Open 24 hours, 7 days a week{hours.note ? ` · ${hours.note}` : ''}</p>;
  return (
    <dl className="space-y-1.5 text-[14.5px]">
      {(hours.schedule || []).map((d) => (
        <div key={d.day} className="flex justify-between gap-6">
          <dt className="text-ink-500">{d.day}</dt>
          <dd className="text-ink-800">{d.closed || !d.open ? 'Closed' : `${fmt(d.open)} – ${fmt(d.close)}`}</dd>
        </div>
      ))}
      {hours.note && <p className="pt-2 text-ink-500">{hours.note}</p>}
    </dl>
  );
}

export default async function ContactPage() {
  const { site, seo } = await getSettings();
  const c = site.contact || {};

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let’s talk property"
        intro="Call, WhatsApp or send us your requirement. Visits to our Sohna office are by appointment."
        crumbs={[{ label: 'Contact Us' }]}
        siteUrl={seo.siteUrl}
      />

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ul className="card divide-y divide-line px-6">
              <Item icon={MapPin} label="Office">
                <address className="not-italic leading-relaxed text-ink-800">{c.address}</address>
                {c.directionsUrl && (
                  <a href={c.directionsUrl} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3">
                    <Navigation size={13} /> Get directions
                  </a>
                )}
              </Item>
              <Item icon={Phone} label="Phone">
                <a href={telHref(c.phone)} className="font-display text-2xl font-bold text-ink-900 hover:text-wine-700">{c.phone}</a>
                {c.person && <p className="mt-1 text-sm text-ink-500">{c.person}</p>}
              </Item>
              {c.whatsapp && (
                <Item icon={WhatsAppIcon} label="WhatsApp">
                  <a href={whatsappHref(c.whatsapp, c.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="text-ink-900 hover:text-wine-700">
                    Message us on WhatsApp
                  </a>
                </Item>
              )}
              <Item icon={Mail} label="Email">
                <a href={`mailto:${c.email}`} className="text-ink-900 hover:text-wine-700">{c.email}</a>
              </Item>
              <Item icon={Clock} label="Business hours">
                <Hours hours={site.businessHours} />
              </Item>
            </ul>
            {c.googleBusinessUrl && (
              <a href={c.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">
                View on Google <ArrowUpRight size={14} />
              </a>
            )}
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="card p-7 sm:p-10">
              <p className="eyebrow">Send an enquiry</p>
              <h2 className="mt-4 font-display text-3xl font-bold text-ink-900">Tell us what you’re looking for</h2>
              <p className="mt-2 text-[15px] text-ink-600">We usually respond on the same working day.</p>
              <div className="mt-8">
                <EnquiryForm source="contact-page" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {c.mapEmbedUrl && (
        <section className="container-x pb-20" aria-label="Map">
          <div className="h-[440px] overflow-hidden rounded-3xl border border-line"><MapEmbed src={c.mapEmbedUrl} title="Propzar Realtors office on Google Maps" className="min-h-[440px]" /></div>
        </section>
      )}
    </>
  );
}

function Item({ icon: Icon, label, children }) {
  return (
    <li className="flex gap-5 py-6">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-wine-50 text-wine-700">
        <Icon size={17} />
      </span>
      <div>
        <p className="field-label">{label}</p>
        {children}
      </div>
    </li>
  );
}
