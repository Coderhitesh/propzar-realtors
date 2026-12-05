'use client';

import { useId } from 'react';
import { cx } from '@/lib/format';

/** Number input + range slider kept in sync */
export function SliderField({ label, value, onChange, min, max, step = 1, prefix, suffix, format }) {
  const id = useId();
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-[14px] font-bold text-ink-800">{label}</label>
        <div className="flex items-center rounded-xl border border-line bg-white px-3 py-1.5 focus-within:border-wine-500 focus-within:ring-4 focus-within:ring-wine-100">
          {prefix && <span className="mr-1 text-[13px] font-semibold text-ink-500">{prefix}</span>}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            value={Number.isFinite(value) ? value : ''}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
            className="w-28 bg-transparent text-right text-[15px] font-bold text-ink-900 outline-none"
          />
          {suffix && <span className="ml-1 text-[13px] font-semibold text-ink-500">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value || 0))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full accent-wine-700"
        style={{ background: `linear-gradient(to right, var(--color-wine-600) ${pct}%, var(--color-stone) ${pct}%)` }}
      />
      {format && <p className="mt-1.5 text-right text-[12px] font-semibold text-ink-400">{format(value)}</p>}
    </div>
  );
}

export function Choice({ label, value, onChange, options }) {
  return (
    <fieldset>
      <legend className="text-[14px] font-bold text-ink-800">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cx('rounded-full px-4 py-2 text-[13px] font-bold transition', value === o.value ? 'bg-wine-700 text-white' : 'bg-pearl text-ink-700 hover:bg-wine-50')}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Result({ label, value, big = false, tone = 'default' }) {
  return (
    <div className={cx('rounded-2xl p-5', tone === 'dark' ? 'bg-white/10' : 'bg-pearl')}>
      <p className={cx('text-[12px] font-bold uppercase tracking-[0.12em]', tone === 'dark' ? 'text-white/60' : 'text-ink-500')}>{label}</p>
      <p className={cx('mt-1 font-display font-extrabold', big ? 'text-3xl sm:text-4xl' : 'text-xl', tone === 'dark' ? 'text-gold-300' : 'text-wine-700')}>{value}</p>
    </div>
  );
}

/** Two-slice donut (e.g. principal vs interest) */
export function Donut({ a, b, labelA, labelB }) {
  const total = a + b || 1;
  const pa = a / total;
  const C = 2 * Math.PI * 42;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="h-32 w-32 shrink-0 -rotate-90" role="img" aria-label={`${labelA} ${Math.round(pa * 100)}%, ${labelB} ${Math.round((1 - pa) * 100)}%`}>
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-gold-300)" strokeWidth="14" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-wine-700)" strokeWidth="14" strokeDasharray={`${pa * C} ${C}`} />
      </svg>
      <ul className="space-y-2 text-[13.5px]">
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-wine-700" /> {labelA} <b className="ml-1">{Math.round(pa * 100)}%</b></li>
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-gold-300" /> {labelB} <b className="ml-1">{Math.round((1 - pa) * 100)}%</b></li>
      </ul>
    </div>
  );
}

export function CalcShell({ inputs, results, note }) {
  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-(--shadow-card) lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-8 p-6 sm:p-9">{inputs}</div>
      <div className="relative isolate overflow-hidden bg-gradient-to-br from-wine-900 to-ink-950 p-6 text-white sm:p-9">
        <span aria-hidden="true" className="dots absolute inset-0 -z-10 opacity-60" />
        {results}
        {note && <p className="mt-6 text-[12px] leading-relaxed text-white/50">{note}</p>}
      </div>
    </div>
  );
}
