'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Loader2, X, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { cx } from '@/lib/format';

/* ------------------------------- Buttons ------------------------------- */
export function Button({ variant = 'primary', size = 'md', loading, className = '', children, ...props }) {
  const v = {
    primary: 'bg-wine-700 text-white hover:bg-wine-800',
    dark: 'bg-ink-900 text-white hover:bg-ink-950',
    outline: 'border border-line bg-white text-ink-800 hover:border-ink-500',
    ghost: 'text-ink-700 hover:bg-pearl',
    danger: 'bg-red-700 text-white hover:bg-red-800',
    'danger-ghost': 'text-red-700 hover:bg-red-50',
  }[variant];
  const s = { sm: 'h-8 px-3 text-[12px]', md: 'h-10 px-4 text-[13px]', lg: 'h-11 px-5 text-sm' }[size];
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={cx('inline-flex items-center justify-center gap-2 rounded-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50', v, s, className)}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}

/* ------------------------------- Fields ------------------------------- */
export function Field({ label, hint, error, required, children, className = '', counter }) {
  return (
    <div className={className}>
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label className="text-[12px] font-semibold text-ink-700">
            {label}
            {required && <span className="text-wine-600"> *</span>}
          </label>
          {counter}
        </div>
      )}
      {children}
      {error ? <p className="mt-1 text-[12px] text-red-700">{error}</p> : hint ? <p className="mt-1 text-[12px] text-ink-500">{hint}</p> : null}
    </div>
  );
}

const inputCls =
  'w-full rounded-sm border border-line bg-white px-3 py-2.5 text-[14px] text-ink-900 placeholder:text-ink-400 focus:border-wine-600 focus:outline-none disabled:bg-pearl';

