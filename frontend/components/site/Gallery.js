'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { mediaUrl, cx } from '@/lib/format';

export default function Gallery({ images = [], title }) {
  const [idx, setIdx] = useState(null);
  const n = images.length;
  const go = useCallback((d) => setIdx((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (idx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIdx(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [idx, go]);

  if (!n) {
    return (
      <div className="flex aspect-[16/8] items-center justify-center bg-gradient-to-br from-pearl to-stone">
        <span className="font-display text-7xl font-bold text-ink-300">{title?.[0]}</span>
      </div>
    );
  }

  const alt = (img, i) => img.alt || `${title} – image ${i + 1}`;

  return (
    <>
      <div className={cx('grid gap-2', n > 1 && 'md:grid-cols-4 md:grid-rows-2')}>
        {images.slice(0, 5).map((img, i) => (
          <button
            key={img.url + i}
            type="button"
            onClick={() => setIdx(i)}
            className={cx(
              'group relative overflow-hidden rounded-2xl bg-stone',
              i === 0 ? 'aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[480px]' : 'hidden aspect-[4/3] md:block',
              n === 1 && 'md:min-h-[520px]'
            )}
            aria-label={`Open image ${i + 1} of ${n}`}
          >
            <Image
              src={mediaUrl(img.url)}
              alt={alt(img, i)}
              fill
              priority={i === 0}
              sizes={i === 0 ? '(min-width:768px) 50vw, 100vw' : '25vw'}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            {i === 4 && n > 5 && (
              <span className="absolute inset-0 flex items-center justify-center bg-ink-950/55 font-display text-3xl text-white">+{n - 5}</span>
            )}
          </button>
        ))}
      </div>
      {n > 1 && (
        <button type="button" onClick={() => setIdx(0)} className="mt-3 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-700 hover:text-wine-700">
          <Expand size={14} /> View all {n} photos
        </button>
      )}

      {idx !== null && (
        <div className="fixed inset-0 z-[90] flex flex-col bg-ink-950/97" role="dialog" aria-modal="true" aria-label="Image gallery">
          <div className="flex items-center justify-between px-5 py-4 text-white/80">
            <span className="text-sm tabular-nums">{idx + 1} / {n}</span>
            <button type="button" onClick={() => setIdx(null)} aria-label="Close gallery" className="p-2 hover:text-white"><X size={26} /></button>
          </div>
          <div className="relative flex-1">
            <Image src={mediaUrl(images[idx].url)} alt={alt(images[idx], idx)} fill sizes="100vw" className="object-contain" />
            {n > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 p-3 text-white hover:bg-white/20"><ChevronLeft /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 p-3 text-white hover:bg-white/20"><ChevronRight /></button>
              </>
            )}
          </div>
          {images[idx].alt && <p className="px-5 py-4 text-center text-sm text-white/60">{images[idx].alt}</p>}
        </div>
      )}
    </>
  );
}
