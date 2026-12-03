'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import EnquiryForm from './EnquiryForm';

const Ctx = createContext({ open: () => {} });
export const useEnquiry = () => useContext(Ctx);

export default function EnquiryProvider({ children }) {
  const [state, setState] = useState(null); // { property?: {_id,title}, source }

  const open = useCallback((opts = {}) => setState({ source: 'enquiry-modal', ...opts }), []);
  const close = useCallback(() => setState(null), []);

  useEffect(() => {
    if (!state) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [state, close]);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {state && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="enq-title">
          <button type="button" aria-label="Close" onClick={close} className="absolute inset-0 bg-ink-950/60 backdrop-blur-[2px]" />
          <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white sm:max-w-lg sm:rounded-3xl">
            <div className="flex items-start justify-between gap-6 border-b border-line px-6 pb-5 pt-6 sm:px-8">
              <div>
                <p className="eyebrow">Enquire</p>
                <h2 id="enq-title" className="mt-3 font-display text-2xl font-bold text-ink-900">
                  {state.property ? state.property.title : 'Talk to a property consultant'}
                </h2>
              </div>
              <button type="button" onClick={close} className="-mr-2 p-2 text-ink-500 hover:text-ink-900" aria-label="Close enquiry form">
                <X size={22} />
              </button>
            </div>
            <div className="px-6 py-6 sm:px-8">
              <EnquiryForm propertyId={state.property?._id} source={state.source} compact />
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function EnquireButton({ property, source, className = 'btn-primary', children = 'Enquire now' }) {
  const { open } = useEnquiry();
  return (
    <button type="button" className={className} onClick={() => open({ property, source })}>
      {children}
    </button>
  );
}
