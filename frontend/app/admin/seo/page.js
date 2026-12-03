'use client';

import { useEffect, useState } from 'react';
import api from '@/services/adminApi';
import { useForm, useSaver } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Button, Card, Field, Input, Textarea, Toggle, Spinner, PageHeader, CharCount, Tabs } from '@/components/admin/ui';
import { SeoFields, StringList } from '@/components/admin/fields';

const PAGES = [
  { key: 'home', label: 'Homepage', path: '/' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'properties', label: 'Properties', path: '/properties' },
  { key: 'services', label: 'Services', path: '/services' },
  { key: 'contact', label: 'Contact', path: '/contact' },
  { key: 'blog', label: 'Blog', path: '/blog' },
  { key: 'locations', label: 'Locations', path: '/locations' },
  { key: 'privacy', label: 'Privacy', path: '/privacy-policy' },
  { key: 'terms', label: 'Terms', path: '/terms-and-conditions' },
];

export default function SeoAdmin() {
  return (
    <RequirePerm perm="seo">
      <Seo />
    </RequirePerm>
  );
}

function Seo() {
  const form = useForm(null);
  const { values: v, set, bind, errors, setErrors } = form;
  const { saving, run } = useSaver();
  const [page, setPage] = useState('home');

  useEffect(() => {
    api.get('/admin/settings/seo').then((j) => form.setValues(j.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    const body = structuredClone(v);
    ['_id', 'key', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
    const res = await run(() => api.put('/admin/settings/seo', body), { setErrors });
    if (res) form.setValues(res.data);
  };

  if (!v) return <Spinner />;
  const p = PAGES.find((x) => x.key === page);

  return (
    <>
      <PageHeader
        title="SEO settings"
        description="Global defaults, page-level metadata and crawler rules. Property, blog and landing-page SEO is edited on each item."
        actions={<Button onClick={save} loading={saving}>Save</Button>}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Global defaults">
          <div className="space-y-4">
            <Field label="Site URL" hint="Canonical domain, e.g. https://www.propzarrealtors.com" error={errors.siteUrl}><Input {...bind('siteUrl')} /></Field>
            <Field label="Default site title" counter={<CharCount value={v.siteTitle} max={70} />}><Input {...bind('siteTitle')} /></Field>
            <Field label="Title template" hint="%s is replaced by the page title" error={errors.titleTemplate}><Input {...bind('titleTemplate')} /></Field>
            <Field label="Default meta description" counter={<CharCount value={v.defaultDescription} max={170} />}><Textarea rows={3} {...bind('defaultDescription')} /></Field>
            <Field label="Default keywords"><Input {...bind('defaultKeywords')} /></Field>
            <Field label="Default social share image URL" hint="1200×630px recommended"><Input {...bind('defaultOgImage')} /></Field>
            <Field label="X / Twitter handle"><Input {...bind('twitterHandle')} placeholder="@propzar" /></Field>
          </div>
        </Card>
        <div className="space-y-6">
          <Card title="Robots & indexing">
            <div className="space-y-4">
              <Toggle checked={v.robots?.index !== false} onChange={(x) => set('robots.index', x)} label="Allow search engines to index the site" hint="Turn off only for a staging site" />
              <Toggle checked={v.robots?.follow !== false} onChange={(x) => set('robots.follow', x)} label="Allow following links" />
              <Field label="Disallowed paths (robots.txt)"><StringList value={v.robots?.disallow || []} onChange={(x) => set('robots.disallow', x)} placeholder="/path" addLabel="Add path" /></Field>
              <p className="text-[12px] text-ink-500">Sitemap: <a className="text-wine-700 underline" href="/sitemap.xml" target="_blank">/sitemap.xml</a> · Robots: <a className="text-wine-700 underline" href="/robots.txt" target="_blank">/robots.txt</a></p>
            </div>
          </Card>
        </div>
        <Card title="Page-specific metadata" className="xl:col-span-2">
          <Tabs tabs={PAGES.map(({ key, label }) => ({ key, label }))} active={page} onChange={setPage} />
          <SeoFields key={page} value={v.pages?.[page] || {}} onChange={(x) => set(`pages.${page}`, x)} path={p.path} fallbackTitle={v.siteTitle} fallbackDescription={v.defaultDescription} />
        </Card>
      </div>
    </>
  );
}
