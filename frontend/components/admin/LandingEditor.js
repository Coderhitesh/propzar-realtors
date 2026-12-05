'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import api from '@/services/adminApi';
import { useForm, useSaver, useUnsavedWarning } from '@/hooks/useAdmin';
import { Button, Card, Field, Input, Select, Textarea, Toggle, Spinner, PageHeader } from './ui';
import { ImageField } from './MediaPicker';
import RichTextEditor from './RichTextEditor';
import { Repeater, SeoFields } from './fields';

const EMPTY = {
  slug: '', eyebrow: '', heading: '', intro: '', content: '', highlights: [], faqs: [], heroImage: null,
  filter: { segment: '', category: '', location: '' }, relatedLinks: [], published: true, sortOrder: 0, seo: {},
};

const fromDoc = (d) => ({
  ...EMPTY,
  ...d,
  filter: {
    segment: d.filter?.segment || '',
    category: d.filter?.category?._id || d.filter?.category || '',
    location: d.filter?.location?._id || d.filter?.location || '',
  },
  seo: d.seo || {},
});

export default function LandingEditor({ id }) {
  const isNew = !id;
  const router = useRouter();
  const form = useForm(EMPTY);
  const { values: v, set, bind, errors, setErrors } = form;
  const { saving, run } = useSaver();
  const [loading, setLoading] = useState(!isNew);
  const [opts, setOpts] = useState({ categories: [], locations: [] });
  useUnsavedWarning(form.dirty);

  useEffect(() => {
    Promise.all([api.get('/admin/categories?limit=200'), api.get('/admin/locations?limit=200')]).then(([c, l]) => setOpts({ categories: c.data, locations: l.data }));
    if (!isNew) api.get(`/admin/landing-pages/${id}`).then((j) => form.setValues(fromDoc(j.data))).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async () => {
    const body = structuredClone(v);
    ['_id', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
    const res = await run(() => (isNew ? api.post('/admin/landing-pages', body) : api.put(`/admin/landing-pages/${id}`, body)), { setErrors });
    if (res) {
      form.setValues(fromDoc(res.data));
      if (isNew) router.replace(`/admin/landing-pages/${res.data._id}`);
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader
        back={<Link href="/admin/landing-pages" className="mb-2 inline-flex items-center gap-1 text-[12.5px] text-ink-500 hover:text-ink-900"><ArrowLeft size={13} /> Landing pages</Link>}
        title={isNew ? 'New landing page' : v.heading || 'Edit landing page'}
        actions={
          <>
            {!isNew && <a href={`/${v.slug}`} target="_blank" rel="noopener noreferrer"><Button variant="outline"><ExternalLink size={14} /> View</Button></a>}
            <Button onClick={save} loading={saving}>Save</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card title="Page content">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="URL" required error={errors.slug} hint="e.g. plots-in-gurgaon">
                <div className="flex items-center rounded-sm border border-line bg-pearl pl-3 text-[13px] text-ink-500">/<Input className="!rounded-none !border-0 !border-l" {...bind('slug')} /></div>
              </Field>
              <Field label="Eyebrow" hint="Small label above the heading"><Input {...bind('eyebrow')} /></Field>
              <Field label="H1 heading" required error={errors.heading} className="sm:col-span-2"><Input {...bind('heading')} /></Field>
              <Field label="Intro" className="sm:col-span-2"><Textarea rows={3} {...bind('intro')} /></Field>
              <Field label="Main content" hint="Write unique copy for this page – do not reuse text from other pages." className="sm:col-span-2">
                <RichTextEditor value={v.content} onChange={(h) => set('content', h)} minHeight={300} />
              </Field>
            </div>
          </Card>
          <Card title="Highlights" description="Up to 3 short points under the header">
            <Repeater value={v.highlights} onChange={(x) => set('highlights', x)} max={3} addLabel="Add highlight" fields={[{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text' }]} />
          </Card>
          <Card title="FAQs" description="Location-specific questions buyers ask (adds FAQPage schema)">
            <Repeater value={v.faqs} onChange={(x) => set('faqs', x)} addLabel="Add FAQ" fields={[{ key: 'question', label: 'Question', span: 'full' }, { key: 'answer', label: 'Answer', type: 'textarea', span: 'full' }]} />
          </Card>
          <Card title="Related links" description="Internal links to other pages (good for SEO)">
            <Repeater value={v.relatedLinks} onChange={(x) => set('relatedLinks', x)} addLabel="Add link" fields={[{ key: 'label', label: 'Label' }, { key: 'href', label: 'URL path', placeholder: '/plots-in-sohna' }]} />
          </Card>
          <Card title="SEO">
            <SeoFields value={v.seo} onChange={(x) => set('seo', x)} errors={errors} path={`/${v.slug}`} fallbackTitle={v.heading} fallbackDescription={v.intro} />
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Listings shown" description="Which properties appear on this page">
            <div className="space-y-4">
              <Field label="Category">
                <Select placeholder="All" value={v.filter.segment} onChange={(e) => set('filter.segment', e.target.value)} options={[{ value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial' }]} />
              </Field>
              <Field label="Property type">
                <Select placeholder="All types" value={v.filter.category} onChange={(e) => set('filter.category', e.target.value)} options={opts.categories.map((c) => ({ value: c._id, label: c.name }))} />
              </Field>
              <Field label="Location">
                <Select placeholder="All locations" value={v.filter.location} onChange={(e) => set('filter.location', e.target.value)} options={opts.locations.map((l) => ({ value: l._id, label: l.name }))} />
              </Field>
            </div>
          </Card>
          <Card title="Side image"><ImageField value={v.heroImage} onChange={(x) => set('heroImage', x)} folder="landing" aspect="aspect-[4/5]" /></Card>
          <Card title="Visibility">
            <div className="space-y-4">
              <Toggle checked={v.published} onChange={(x) => set('published', x)} label="Published" />
              <Field label="Order in footer links"><Input type="number" {...bind('sortOrder')} /></Field>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
