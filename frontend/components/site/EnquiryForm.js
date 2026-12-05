'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import { BUDGETS } from '@/lib/config';

const readUtm = () => {
  if (typeof window === 'undefined') return undefined;
  const sp = new URLSearchParams(window.location.search);
  let stored = {};
  try {
    stored = JSON.parse(sessionStorage.getItem('pz_utm') || '{}');
  } catch {
    stored = {};
  }
  const utm = {
    source: sp.get('utm_source') || stored.source || undefined,
    medium: sp.get('utm_medium') || stored.medium || undefined,
    campaign: sp.get('utm_campaign') || stored.campaign || undefined,
  };
  return utm.source || utm.medium || utm.campaign ? utm : undefined;
};

const initial = { name: '', phone: '', email: '', message: '', budget: '' };

export default function EnquiryForm({ propertyId, source = 'website', compact = false, showBudget = true, dark = false, defaultMessage = '' }) {
  const [values, setValues] = useState({ ...initial, message: defaultMessage });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [msg, setMsg] = useState('');
  const startedAt = useRef(Date.now());
  const pathname = usePathname();

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (values.name.trim().length < 2) e.name = 'Please enter your name';
    const phone = values.phone.replace(/[\s()-]/g, '').replace(/^0([6-9]\d{9})$/, '$1');
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone) && !/^\+\d{8,15}$/.test(phone)) e.phone = 'Enter a valid mobile number';
    const email = values.email.trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email';
    setErrors(e);
    return !Object.keys(e).length;
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    const fd = new FormData(e.currentTarget);
    const rawPageUrl = typeof window !== 'undefined' ? window.location.href : pathname;
    try {
      const res = await fetch('/api/v1/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          email: values.email.trim(),
          budget: values.budget ? BUDGETS.find((b) => b.value === values.budget)?.label || '' : '',
          property: propertyId || undefined,
          source: String(source || 'website').slice(0, 160),
          pageUrl: String(rawPageUrl || '').slice(0, 1000),
          website: fd.get('company_ref') || '',
          startedAt: startedAt.current,
          utm: readUtm(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errs = json.errors || {};
        setErrors(errs);
        const firstExtra = Object.entries(errs).find(([k]) => !['name', 'phone', 'email', 'message'].includes(k))?.[1];
        throw new Error(firstExtra || json.message || 'Something went wrong');
      }
      setMsg(json.message);
      setStatus('done');
      setValues(initial);
      if (typeof window !== 'undefined' && window.gtag) window.gtag('event', 'generate_lead', { source });
    } catch (err) {
      setMsg(err.message || 'Could not send your enquiry. Please call us instead.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div className={`py-6 text-center ${dark ? 'text-white' : ''}`} role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-wine-700 text-white">
          <Check size={26} />
        </span>
        <p className={`mt-5 font-display text-2xl font-bold ${dark ? 'text-white' : 'text-ink-900'}`}>Enquiry received</p>
        <p className={`mx-auto mt-2 max-w-sm text-sm leading-relaxed ${dark ? 'text-white/70' : 'text-ink-600'}`}>{msg}</p>
        <button type="button" onClick={() => setStatus('idle')} className={`mt-6 text-xs font-semibold uppercase tracking-[0.16em] ${dark ? 'text-wine-100' : 'text-wine-700'}`}>
          Send another enquiry
        </button>
      </div>
    );
  }

  const label = `field-label ${dark ? '!text-white/60' : ''}`;
  const field = `field ${dark ? '!border-white/15 !bg-white/[0.06] !text-white placeholder:!text-white/35 focus:!border-wine-300' : ''}`;
  const err = (k) => errors[k] && <p className={`mt-1.5 text-xs ${dark ? 'text-wine-300' : 'text-wine-600'}`}>{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {/* honeypot */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <input
          type="text"
          name="company_ref"
          tabIndex={-1}
          autoComplete="new-password"
          data-lpignore="true"
          data-1p-ignore="true"
          aria-label="Leave blank"
        />
      </div>

      <div className={compact ? 'grid gap-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`n-${source}`} className={label}>Full name *</label>
          <input id={`n-${source}`} className={field} value={values.name} onChange={set('name')} autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} />
          {err('name')}
        </div>
        <div>
          <label htmlFor={`p-${source}`} className={label}>Mobile number *</label>
          <input id={`p-${source}`} className={field} value={values.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" aria-invalid={!!errors.phone} />
          {err('phone')}
        </div>
      </div>

      <div className={compact || !showBudget ? 'grid gap-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`e-${source}`} className={label}>Email <span className="normal-case tracking-normal opacity-70">(optional)</span></label>
          <input id={`e-${source}`} className={field} value={values.email} onChange={set('email')} type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} />
          {err('email')}
        </div>
        {showBudget && (
          <div>
            <label htmlFor={`b-${source}`} className={label}>Budget</label>
            <select id={`b-${source}`} className={field} value={values.budget} onChange={set('budget')}>
              <option value="">Select budget</option>
              {BUDGETS.map((b) => (
                <option key={b.value} value={b.value} className="text-ink-900">
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label htmlFor={`m-${source}`} className={label}>Your requirement</label>
        <textarea id={`m-${source}`} className={`${field} min-h-[96px] resize-y`} value={values.message} onChange={set('message')} rows={3} placeholder="E.g. 3 BHK on Dwarka Expressway, ready to move" />
        {err('message')}
      </div>

      {status === 'error' && <p className={`text-sm ${dark ? 'text-wine-300' : 'text-wine-600'}`} role="alert">{msg}</p>}

      <button type="submit" disabled={status === 'sending'} className={`${dark ? 'btn bg-white text-wine-900 hover:bg-wine-50' : 'btn-primary'} w-full`}>
        {status === 'sending' ? <Loader2 size={16} className="animate-spin" /> : null}
        {status === 'sending' ? 'Sending…' : 'Request a call back'}
      </button>
      <p className={`text-[11px] leading-relaxed ${dark ? 'text-white/45' : 'text-ink-500'}`}>
        By submitting, you agree to be contacted by Propzar Realtors about your enquiry. We never share your details for marketing.
      </p>
    </form>
  );
}
