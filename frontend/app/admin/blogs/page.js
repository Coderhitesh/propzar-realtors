'use client';

import Link from 'next/link';
import { Plus, Pencil, ExternalLink, Trash2 } from 'lucide-react';
import api from '@/services/adminApi';
import { useList } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Badge, Button, Card, Input, PageHeader, Pager, Select, Table, Empty, useUi } from '@/components/admin/ui';
import { formatDate, mediaUrl } from '@/lib/format';

export default function BlogsAdmin() {
  return (
    <RequirePerm perm="blogs">
      <BlogList />
    </RequirePerm>
  );
}

function BlogList() {
  const list = useList('/admin/blogs', { limit: 20 });
  const { confirm, toast } = useUi();

  const remove = async (r) => {
    if (!(await confirm({ title: 'Delete post?', message: `“${r.title}” will be permanently deleted.` }))) return;
    try {
      await api.del(`/admin/blogs/${r._id}`);
      toast('Post deleted');
      list.reload();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Blog posts" description="Publish SEO articles about Sohna & South Gurugram real estate." actions={<Link href="/admin/blogs/new"><Button><Plus size={15} /> New post</Button></Link>} />
      <Card bodyClass="">
        <div className="flex flex-wrap gap-2 border-b border-line p-4">
          <Input className="!w-full sm:!w-72" placeholder="Search posts…" value={list.params.q || ''} onChange={(e) => list.setParams({ q: e.target.value })} />
          <Select className="!w-auto" placeholder="All statuses" value={list.params.status || ''} onChange={(e) => list.setParams({ status: e.target.value })} options={[{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Drafts' }]} />
        </div>
        <Table
          rows={list.data}
          loading={list.loading}
          empty={<Empty title="No posts yet" action={<Link href="/admin/blogs/new"><Button><Plus size={15} /> Write your first post</Button></Link>} />}
          columns={[
            {
              key: 'title',
              label: 'Title',
              render: (r) => (
                <Link href={`/admin/blogs/${r._id}`} className="flex items-center gap-3">
                  <span className="h-11 w-16 shrink-0 overflow-hidden rounded-sm bg-pearl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.featuredImage?.url && <img src={mediaUrl(r.featuredImage.url)} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink-900 hover:text-wine-700">{r.title}</span>
                    <span className="block truncate text-[12px] text-ink-500">/blog/{r.slug}</span>
                  </span>
                </Link>
              ),
            },
            { key: 'category', label: 'Category', render: (r) => r.category?.name || '—' },
            { key: 'status', label: 'Status', render: (r) => <Badge color={r.status === 'published' ? 'green' : 'gray'}>{r.status}</Badge> },
            { key: 'publishedAt', label: 'Published', render: (r) => (r.publishedAt ? formatDate(r.publishedAt) : '—') },
            {
              key: 'a',
              label: '',
              className: 'text-right whitespace-nowrap',
              render: (r) => (
                <div className="flex justify-end gap-1">
                  <Link href={`/admin/blogs/${r._id}`}><Button size="sm" variant="ghost" aria-label="Edit"><Pencil size={14} /></Button></Link>
                  {r.status === 'published' && <a href={`/blog/${r.slug}`} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="ghost" aria-label="View"><ExternalLink size={14} /></Button></a>}
                  <Button size="sm" variant="danger-ghost" onClick={() => remove(r)} aria-label="Delete"><Trash2 size={14} /></Button>
                </div>
              ),
            },
          ]}
        />
        <Pager meta={list.meta} onPage={list.setPage} />
      </Card>
    </>
  );
}
