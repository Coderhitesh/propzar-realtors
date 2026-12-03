'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import CrudManager from '@/components/admin/CrudManager';
import { Badge, Field, Input, Select, Textarea, Toggle } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/MediaPicker';

const EMPTY = { name: '', slug: '', segment: 'residential', description: '', image: null, showOnHome: true, sortOrder: 0, published: true };

export default function CategoriesAdmin() {
  return (
    <RequirePerm perm="taxonomy">
      <CrudManager
        title="Property types"
        description="Apartments, plots, villas, shops… used for filtering and the homepage."
        endpoint="/admin/categories"
        itemLabel="property type"
        emptyItem={EMPTY}
        columns={[
          { key: 'name', label: 'Name', render: (r) => <span className="font-semibold text-ink-900">{r.name}</span> },
          { key: 'slug', label: 'Slug', render: (r) => <code className="text-[12px] text-ink-500">{r.slug}</code> },
          { key: 'segment', label: 'Category', render: (r) => <span className="capitalize">{r.segment}</span> },
          { key: 'published', label: 'Status', render: (r) => <Badge color={r.published ? 'green' : 'gray'}>{r.published ? 'Visible' : 'Hidden'}</Badge> },
          { key: 'sortOrder', label: 'Order' },
        ]}
        renderForm={({ values, set, bind, errors }) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={errors.name}><Input {...bind('name')} /></Field>
            <Field label="URL slug" hint="Auto from name if empty" error={errors.slug}><Input {...bind('slug')} /></Field>
            <Field label="Applies to">
              <Select value={values.segment} onChange={(e) => set('segment', e.target.value)} options={[{ value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial' }, { value: 'both', label: 'Both' }]} />
            </Field>
            <Field label="Sort order"><Input type="number" {...bind('sortOrder')} /></Field>
            <Field label="Description" className="sm:col-span-2"><Textarea rows={2} {...bind('description')} /></Field>
            <Field label="Image" className="sm:col-span-2"><ImageField value={values.image} onChange={(x) => set('image', x)} folder="categories" /></Field>
            <Toggle checked={values.published} onChange={(x) => set('published', x)} label="Visible on website" />
            <Toggle checked={values.showOnHome} onChange={(x) => set('showOnHome', x)} label="Show on homepage" />
          </div>
        )}
      />
    </RequirePerm>
  );
}
