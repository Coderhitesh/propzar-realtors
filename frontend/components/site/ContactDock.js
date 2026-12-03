'use client';

import { useEffect } from 'react';
import { Phone, MessageSquareText } from 'lucide-react';
import { useEnquiry } from './EnquiryProvider';
import { telHref, whatsappHref } from '@/lib/format';

function WhatsAppIcon({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88M20.47 3.49A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.31-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.42" />
    </svg>
  );
}

/** Mobile bottom contact bar + desktop floating WhatsApp button + UTM capture */
export default function ContactDock({ phone, whatsapp, whatsappMessage }) {
  const { open } = useEnquiry();

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('utm_source')) {
        sessionStorage.setItem(
          'pz_utm',
          JSON.stringify({ source: sp.get('utm_source'), medium: sp.get('utm_medium'), campaign: sp.get('utm_campaign') })
        );
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  const wa = whatsapp ? whatsappHref(whatsapp, whatsappMessage) : null;

  return (
    <>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="fixed bottom-8 right-8 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#1f7a4d] text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,.45)] transition hover:scale-105 md:flex"
        >
          <WhatsAppIcon size={26} />
        </a>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 backdrop-blur-md md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="grid grid-cols-3 divide-x divide-line">
          <a href={telHref(phone)} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-800">
            <Phone size={18} className="text-wine-700" /> Call
          </a>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-800">
              <span className="text-[#1f7a4d]"><WhatsAppIcon size={18} /></span> WhatsApp
            </a>
          ) : (
            <span />
          )}
          <button type="button" onClick={() => open({ source: 'mobile-bar' })} className="flex flex-col items-center gap-1 bg-wine-700 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white">
            <MessageSquareText size={18} /> Enquire
          </button>
        </div>
      </div>
    </>
  );
}

export { WhatsAppIcon };
