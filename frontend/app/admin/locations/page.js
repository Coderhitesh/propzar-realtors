'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import CrudManager from '@/components/admin/CrudManager';
import { Badge, Field, Input, Textarea, Toggle } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/MediaPicker';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { Repeater, StringList, SeoFields } from '@/components/admin/fields';

const EMPTY = {
  name: '', slug: '', city: 'Gurugram', state: 'Haryana', tagline: '', summary: '', description: '', image: null,
  highlights: [], faqs: [], showOnHome: true, sortOrder: 0, published: true, seo: {},
};

export default function LocationsAdmin() {
  return (
    <RequirePerm perm="taxonomy">
      <CrudManager
        title="Locations"
        description="Each published location gets its own SEO page at /locations/[slug]."
        endpoint="/admin/locations"
        itemLabel="location"
        modalSize="lg"
        emptyItem={EMPTY}
        columns={[
          { key: 'name', label: 'Name', render: (r) => <span className="font-semibold text-ink-900">{r.name}</span> },
          { key: 'slug', label: 'URL', render: (r) => <code className="text-[12px] text-ink-500">/locations/{r.slug}</code> },
          { key: 'city', label: 'City' },
          { key: 'published', label: 'Status', render: (r) => <Badge color={r.published ? 'green' : 'gray'}>{r.published ? 'Published' : 'Hidden'}</Badge> },
          { key: 'sortOrder', label: 'Order' },
        ]}
        renderForm={({ values, set, bind, errors }) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={errors.name}><Input {...bind('name')} /></Field>
            <Field label="URL slug" hint="Auto from name if empty" error={errors.slug}><Input {...bind('slug')} /></Field>
            <Field label="City"><Input {...bind('city')} /></Field>
            <Field label="State"><Input {...bind('state')} /></Field>
            <Field label="Tagline" className="sm:col-span-2"><Input {...bind('tagline')} /></Field>
            <Field label="Summary" hint="Intro paragraph & meta description fallback" className="sm:col-span-2"><Textarea rows={3} {...bind('summary')} /></Field>
            <Field label="Detailed content" className="sm:col-span-2">
              <RichTextEditor value={values.description} onChange={(h) => set('description', h)} minHeight={180} />
            </Field>
            <Field label="Highlights" hint="First 3 are shown under the page header" className="sm:col-span-2">
              <StringList value={values.highlights} onChange={(x) => set('highlights', x)} addLabel="Add highlight" />
            </Field>
            <Field label="FAQs" className="sm:col-span-2">
              <Repeater value={values.faqs} onChange={(x) => set('faqs', x)} addLabel="Add FAQ" fields={[{ key: 'question', label: 'Question', span: 'full' }, { key: 'answer', label: 'Answer', type: 'textarea', span: 'full' }]} />
            </Field>
            <Field label="Image" className="sm:col-span-2"><ImageField value={values.image} onChange={(x) => set('image', x)} folder="locations" /></Field>
            <Field label="Sort order"><Input type="number" {...bind('sortOrder')} /></Field>
            <div className="space-y-3 pt-6">
              <Toggle checked={values.published} onChange={(x) => set('published', x)} label="Published" />
              <Toggle checked={values.showOnHome} onChange={(x) => set('showOnHome', x)} label="Show on homepage" />
            </div>
            <div className="border-t border-line pt-4 sm:col-span-2">
              <p className="mb-3 text-[13px] font-semibold">SEO</p>
              <SeoFields value={values.seo} onChange={(x) => set('seo', x)} errors={errors} path={`/locations/${values.slug || '…'}`} fallbackTitle={`Properties in ${values.name}`} fallbackDescription={values.summary} />
            </div>
          </div>
        )}
      />
    </RequirePerm>
  );
}
