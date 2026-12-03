import Image from 'next/image';
import Link from 'next/link';
import { mediaUrl, cx } from '@/lib/format';

/**
 * Uses the logo uploaded in Admin → Website Content → Branding.
 * Falls back to a typographic wordmark until the official logo file is uploaded.
 */
export default function Logo({ site, light = false, className = '' }) {
  const img = light ? site?.logoLight || site?.logo : site?.logo;
  return (
    <Link href="/" aria-label={`${site?.siteName || 'Propzar Realtors'} – home`} className={cx('inline-flex items-center', className)}>
      {img?.url ? (
        <Image
          src={mediaUrl(img.url)}
          alt={img.alt || site.siteName}
          width={img.width || 180}
          height={img.height || 56}
          priority
          className="h-16 w-auto object-contain sm:h-18"
        />
      ) : (
        <span className="flex items-center gap-3">
          <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0" aria-hidden="true">
            <rect width="64" height="64" rx="4" className={light ? 'fill-white' : 'fill-wine-800'} />
            <path d="M14 46 L32 16 L50 46" fill="none" strokeWidth="3" className={light ? 'stroke-wine-800' : 'stroke-ivory'} />
            <path d="M26 46 V31 h9.5 a5.5 5.5 0 0 1 0 11 H26" fill="none" strokeWidth="3" className={light ? 'stroke-wine-800' : 'stroke-ivory'} />
          </svg>
          <span className="leading-none">
            <span className={cx('block font-display text-[1.35rem] font-medium tracking-[0.06em]', light ? 'text-white' : 'text-ink-900')}>PROPZAR</span>
            <span className={cx('mt-1 block text-[9px] font-semibold uppercase tracking-[0.42em]', light ? 'text-wine-100' : 'text-wine-700')}>Realtors</span>
          </span>
        </span>
      )}
    </Link>
  );
}