export const Input = ({ className = '', ...p }) => <input {...p} className={cx(inputCls, className)} />;
export const Textarea = ({ className = '', ...p }) => <textarea rows={4} {...p} className={cx(inputCls, 'resize-y', className)} />;
export function Select({ options = [], placeholder, className = '', ...p }) {
  return (
    <select {...p} className={cx(inputCls, 'pr-8', className)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-60')}>
      <button
        type="button"
        role="switch"
        aria-checked={!!checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx('relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition', checked ? 'bg-wine-700' : 'bg-ink-300')}
      >
        <span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', checked ? 'left-[18px]' : 'left-0.5')} />
      </button>
      {(label || hint) && (
        <span>
          {label && <span className="block text-[13.5px] font-medium text-ink-800">{label}</span>}
          {hint && <span className="block text-[12px] text-ink-500">{hint}</span>}
        </span>
      )}
    </label>
  );
}

export const CharCount = ({ value = '', max }) => (
  <span className={cx('text-[11px] tabular-nums', (value || '').length > max ? 'text-red-700' : 'text-ink-400')}>
    {(value || '').length}/{max}
  </span>
);

/* ------------------------------- Layout ------------------------------- */
export function Card({ title, description, actions, children, className = '', bodyClass = 'p-5 sm:p-6' }) {
  return (
    <section className={cx('rounded-sm border border-line bg-white', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            {title && <h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>}
            {description && <p className="mt-0.5 text-[12.5px] text-ink-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, description, actions, back }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back}
        <h1 className="font-display text-[1.9rem] font-bold leading-tight text-ink-900">{title}</h1>
        {description && <p className="mt-1 text-[13.5px] text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const BADGE = {
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  red: 'bg-red-50 text-red-800 ring-red-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  blue: 'bg-sky-50 text-sky-800 ring-sky-200',
  wine: 'bg-wine-50 text-wine-800 ring-wine-100',
  gray: 'bg-pearl text-ink-700 ring-line',
  violet: 'bg-violet-50 text-violet-800 ring-violet-200',
};
export const Badge = ({ color = 'gray', children }) => (
  <span className={cx('inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset', BADGE[color])}>{children}</span>
);

export const LEAD_COLORS = { new: 'wine', contacted: 'blue', 'follow-up': 'amber', interested: 'violet', converted: 'green', closed: 'gray' };

export const Spinner = ({ className = '' }) => (
  <div className={cx('flex items-center justify-center py-16 text-ink-400', className)}>
    <Loader2 className="animate-spin" />
  </div>
);

export function Empty({ title = 'Nothing here yet', text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Inbox className="text-ink-300" size={36} />
      <p className="mt-3 font-semibold text-ink-800">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[13px] text-ink-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="no-scrollbar -mx-1 mb-6 flex gap-1 overflow-x-auto border-b border-line px-1">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className={cx(
            '-mb-px shrink-0 border-b-2 px-3.5 py-2.5 text-[13px] font-semibold transition',
            active === t.key ? 'border-wine-700 text-wine-800' : 'border-transparent text-ink-500 hover:text-ink-800'
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Pager({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px] text-ink-600">
      <span>
        Page {meta.page} of {meta.pages} · {meta.total} total
      </span>
      <div className="flex gap-1">
        <Button variant="outline" size="sm" disabled={!meta.hasPrev} onClick={() => onPage(meta.page - 1)} aria-label="Previous page">
          <ChevronLeft size={14} />
        </Button>
        <Button variant="outline" size="sm" disabled={!meta.hasNext} onClick={() => onPage(meta.page + 1)} aria-label="Next page">
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------- Table ------------------------------- */
export function Table({ columns, rows, loading, empty, onRowClick, rowKey = '_id' }) {
  if (loading) return <Spinner />;
  if (!rows?.length) return empty || <Empty />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[13.5px]">
        <thead>
          <tr className="border-b border-line bg-pearl/60 text-[11px] uppercase tracking-[0.08em] text-ink-500">
            {columns.map((c) => (
              <th key={c.key} className={cx('px-4 py-3 font-semibold', c.className)}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r[rowKey]} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cx('align-middle', onRowClick && 'cursor-pointer hover:bg-ivory')}>
              {columns.map((c) => (
                <td key={c.key} className={cx('px-4 py-3', c.className)}>
                  {c.render ? c.render(r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------- Modal ------------------------------- */
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  const w = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' }[size];
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-ink-950/50" onClick={onClose} />
      <div className={cx('relative flex max-h-[94vh] w-full flex-col rounded-t-md bg-white shadow-2xl sm:rounded-sm', w)}>
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>
          <button type="button" onClick={onClose} className="p-1 text-ink-500 hover:text-ink-900" aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

/* ---------------------------- Toast + Confirm ---------------------------- */
const UiCtx = createContext(null);
export const useUi = () => useContext(UiCtx);

export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirm] = useState(null);

  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        setConfirm({ ...opts, resolve });
      }),
    []
  );

  const close = (v) => {
    confirmState?.resolve(v);
    setConfirm(null);
  };

  return (
    <UiCtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('pointer-events-auto flex items-start gap-3 rounded-sm border bg-white px-4 py-3 text-[13.5px] shadow-lg', t.type === 'error' ? 'border-red-200' : 'border-emerald-200')}>
            {t.type === 'error' ? <AlertCircle size={18} className="shrink-0 text-red-700" /> : <CheckCircle2 size={18} className="shrink-0 text-emerald-700" />}
            <span className="text-ink-800">{t.message}</span>
          </div>
        ))}
      </div>
      <Modal
        open={!!confirmState}
        onClose={() => close(false)}
        title={confirmState?.title || 'Are you sure?'}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => close(false)}>Cancel</Button>
            <Button variant={confirmState?.danger === false ? 'primary' : 'danger'} onClick={() => close(true)}>
              {confirmState?.confirmLabel || 'Delete'}
            </Button>
          </>
        }
      >
        <p className="text-[14px] text-ink-700">{confirmState?.message}</p>
      </Modal>
    </UiCtx.Provider>
  );
}
