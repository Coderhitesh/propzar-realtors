import { Phone, ArrowUpRight } from 'lucide-react';
import SafeImage from './SafeImage';
import Accent from './Accent';
import { EnquireButton } from './EnquiryProvider';
import { mediaUrl, telHref, whatsappHref } from '@/lib/format';

export default function CtaBand({ site, heading, text }) {
  const cta = site.cta || {};
  const bg = site.hero?.slides?.[1]?.image || site.hero?.slides?.[0]?.image || site.hero?.images?.[0];
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-wine-900 px-6 py-14 text-white sm:px-12 sm:py-20 lg:px-16">
        <div className="absolute inset-0 -z-10">
          {bg?.url && <SafeImage src={mediaUrl(bg.url)} alt="" fill sizes="(min-width:1320px) 1320px, 100vw" className="object-cover opacity-35" />}
          <div className="absolute inset-0 bg-gradient-to-r from-wine-950 via-wine-900/90 to-wine-800/40" />
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-gold-500/25 blur-3xl" />
        </div>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow eyebrow-light">Let’s talk</p>
            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] !text-white sm:text-5xl">
              <Accent text={heading || cta.heading || 'Looking for property in *Gurugram*?'} light />
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{text || cta.text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <EnquireButton source="cta-band" className="btn-gold">
              {cta.primaryLabel || 'Send an enquiry'} <ArrowUpRight size={17} />
            </EnquireButton>
            {site.contact?.phone && (
              <a href={telHref(site.contact.phone)} className="btn-ghost-light">
                <Phone size={16} /> {site.contact.phone}
              </a>
            )}
          </div>
        </div>
        {site.contact?.whatsapp && (
          <a href={whatsappHref(site.contact.whatsapp, site.contact.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block text-sm font-semibold text-gold-300 underline-offset-4 hover:underline">
            Prefer WhatsApp? Chat with us →
          </a>
        )}
      </div>
    </section>
  );
}
