import { PROJECT_TYPE } from '@/lib/site-nav';

const TONES = {
  luxury: 'from-wine-700 via-wine-900 to-ink-950',
  affordable: 'from-[#1f4e5a] via-[#173a44] to-ink-950',
  commercial: 'from-[#4a3b1c] via-[#2e2512] to-ink-950',
  plots: 'from-[#2f4a26] via-[#1e3019] to-ink-950',
  'builder-floors': 'from-[#3d2b52] via-[#281c37] to-ink-950',
};

/**
 * Branded placeholder used until real project photos are uploaded.
 * Shows the developer + project name instead of a stock photo (no misleading imagery).
 */
export default function ProjectArt({ p, size = 'md' }) {
  const tone = TONES[p.projectType] || TONES.luxury;
  const big = size === 'lg';
  return (
    <span className={`absolute inset-0 flex flex-col ${big ? 'justify-end' : 'justify-start gap-2 pt-12'} overflow-hidden bg-gradient-to-br ${tone} p-5 text-left text-white`}>
      <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/3 w-full text-white/[0.06]" aria-hidden="true">
        <path d="M0 120V80l40-14 30 10 40-30 36 18 44-40 40 26 30-12 46 30 34-16 60 20v48z" fill="currentColor" />
      </svg>
      <span className="dots absolute inset-0 opacity-40" />
      <span className="relative text-[10.5px] font-bold uppercase tracking-[0.2em] text-gold-300/90">{p.developer || PROJECT_TYPE[p.projectType]?.short || 'Propzar'}</span>
      <span className="relative">
        <span className={`block font-serif italic leading-tight text-white/95 ${big ? 'text-4xl sm:text-5xl' : 'text-[1.7rem]'}`}>{p.projectName || p.title}</span>
        {p.locality && <span className="mt-1 block text-[12px] font-semibold text-white/55">{p.locality}</span>}
      </span>
    </span>
  );
}
