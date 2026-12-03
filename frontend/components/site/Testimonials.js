'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { mediaUrl } from '@/lib/format';

/** Only renders real testimonials published from the admin panel. */
export default function Testimonials({ items = [] }) {
  const track = useRef(null);
  const scroll = (d) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.85, behavior: 'smooth' });

  return (
    <div>
      <div ref={track} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
        {items.map((t) => (
          <figure key={t._id} className="flex w-[86%] shrink-0 snap-start flex-col rounded-3xl bg-white p-8 text-ink-700 shadow-(--shadow-card) sm:w-[60%] lg:w-[calc((100%-2.5rem)/3)]">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-wine-50 text-wine-600">
              <Quote size={22} />
            </span>
            <blockquote className="mt-6 flex-1 text-[1.05rem] leading-relaxed text-ink-700">“{t.content}”</blockquote>
            <figcaption className="mt-8 flex items-center gap-4 border-t border-line pt-6">
              {t.photo?.url ? (
                <Image src={mediaUrl(t.photo.url)} alt={t.name} width={52} height={52} className="h-13 w-13 rounded-full object-cover ring-2 ring-gold-300" />
              ) : (
                <span className="flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-wine-600 to-wine-800 text-lg font-bold text-white">{t.name?.[0]}</span>
              )}
              <span>
                <span className="block font-bold text-ink-900">{t.name}</span>
                <span className="block text-[13px] text-ink-500">{[t.designation, t.propertyName].filter(Boolean).join(' · ')}</span>
                {t.source && <span className="mt-0.5 block text-[11.5px] font-semibold text-gold-600">{t.source}</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      {items.length > 3 && (
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous testimonials" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-wine-900"><ArrowLeft size={18} /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next testimonials" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-wine-900"><ArrowRight size={18} /></button>
        </div>
      )}
    </div>
  );
}
