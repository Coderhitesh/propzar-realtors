'use client';

import Link from 'next/link';
import { Building2, CheckCircle2, Star, Inbox, BellDot, Newspaper, Plus, ArrowRight } from 'lucide-react';
import { useResource } from '@/hooks/useAdmin';
import { useAuth } from '@/components/admin/AuthProvider';
import { Badge, Card, Empty, LEAD_COLORS, PageHeader, Spinner, Button } from '@/components/admin/ui';
import { formatDate } from '@/lib/format';

const ago = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return formatDate(d);
};

export default function Dashboard() {
  const { data, loading } = useResource('/admin/dashboard');
  const { admin, can } = useAuth();

  if (loading || !data) return <Spinner />;
  const s = data.stats;
  const cards = [
    { label: 'Total properties', value: s.totalProperties, icon: Building2, href: '/admin/properties' },
    { label: 'Active (published)', value: s.activeProperties, icon: CheckCircle2, href: '/admin/properties?published=true' },
    { label: 'Featured', value: s.featuredProperties, icon: Star, href: '/admin/properties?featured=true' },
    { label: 'Total enquiries', value: s.totalEnquiries, icon: Inbox, href: '/admin/enquiries', perm: 'enquiries' },
    { label: 'New enquiries', value: s.newEnquiries, icon: BellDot, href: '/admin/enquiries?status=new', perm: 'enquiries', highlight: s.newEnquiries > 0 },
    { label: 'Blog posts', value: s.totalBlogs, sub: `${s.publishedBlogs} published`, icon: Newspaper, href: '/admin/blogs' },
  ].filter((c) => !c.perm || can(c.perm));

  // 30-day sparkline
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() - (29 - i) * 86400000);
    const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    return { key, count: data.enquiryTrend.find((t) => t._id === key)?.count || 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.count));

  return (
    <>
      <PageHeader
        title={`Welcome, ${admin.name.split(' ')[0]}`}
        description="Here’s what’s happening on propzarrealtors.com"
        actions={
          <>
            {can('properties') && <Link href="/admin/properties/new"><Button><Plus size={15} /> Add property</Button></Link>}
            {can('blogs') && <Link href="/admin/blogs/new"><Button variant="outline"><Plus size={15} /> New post</Button></Link>}
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-sm border bg-white p-5 transition hover:border-ink-400 ${c.highlight ? 'border-wine-300 ring-1 ring-wine-100' : 'border-line'}`}>
            <div className="flex items-center justify-between text-ink-400">
              <span className="text-[12px] font-medium text-ink-500">{c.label}</span>
              <c.icon size={16} className={c.highlight ? 'text-wine-700' : ''} />
            </div>
            <p className="mt-3 font-display text-4xl font-bold text-ink-900">{c.value}</p>
            {c.sub && <p className="mt-1 text-[12px] text-ink-500">{c.sub}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {can('enquiries') && (
          <Card
            className="xl:col-span-2"
            title="Recent enquiries"
            actions={<Link href="/admin/enquiries" className="text-[12.5px] font-semibold text-wine-700">View all <ArrowRight size={12} className="inline" /></Link>}
            bodyClass=""
          >
            <div className="border-b border-line px-5 py-4">
              <p className="text-[12px] text-ink-500">Enquiries · last 30 days</p>
              <div className="mt-3 flex h-16 items-end gap-[3px]" aria-hidden="true">
                {days.map((d) => (
                  <div key={d.key} title={`${d.key}: ${d.count}`} className="flex-1 rounded-t-[1px] bg-wine-600/80" style={{ height: `${Math.max(4, (d.count / max) * 100)}%`, opacity: d.count ? 1 : 0.15 }} />
                ))}
              </div>
            </div>
            {data.recentEnquiries.length ? (
              <ul className="divide-y divide-line">
                {data.recentEnquiries.map((e) => (
                  <li key={e._id}>
                    <Link href={`/admin/enquiries?open=${e._id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-ivory">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-ink-900">{e.name} <span className="font-normal text-ink-500">· {e.phone}</span></p>
                        <p className="truncate text-[12.5px] text-ink-500">{e.propertyTitle || e.source}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge color={LEAD_COLORS[e.status]}>{e.status}</Badge>
                        <span className="w-16 text-right text-[12px] text-ink-400">{ago(e.createdAt)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No enquiries yet" text="Website enquiries will appear here as they arrive." />
            )}
          </Card>
        )}

        <div className="space-y-6">
          {can('enquiries') && (
            <Card title="Lead pipeline">
              <ul className="space-y-2.5">
                {['new', 'contacted', 'follow-up', 'interested', 'converted', 'closed'].map((st) => (
                  <li key={st} className="flex items-center justify-between text-[13.5px]">
                    <Link href={`/admin/enquiries?status=${st}`} className="capitalize text-ink-700 hover:text-wine-700">{st.replace('-', ' ')}</Link>
                    <Badge color={LEAD_COLORS[st]}>{data.statusCounts[st] || 0}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card title="Recent activity" bodyClass="">
            {data.recentActivity.length ? (
              <ul className="divide-y divide-line">
                {data.recentActivity.map((a) => (
                  <li key={a._id} className="px-5 py-3 text-[13px]">
                    <p className="text-ink-800">
                      <span className="font-semibold">{a.actorName || 'System'}</span> {a.action} <span className="text-ink-500">{a.entity.toLowerCase()}</span>
                      {a.label && <span className="text-ink-900"> “{a.label}”</span>}
                    </p>
                    <p className="text-[11.5px] text-ink-400">{ago(a.createdAt)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No activity yet" />
            )}
          </Card>
          {data.topProperties?.some((p) => p.views) && (
            <Card title="Most viewed properties">
              <ul className="space-y-2 text-[13px]">
                {data.topProperties.map((p) => (
                  <li key={p._id} className="flex justify-between gap-3">
                    <span className="truncate text-ink-800">{p.title}</span>
                    <span className="tabular-nums text-ink-500">{p.views}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
