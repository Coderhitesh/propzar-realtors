'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cx } from '@/lib/format';

/** next/image that degrades to a branded gradient if the source fails */
export default function SafeImage({ src, alt = '', className = '', fallbackClassName = '', fallback = null, ...props }) {
  const [failed, setFailed] = useState(!src);
  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={cx('absolute inset-0 block bg-gradient-to-br from-wine-700 via-wine-900 to-ink-950', className, fallbackClassName)}
      >
        {fallback}
      </span>
    );
  }
  return <Image src={src} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
