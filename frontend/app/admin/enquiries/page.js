'use client';

import { useEffect, useState } from 'react';
import { Download, Phone, Mail, Trash2, X, MessageCircle, ExternalLink } from 'lucide-react';
import api from '@/services/adminApi';
import { useList, useSaver } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Badge, Button, Card, Field, Input, LEAD_COLORS, PageHeader, Pager, Select, Spinner, Table, Textarea, Empty, useUi } from '@/components/admin/ui';
import { formatDate, telHref, whatsappHref, cx } from '@/lib/format';

const STATUSES = ['new', 'contacted', 'follow-up', 'interested', 'converted', 'closed'];
const label = (s) => s.replace('-', ' ').replace(/^\w/, (c) => c.toUpperCase());
const dt = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

export default function EnquiriesAdmin() {
  return (
    <RequirePerm perm="enquiries">
      <Enquiries />
    </RequirePerm>
  );
}

function Enquiries() {
  const list = useList('/admin/enquiries', { limit: 25 });
  const [openId, setOpenId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const { toast } = useUi();

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('status')) list.setParams({ status: sp.get('status') });
    if (sp.get('open')) setOpenId(sp.get('open'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = list.meta?.statusCounts || {};
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const p = new URLSearchParams(Object.entries(list.params).filter(([k, v]) => v && !['page', 'limit'].includes(k)));
      const res = await api.raw(`/admin/enquiries/export?${p}`);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `propzar-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.name}</p>
          <p className="text-[12px] text-ink-500">{r.phone}{r.email ? ` · ${r.email}` : ''}</p>
        </div>
      ),
    },
    { key: 'propertyTitle', label: 'Property of interest', render: (r) => <span className="line-clamp-1">{r.propertyTitle || <span className="text-ink-400">General enquiry</span>}</span> },
    { key: 'message', label: 'Message', className: 'max-w-[260px]', render: (r) => <span className="line-clamp-2 text-[12.5px] text-ink-600">{r.message || '—'}</span> },
    { key: 'source', label: 'Source', render: (r) => <span className="text-[12px] text-ink-500">{r.source}</span> },
    { key: 'createdAt', label: 'Date', className: 'whitespace-nowrap', render: (r) => <span className="text-[12.5px]">{dt(r.createdAt)}</span> },
    { key: 'status', label: 'Status', render: (r) => <Badge color={LEAD_COLORS[r.status]}>{label(r.status)}</Badge> },
  ];

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Website leads – update status, add notes and follow up."
        actions={<Button variant="outline" onClick={exportCsv} loading={exporting}><Download size={14} /> Export CSV</Button>}
      />

      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
        {[['', `All (${all})`], ...STATUSES.map((s) => [s, `${label(s)} (${counts[s] || 0})`])].map(([k, l]) => (
          <button
            key={k || 'all'}
            type="button"
            onClick={() => list.setParams({ status: k })}
            className={cx('shrink-0 rounded-sm border px-3 py-1.5 text-[12.5px] font-semibold', (list.params.status || '') === k ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white text-ink-600 hover:border-ink-400')}
          >
            {l}
          </button>
        ))}
      </div>

      <Card bodyClass="">
        <div className="flex flex-wrap items-end gap-2 border-b border-line p-4">
          <Input className="!w-full sm:!w-72" placeholder="Search name, phone, email, property…" value={list.params.q || ''} onChange={(e) => list.setParams({ q: e.target.value })} />
          <label className="text-[11px] text-ink-500">
            From
            <Input type="date" className="!py-2" value={list.params.from || ''} onChange={(e) => list.setParams({ from: e.target.value })} />
          </label>
          <label className="text-[11px] text-ink-500">
            To
            <Input type="date" className="!py-2" value={list.params.to || ''} onChange={(e) => list.setParams({ to: e.target.value })} />
          </label>
        </div>
        <Table columns={columns} rows={list.data} loading={list.loading} onRowClick={(r) => setOpenId(r._id)} empty={<Empty title="No enquiries" text="Enquiries submitted on the website will appear here." />} />
        <Pager meta={list.meta} onPage={list.setPage} />
      </Card>

      {openId && <EnquiryDrawer id={openId} onClose={() => setOpenId(null)} onChanged={list.reload} />}
    </>
  );
}

function EnquiryDrawer({ id, onClose, onChanged }) {
  const [e, setE] = useState(null);
  const [note, setNote] = useState('');
  const { saving, run } = useSaver();
  const { confirm, toast } = useUi();

  useEffect(() => {
    api.get(`/admin/enquiries/${id}`).then((j) => setE(j.data)).catch((err) => toast(err.message, 'error'));
  }, [id, toast]);

  const update = async (body, msg) => {
    const res = await run(() => api.patch(`/admin/enquiries/${id}`, body), { success: msg });
    if (res) {
      setE((prev) => ({ ...prev, ...res.data }));
      onChanged();
    }
    return res;
  };

  const remove = async () => {
    if (!(await confirm({ title: 'Delete enquiry?', message: 'This lead and its notes will be permanently removed.' }))) return;
    await api.del(`/admin/enquiries/${id}`);
    toast('Enquiry deleted');
    onChanged();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Enquiry details">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-ink-950/40" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink-900">Enquiry</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        {!e ? (
          <Spinner />
        ) : (
          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <div>
              <p className="font-display text-3xl font-bold text-ink-900">{e.name}</p>
              <p className="mt-1 text-[13px] text-ink-500">Received {dt(e.createdAt)} · via {e.source}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={telHref(e.phone)}><Button variant="outline" size="sm"><Phone size={13} /> {e.phone}</Button></a>
                <a href={whatsappHref(e.phone.replace(/\D/g, '').length === 10 ? `91${e.phone.replace(/\D/g, '')}` : e.phone,`Hello ${e.name}, this is Propzar Realtors regarding your enquiry${e.propertyTitle ? ` for ${e.propertyTitle}` : ''}.`)} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm"><MessageCircle size={13} /> WhatsApp</Button>
                </a>
                {e.email && <a href={`mailto:${e.email}`}><Button variant="outline" size="sm"><Mail size={13} /> {e.email}</Button></a>}
              </div>
            </div>

            <dl className="grid gap-px overflow-hidden rounded-sm border border-line bg-line text-[13.5px] sm:grid-cols-2">
              <div className="bg-white p-3 sm:col-span-2">
                <dt className="text-[11px] uppercase tracking-wider text-ink-400">Property</dt>
                <dd className="mt-1 text-ink-900">
                  {e.propertyTitle || 'General enquiry'}
                  {e.property?.slug && (
                    <a href={`/properties/${e.property.slug}`} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex text-wine-700"><ExternalLink size={13} /></a>
                  )}
                </dd>
              </div>
              <div className="bg-white p-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">Budget</dt><dd className="mt-1">{e.budget || '—'}</dd></div>
              <div className="bg-white p-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">Email sent</dt><dd className="mt-1">{e.emailNotified ? 'Yes' : 'No'}</dd></div>
              <div className="bg-white p-3 sm:col-span-2"><dt className="text-[11px] uppercase tracking-wider text-ink-400">Message</dt><dd className="mt-1 whitespace-pre-wrap">{e.message || '—'}</dd></div>
              {e.pageUrl && <div className="bg-white p-3 sm:col-span-2"><dt className="text-[11px] uppercase tracking-wider text-ink-400">Page</dt><dd className="mt-1 break-all text-[12px] text-ink-600">{e.pageUrl}</dd></div>}
              {e.utm?.source && <div className="bg-white p-3 sm:col-span-2"><dt className="text-[11px] uppercase tracking-wider text-ink-400">Campaign</dt><dd className="mt-1 text-[12px]">{[e.utm.source, e.utm.medium, e.utm.campaign].filter(Boolean).join(' / ')}</dd></div>}
            </dl>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Lead status">
                <Select value={e.status} onChange={(ev) => update({ status: ev.target.value }, 'Status updated')} options={STATUSES.map((s) => ({ value: s, label: label(s) }))} />
              </Field>
              <Field label="Follow-up date">
                <Input type="date" value={e.followUpAt ? e.followUpAt.slice(0, 10) : ''} onChange={(ev) => update({ followUpAt: ev.target.value || null }, 'Follow-up updated')} />
              </Field>
            </div>

            <div>
              <p className="mb-2 text-[12px] font-semibold text-ink-700">Internal notes</p>
              <div className="flex gap-2">
                <Textarea rows={2} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Called, shared brochure, site visit on Saturday…" />
                <Button
                  className="self-end"
                  loading={saving}
                  disabled={!note.trim()}
                  onClick={async () => {
                    if (await update({ note }, 'Note added')) setNote('');
                  }}
                >
                  Add
                </Button>
              </div>
              <ol className="mt-4 space-y-3">
                {[...(e.notes || [])].reverse().map((n) => (
                  <li key={n._id} className="rounded-sm border border-line bg-ivory p-3 text-[13.5px]">
                    <p className="whitespace-pre-wrap text-ink-800">{n.text}</p>
                    <p className="mt-1 text-[11.5px] text-ink-400">{n.byName} · {dt(n.at)}</p>
                  </li>
                ))}
              </ol>
            </div>

            {e.statusHistory?.length > 0 && (
              <div>
                <p className="mb-2 text-[12px] font-semibold text-ink-700">History</p>
                <ol className="space-y-1.5 border-l border-line pl-4 text-[12.5px] text-ink-600">
                  {e.statusHistory.map((h, i) => (
                    <li key={i}>
                      <Badge color={LEAD_COLORS[h.status]}>{label(h.status)}</Badge> by {h.by} · {formatDate(h.at)}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
        <footer className="flex justify-between border-t border-line px-5 py-3">
          <Button variant="danger-ghost" onClick={remove}><Trash2 size={14} /> Delete</Button>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </footer>
      </aside>
    </div>
  );
}
