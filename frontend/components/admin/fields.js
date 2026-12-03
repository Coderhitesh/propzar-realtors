'use client';

import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react';
import { Button, Field, Input, Textarea, Toggle, CharCount } from './ui';

/** Tag / chip input for string arrays */
export function TagInput({ value = [], onChange, placeholder = 'Type and press Enter', suggestions = [] }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const items = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (!items.length) return;
    onChange([...new Set([...(value || []), ...items])]);
    setText('');
  };
  const avail = suggestions.filter((s) => !(value || []).includes(s));
  return (
    <div>
      <div className="flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-sm border border-line bg-white px-2 py-1.5 focus-within:border-wine-600">
        {(value || []).map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-sm bg-pearl px-2 py-1 text-[12.5px] text-ink-800">
            {t}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`} className="text-ink-400 hover:text-red-700">
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          className="min-w-[140px] flex-1 border-0 bg-transparent px-1 py-1 text-[14px] focus:outline-none"
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add(text);
            } else if (e.key === 'Backspace' && !text && value?.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => text && add(text)}
        />
      </div>
      {avail.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {avail.slice(0, 24).map((s) => (
            <button key={s} type="button" onClick={() => onChange([...(value || []), s])} className="rounded-sm border border-dashed border-line px-2 py-0.5 text-[11.5px] text-ink-500 hover:border-wine-600 hover:text-wine-700">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Repeater for arrays of objects.
 * fields: [{ key, label, type: 'text'|'textarea', placeholder, span }]
 */
export function Repeater({ value = [], onChange, fields, addLabel = 'Add item', empty = {}, max = 50 }) {
  const list = value || [];
  const update = (i, k, v) => onChange(list.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  const move = (i, d) => {
    const n = [...list];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div className="space-y-3">
      {list.map((it, i) => (
        <div key={i} className="rounded-sm border border-line bg-ivory p-3">
          <div className="grid gap-3 sm:grid-cols-6">
            {fields.map((f) => (
              <div key={f.key} className={f.span === 'full' ? 'sm:col-span-6' : f.span === 'third' ? 'sm:col-span-2' : 'sm:col-span-3'}>
                {f.type === 'textarea' ? (
                  <Textarea rows={2} placeholder={f.placeholder || f.label} value={it[f.key] || ''} onChange={(e) => update(i, f.key, e.target.value)} aria-label={f.label} />
                ) : (
                  <Input placeholder={f.placeholder || f.label} value={it[f.key] || ''} onChange={(e) => update(i, f.key, e.target.value)} aria-label={f.label} />
                )}
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={13} /></Button>
            <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move down"><ArrowDown size={13} /></Button>
            <Button size="sm" variant="danger-ghost" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 size={13} /></Button>
          </div>
        </div>
      ))}
      {list.length < max && (
        <Button variant="outline" size="sm" onClick={() => onChange([...list, { ...empty }])}>
          <Plus size={14} /> {addLabel}
        </Button>
      )}
    </div>
  );
}

/** Simple list of strings with one input per row */
export function StringList({ value = [], onChange, placeholder, addLabel = 'Add' }) {
  const list = value || [];
  return (
    <div className="space-y-2">
      {list.map((v, i) => (
        <div key={i} className="flex gap-2">
          <Input value={v} placeholder={placeholder} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
          <Button variant="danger-ghost" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 size={14} /></Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => onChange([...list, ''])}><Plus size={14} /> {addLabel}</Button>
    </div>
  );
}

/** SEO fields with Google snippet preview */
export function SeoFields({ value = {}, onChange, fallbackTitle = '', fallbackDescription = '', path = '/', errors = {} }) {
  const v = value || {};
  const set = (k, val) => onChange({ ...v, [k]: val });
  const title = v.title || fallbackTitle;
  const desc = v.description || fallbackDescription;
  const host = typeof window !== 'undefined' ? window.location.host : 'propzarrealtors.com';
  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-line bg-ivory p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Google preview</p>
        <p className="mt-2 truncate text-[12.5px] text-ink-600">{host}{path}</p>
        <p className="mt-0.5 truncate text-[18px] leading-snug text-[#1a0dab]">{title || 'Page title'}</p>
        <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-600">{desc || 'Meta description will appear here.'}</p>
      </div>
      <Field label="SEO title" hint="Ideal: 50–60 characters. Include the main keyword near the start." counter={<CharCount value={v.title} max={70} />} error={errors['seo.title']}>
        <Input value={v.title || ''} onChange={(e) => set('title', e.target.value)} placeholder={fallbackTitle} maxLength={70} />
      </Field>
      <Field label="Meta description" hint="Ideal: 140–160 characters. Summarise the page and include a call to action." counter={<CharCount value={v.description} max={170} />} error={errors['seo.description']}>
        <Textarea rows={3} value={v.description || ''} onChange={(e) => set('description', e.target.value)} placeholder={fallbackDescription} maxLength={170} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Focus keywords" hint="Comma separated (optional)">
          <Input value={v.keywords || ''} onChange={(e) => set('keywords', e.target.value)} />
        </Field>
        <Field label="Canonical URL" hint="Leave blank to use this page's own URL" error={errors['seo.canonical']}>
          <Input value={v.canonical || ''} onChange={(e) => set('canonical', e.target.value)} placeholder={path} />
        </Field>
      </div>
      <Field label="Social share image URL" hint="Optional – defaults to the cover image">
        <Input value={v.ogImage || ''} onChange={(e) => set('ogImage', e.target.value)} placeholder="/uploads/… or https://…" />
      </Field>
      <Toggle checked={!!v.noindex} onChange={(x) => set('noindex', x)} label="Hide from search engines (noindex)" hint="Use only for thin or temporary pages." />
    </div>
  );
}
