'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import api from '@/services/adminApi';
import { useForm, useSaver, useUnsavedWarning } from '@/hooks/useAdmin';
import { Button, Card, Field, Input, Select, Textarea, Toggle, Spinner, PageHeader, CharCount } from './ui';
import { ImageField } from './MediaPicker';
import RichTextEditor from './RichTextEditor';
import { TagInput, SeoFields } from './fields';

const EMPTY = {
  title: '', slug: '', excerpt: '', content: '', featuredImage: null, category: '', tags: [],
  authorName: 'Propzar Realtors', authorBio: '', status: 'draft', publishedAt: '', featured: false, seo: {},
};

const fromDoc = (d) => ({
  ...EMPTY,
  ...d,
  category: d.category?._id || d.category || '',
  publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString().slice(0, 16) : '',
  seo: d.seo || {},
});

export default function BlogEditor({ id }) {
  const isNew = !id;
  const router = useRouter();
  const form = useForm(EMPTY);
  const { values: v, set, bind, errors, setErrors } = form;
  const { saving, run } = useSaver();
  const [loading, setLoading] = useState(!isNew);
  const [cats, setCats] = useState([]);
  useUnsavedWarning(form.dirty);

  useEffect(() => {
    api.get('/admin/blog-categories?limit=100').then((j) => setCats(j.data));
    if (!isNew) api.get(`/admin/blogs/${id}`).then((j) => form.setValues(fromDoc(j.data))).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async (status) => {
    const body = structuredClone({ ...v, status: status || v.status });
    ['_id', 'createdAt', 'updatedAt', 'createdBy', 'views', 'readingTime'].forEach((k) => delete body[k]);
    body.publishedAt = body.publishedAt ? new Date(body.publishedAt).toISOString() : null;
    const res = await run(() => (isNew ? api.post('/admin/blogs', body) : api.put(`/admin/blogs/${id}`, body)), {
      setErrors,
      success: status === 'published' ? 'Post published' : 'Post saved',
    });
    if (res) {
      form.setValues(fromDoc(res.data));
      if (isNew) router.replace(`/admin/blogs/${res.data._id}`);
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader
        back={<Link href="/admin/blogs" className="mb-2 inline-flex items-center gap-1 text-[12.5px] text-ink-500 hover:text-ink-900"><ArrowLeft size={13} /> All posts</Link>}
        title={isNew ? 'New post' : 'Edit post'}
        actions={
          <>
            {!isNew && v.status === 'published' && <a href={`/blog/${v.slug}`} target="_blank" rel="noopener noreferrer"><Button variant="outline"><ExternalLink size={14} /> View</Button></a>}
            <Button variant="outline" onClick={() => save('draft')} loading={saving}>Save draft</Button>
            <Button onClick={() => save('published')} loading={saving}>{v.status === 'published' ? 'Update' : 'Publish'}</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card>
            <div className="space-y-5">
              <Field label="Title" required error={errors.title} counter={<CharCount value={v.title} max={180} />}>
                <Input className="!text-lg" {...bind('title')} placeholder="e.g. A buyer’s guide to property in Sohna" />
              </Field>
              <Field label="Excerpt" hint="Short summary for cards and search results" counter={<CharCount value={v.excerpt} max={400} />}>
                <Textarea rows={2} {...bind('excerpt')} maxLength={400} />
              </Field>
              <Field label="Content" error={errors.content}>
                <RichTextEditor value={v.content} onChange={(h) => set('content', h)} minHeight={420} placeholder="Write your article… Use H2/H3 headings to structure it for SEO." />
              </Field>
            </div>
          </Card>
          <Card title="SEO">
            <Field label="URL slug" hint="Auto-generated from title if empty" error={errors.slug} className="mb-5">
              <div className="flex items-center rounded-sm border border-line bg-pearl pl-3 text-[13px] text-ink-500">/blog/<Input className="!rounded-none !border-0 !border-l" {...bind('slug')} placeholder="auto" /></div>
            </Field>
            <SeoFields value={v.seo} onChange={(x) => set('seo', x)} errors={errors} path={`/blog/${v.slug || '…'}`} fallbackTitle={v.title} fallbackDescription={v.excerpt} />
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publishing">
            <div className="space-y-4">
              <p className="text-[13px] text-ink-600">Status: <strong className="capitalize text-ink-900">{v.status}</strong></p>
              <Field label="Publish date" hint="Future dates schedule the post">
                <Input type="datetime-local" {...bind('publishedAt')} />
              </Field>
              <Toggle checked={v.featured} onChange={(x) => set('featured', x)} label="Featured post" hint="Pinned to the top of the blog" />
            </div>
          </Card>
          <Card title="Featured image">
            <ImageField value={v.featuredImage} onChange={(x) => set('featuredImage', x)} folder="blog" />
          </Card>
          <Card title="Organise">
            <div className="space-y-4">
              <Field label="Category">
                <Select placeholder="Uncategorised" value={v.category} onChange={(e) => set('category', e.target.value)} options={cats.map((c) => ({ value: c._id, label: c.name }))} />
              </Field>
              <Field label="Tags"><TagInput value={v.tags} onChange={(x) => set('tags', x)} /></Field>
            </div>
          </Card>
          <Card title="Author">
            <div className="space-y-4">
              <Field label="Author name"><Input {...bind('authorName')} /></Field>
              <Field label="Author bio"><Textarea rows={3} {...bind('authorBio')} /></Field>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
