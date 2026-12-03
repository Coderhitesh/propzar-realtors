'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Copy, ExternalLink, Trash2, Star } from 'lucide-react';
import api from '@/services/adminApi';
import { useList } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Badge, Button, Card, Input, PageHeader, Pager, Select, Table, Toggle, Empty, useUi } from '@/components/admin/ui';
import { STATUS_LABELS } from '@/lib/config';
import { mediaUrl, priceLabel } from '@/lib/format';

export default function PropertiesAdmin() {
  return (
    <RequirePerm perm="properties">
      <PropertiesList />
    </RequirePerm>
  );
}

function PropertiesList() {
  const list = useList('/admin/properties', { limit: 20 });
  const { toast, confirm } = useUi();
  const router = useRouter();

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const init = {};
    ['published', 'featured', 'segment', 'status'].forEach((k) => sp.get(k) && (init[k] = sp.get(k)));
    if (Object.keys(init).length) list.setParams(init);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = async (row, body) => {
    list.setData((d) => d.map((r) => (r._id === row._id ? { ...r, ...body } : r)));
    try {
      await api.patch(`/admin/properties/${row._id}`, body);
    } catch (e) {
      toast(e.message, 'error');
      list.reload();
    }
  };

  const remove = async (row) => {
    if (!(await confirm({ title: 'Delete property?', message: `“${row.title}” will be permanently deleted. Enquiries linked to it are kept.` }))) return;
    try {
      await api.del(`/admin/properties/${row._id}`);
      toast('Property deleted');
      list.reload();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const duplicate = async (row) => {
    try {
      const { data } = await api.post(`/admin/properties/${row._id}/duplicate`);
      toast('Duplicated as draft');
      router.push(`/admin/properties/${data._id}`);
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Property',
      render: (r) => (
        <Link href={`/admin/properties/${r._id}`} className="flex items-center gap-3">
          <span className="h-12 w-16 shrink-0 overflow-hidden rounded-sm bg-pearl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.images?.[0]?.url && <img src={mediaUrl(r.images[0].url)} alt="" className="h-full w-full object-cover" />}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink-900 hover:text-wine-700">{r.title} {r.isDemo && <Badge color="amber">Demo</Badge>}</span>
            <span className="block truncate text-[12px] text-ink-500">{[r.category?.name, r.location?.name].filter(Boolean).join(' · ') || '—'}</span>
          </span>
        </Link>
      ),
    },
    { key: 'segment', label: 'Category', render: (r) => <span className="capitalize">{r.segment}</span> },
    { key: 'price', label: 'Price', render: (r) => priceLabel(r.price) || <span className="text-ink-400">—</span> },
    { key: 'status', label: 'Status', render: (r) => <Badge color={r.status === 'sold-out' ? 'gray' : 'blue'}>{STATUS_LABELS[r.status]}</Badge> },
    { key: 'published', label: 'Published', render: (r) => <Toggle checked={r.published} onChange={(v) => patch(r, { published: v })} /> },
    {
      key: 'featured',
      label: 'Featured',
      render: (r) => (
        <button type="button" onClick={() => patch(r, { featured: !r.featured })} aria-label="Toggle featured" className={r.featured ? 'text-amber-500' : 'text-ink-300 hover:text-ink-500'}>
          <Star size={18} fill={r.featured ? 'currentColor' : 'none'} />
        </button>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right whitespace-nowrap',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Link href={`/admin/properties/${r._id}`}><Button size="sm" variant="ghost" aria-label="Edit"><Pencil size={14} /></Button></Link>
          <Button size="sm" variant="ghost" onClick={() => duplicate(r)} aria-label="Duplicate"><Copy size={14} /></Button>
          {r.published && (
            <a href={`/properties/${r.slug}`} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="ghost" aria-label="View on site"><ExternalLink size={14} /></Button></a>
          )}
          <Button size="sm" variant="danger-ghost" onClick={() => remove(r)} aria-label="Delete"><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Properties"
        description="Add, edit and publish property listings."
        actions={<Link href="/admin/properties/new"><Button><Plus size={15} /> Add property</Button></Link>}
      />
      <Card bodyClass="">
        <div className="flex flex-wrap gap-2 border-b border-line p-4">
          <Input className="!w-full sm:!w-72" placeholder="Search title, project, locality…" value={list.params.q || ''} onChange={(e) => list.setParams({ q: e.target.value })} />
          <Select className="!w-auto" placeholder="All categories" value={list.params.segment || ''} onChange={(e) => list.setParams({ segment: e.target.value })} options={[{ value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial' }]} />
          <Select className="!w-auto" placeholder="Any status" value={list.params.status || ''} onChange={(e) => list.setParams({ status: e.target.value })} options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))} />
          <Select className="!w-auto" placeholder="Published & drafts" value={list.params.published || ''} onChange={(e) => list.setParams({ published: e.target.value })} options={[{ value: 'true', label: 'Published' }, { value: 'false', label: 'Drafts' }]} />
          <Select className="!w-auto" placeholder="Featured: any" value={list.params.featured || ''} onChange={(e) => list.setParams({ featured: e.target.value })} options={[{ value: 'true', label: 'Featured only' }]} />
        </div>
        <Table
          columns={columns}
          rows={list.data}
          loading={list.loading}
          empty={<Empty title="No properties found" text="Add your first property listing to show it on the website." action={<Link href="/admin/properties/new"><Button><Plus size={15} /> Add property</Button></Link>} />}
        />
        <Pager meta={list.meta} onPage={list.setPage} />
      </Card>
    </>
  );
}
