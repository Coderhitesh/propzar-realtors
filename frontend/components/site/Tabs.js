'use client';

import { useId, useState } from 'react';
import { cx } from '@/lib/format';

/** Accessible tab switcher. Panels are server-rendered and passed in as nodes. */
export default function Tabs({ tabs = [], light = false, align = 'left', className = '' }) {
  const [active, setActive] = useState(tabs[0]?.key);
  const id = useId();
  if (!tabs.length) return null;
  return (
    <div className={className}>
      <div role="tablist" className={cx('no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1', align === 'center' && 'sm:justify-center')}>
        {tabs.map((t) => {
          const on = t.key === active;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`${id}-tab-${t.key}`}
              aria-selected={on}
              aria-controls={`${id}-panel-${t.key}`}
              onClick={() => setActive(t.key)}
              className={cx(
                'shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-[13.5px] font-bold transition',
                on
                  ? light ? 'bg-gold-500 text-ink-900' : 'bg-wine-700 text-white shadow-[0_8px_24px_-10px_rgba(125,20,48,0.8)]'
                  : light ? 'bg-white/10 text-white/75 hover:bg-white/15' : 'bg-white text-ink-700 ring-1 ring-line hover:text-wine-700'
              )}
            >
              {t.label}
              {typeof t.count === 'number' && <span className={cx('ml-2 rounded-full px-2 py-0.5 text-[11px]', on ? 'bg-white/20' : light ? 'bg-white/10' : 'bg-pearl')}>{t.count}</span>}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" id={`${id}-panel-${t.key}`} aria-labelledby={`${id}-tab-${t.key}`} hidden={t.key !== active} className="mt-10">
          {t.content}
        </div>
      ))}
    </div>
  );
}
