'use client';

import Link from 'next/link';
import { Plus, Pencil, ExternalLink, Trash2 } from 'lucide-react';
import api from '@/services/adminApi';
import { useList } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Badge, Button, Card, PageHeader, Table, Empty, useUi } from '@/components/admin/ui';

export default function LandingAdmin() {
  return (
    <RequirePerm perm="landing">
      <LandingList />
    </RequirePerm>
  );
}

function LandingList() {
  const list = useList('/admin/landing-pages', { limit: 100 });
  const { confirm, toast } = useUi();
  const remove = async (r) => {
    if (!(await confirm({ title: 'Delete page?', message: `/${r.slug} will stop working. Consider adding a redirect.` }))) return;
    await api.del(`/admin/landing-pages/${r._id}`).catch((e) => toast(e.message, 'error'));
    list.reload();
  };
  return (
    <>
      <PageHeader
        title="SEO landing pages"
        description="Keyword-focused pages such as /property-dealers-in-gurgaon. Each needs unique content to avoid duplicate SEO."
        actions={<Link href="/admin/landing-pages/new"><Button><Plus size={15} /> New page</Button></Link>}
      />
      <Card bodyClass="">
        <Table
          rows={list.data}
          loading={list.loading}
          empty={<Empty title="No landing pages" />}
          columns={[
            { key: 'heading', label: 'Page', render: (r) => (<Link href={`/admin/landing-pages/${r._id}`}><p className="font-semibold text-ink-900 hover:text-wine-700">{r.heading}</p><p className="text-[12px] text-ink-500">/{r.slug}</p></Link>) },
            { key: 'seo', label: 'SEO title', render: (r) => <span className="text-[12.5px] text-ink-600">{r.seo?.title || '—'}</span> },
            { key: 'faqs', label: 'FAQs', render: (r) => r.faqs?.length || 0 },
            { key: 'published', label: 'Status', render: (r) => <Badge color={r.published ? 'green' : 'gray'}>{r.published ? 'Published' : 'Hidden'}</Badge> },
            {
              key: 'a',
              label: '',
              className: 'text-right whitespace-nowrap',
              render: (r) => (
                <div className="flex justify-end gap-1">
                  <Link href={`/admin/landing-pages/${r._id}`}><Button size="sm" variant="ghost" aria-label="Edit"><Pencil size={14} /></Button></Link>
                  <a href={`/${r.slug}`} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="ghost" aria-label="View"><ExternalLink size={14} /></Button></a>
                  <Button size="sm" variant="danger-ghost" onClick={() => remove(r)} aria-label="Delete"><Trash2 size={14} /></Button>
                </div>
              ),
            },
          ]}
        />
      </Card>
    </>
  );
}
