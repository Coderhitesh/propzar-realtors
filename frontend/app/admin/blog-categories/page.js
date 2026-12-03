'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import CrudManager from '@/components/admin/CrudManager';
import { Field, Input, Textarea } from '@/components/admin/ui';
import { SeoFields } from '@/components/admin/fields';

export default function BlogCategoriesAdmin() {
  return (
    <RequirePerm perm="blogs">
      <CrudManager
        title="Blog categories"
        endpoint="/admin/blog-categories"
        itemLabel="category"
        emptyItem={{ name: '', slug: '', description: '', sortOrder: 0, seo: {} }}
        columns={[
          { key: 'name', label: 'Name', render: (r) => <span className="font-semibold text-ink-900">{r.name}</span> },
          { key: 'slug', label: 'URL', render: (r) => <code className="text-[12px] text-ink-500">/blog/category/{r.slug}</code> },
          { key: 'sortOrder', label: 'Order' },
        ]}
        renderForm={({ values, set, bind, errors }) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={errors.name}><Input {...bind('name')} /></Field>
            <Field label="URL slug" error={errors.slug}><Input {...bind('slug')} /></Field>
            <Field label="Description" className="sm:col-span-2"><Textarea rows={2} {...bind('description')} /></Field>
            <Field label="Sort order"><Input type="number" {...bind('sortOrder')} /></Field>
            <div className="border-t border-line pt-4 sm:col-span-2">
              <SeoFields value={values.seo} onChange={(x) => set('seo', x)} errors={errors} path={`/blog/category/${values.slug || '…'}`} fallbackTitle={values.name} fallbackDescription={values.description} />
            </div>
          </div>
        )}
      />
    </RequirePerm>
  );
}
