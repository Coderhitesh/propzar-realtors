'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import SafeImage from './SafeImage';
import Accent from './Accent';
import HeroArt from './HeroArt';
import { useEnquiry } from './EnquiryProvider';
import { mediaUrl, cx } from '@/lib/format';

/**
 * Full-screen hero slider (Admin → Website content → Homepage → Hero slides).
 * Crossfade + Ken Burns, autoplay with progress, pause on hover/focus, swipe, keyboard, reduced-motion aware.
 */
export default function HeroSlider({ slides = [], autoplaySeconds = 6, secondaryLabel = 'Talk to a consultant', children }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touch = useRef(null);
  const { open } = useEnquiry();
  const n = slides.length;
  const go = useCallback((d) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (n < 2 || paused || reduced) return undefined;
    const t = setTimeout(() => go(1), autoplaySeconds * 1000);
    return () => clearTimeout(t);
  }, [i, n, paused, reduced, autoplaySeconds, go]);

  const s = slides[i] || {};

  return (
    <section
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink-950 text-white lg:min-h-[860px]"
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      {/* Slides */}
      <div className="absolute inset-0 -z-10">
        {n === 0 && <HeroArt />}
        {slides.map((sl, k) => (
          <div
            key={k}
            className={cx('absolute inset-0 transition-opacity duration-[1400ms] ease-out', k === i ? 'opacity-100' : 'opacity-0')}
            aria-hidden={k !== i}
          >
            {sl.image?.url ? (
              <div className={cx('absolute inset-0', k === i && !reduced && 'animate-kenburns')}>
                <SafeImage src={mediaUrl(sl.image.url)} alt={sl.image.alt || sl.heading || ''} fill priority={k === 0} sizes="100vw" className="object-cover" />
              </div>
            ) : (
              <HeroArt />
            )}
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/45 to-ink-950/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-ink-950/40" />
      </div>

      {/* Copy */}
      <div className="container-x relative flex flex-1 flex-col justify-center pb-10 pt-[130px] lg:pt-[160px]">
        <div key={i} className="max-w-3xl" aria-live="polite">
          {s.eyebrow && (
            <p className="eyebrow eyebrow-light animate-fade-up">
              <span className="h-1.5 w-1.5 rounded-full bg-wine-600" />
              {s.eyebrow}
            </p>
          )}
          {i === 0 ? (
            <h1 className="mt-6 animate-fade-up font-display text-[2.6rem] font-extrabold leading-[1.04] !text-white [animation-delay:120ms] sm:text-6xl lg:text-[4.6rem]">
              <Accent text={s.heading} highlight={s.highlight} light />
            </h1>
          ) : (
            <p className="mt-6 animate-fade-up font-display text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-white [animation-delay:120ms] sm:text-6xl lg:text-[4.6rem]">
              <Accent text={s.heading} highlight={s.highlight} light />
            </p>
          )}
          {s.description && <p className="mt-6 max-w-xl animate-fade-up text-[1.05rem] leading-relaxed text-white/75 [animation-delay:240ms] sm:text-lg">{s.description}</p>}
          <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:360ms]">
            <Link href={s.ctaHref || '/properties'} className="btn-primary">
              {s.ctaLabel || 'Explore properties'} <ArrowUpRight size={17} />
            </Link>
            <button type="button" onClick={() => open({ source: 'hero' })} className="btn-ghost-light">
              {secondaryLabel}
            </button>
          </div>
        </div>

        {/* Controls */}
        {n > 1 && (
          <div className="mt-12 flex items-center gap-6 lg:absolute lg:bottom-[150px] lg:right-10 lg:mt-0">
            <span className="font-display text-sm font-bold tabular-nums text-white/80">
              {String(i + 1).padStart(2, '0')} <span className="text-white/35">/ {String(n).padStart(2, '0')}</span>
            </span>
            <div className="flex gap-2" role="tablist" aria-label="Slides">
              {slides.map((_, k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={k === i}
                  aria-label={`Slide ${k + 1}`}
                  onClick={() => setI(k)}
                  className="relative h-1 w-10 overflow-hidden rounded-full bg-white/25"
                >
                  {k === i && (
                    <span
                      key={`${i}-${paused}`}
                      className={cx('absolute inset-0 origin-left rounded-full bg-gold-500', !paused && !reduced ? 'animate-progress' : '')}
                      style={!paused && !reduced ? { animationDuration: `${autoplaySeconds}s` } : undefined}
                    />
                  )}
                  {k < i && <span className="absolute inset-0 rounded-full bg-white/70" />}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/5 backdrop-blur transition hover:bg-white hover:text-ink-900">
                <ArrowLeft size={18} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next slide" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/5 backdrop-blur transition hover:bg-white hover:text-ink-900">
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Search / stats slot */}
      <div className="container-x relative pb-8 lg:pb-12">{children}</div>
    </section>
  );
}
