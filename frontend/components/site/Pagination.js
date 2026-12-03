import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '@/lib/format';

/** Crawlable <a> pagination that preserves current filters */
export default function Pagination({ page, pages, basePath, params = {} }) {
  if (!pages || pages <= 1) return null;
  const href = (p) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== 'page') sp.set(k, v);
    if (p > 1) sp.set('page', String(p));
    const s = sp.toString();
    return `${basePath}${s ? `?${s}` : ''}`;
  };

  const nums = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }

  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="flex h-11 w-11 items-center justify-center border border-line hover:border-ink-900" aria-label="Previous page"><ChevronLeft size={16} /></Link>
      ) : (
        <span className="flex h-11 w-11 items-center justify-center border border-line text-ink-300"><ChevronLeft size={16} /></span>
      )}
      {nums.map((n, i) =>
        n === '…' ? (
          <span key={`e${i}`} className="px-2 text-ink-400">…</span>
        ) : (
          <Link
            key={n}
            href={href(n)}
            aria-current={n === page ? 'page' : undefined}
            className={cx('flex h-11 min-w-11 items-center justify-center border px-3 text-sm tabular-nums', n === page ? 'border-ink-900 bg-ink-900 text-white' : 'border-line hover:border-ink-900')}
          >
            {n}
          </Link>
        )
      )}
      {page < pages ? (
        <Link href={href(page + 1)} rel="next" className="flex h-11 w-11 items-center justify-center border border-line hover:border-ink-900" aria-label="Next page"><ChevronRight size={16} /></Link>
      ) : (
        <span className="flex h-11 w-11 items-center justify-center border border-line text-ink-300"><ChevronRight size={16} /></span>
      )}
    </nav>
  );
}
