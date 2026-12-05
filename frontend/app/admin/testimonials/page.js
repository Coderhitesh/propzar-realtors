'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import CrudManager from '@/components/admin/CrudManager';
import { Field, Input, Textarea, Toggle } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/MediaPicker';

export default function TestimonialsAdmin() {
  return (
    <RequirePerm perm="testimonials">
      <CrudManager
        title="Testimonials"
        description="Publish only genuine feedback from real clients. Unpublished testimonials stay hidden."
        endpoint="/admin/testimonials"
        itemLabel="testimonial"
        emptyItem={{ name: '', designation: '', content: '', photo: null, propertyName: '', source: '', published: false, sortOrder: 0 }}
        columns={[
          { key: 'name', label: 'Client', render: (r) => (<div><p className="font-semibold text-ink-900">{r.name}</p><p className="text-[12px] text-ink-500">{r.designation}</p></div>) },
          { key: 'content', label: 'Feedback', className: 'max-w-[420px]', render: (r) => <span className="line-clamp-2 text-[13px] text-ink-600">{r.content}</span> },
          { key: 'source', label: 'Source' },
          { key: 'published', label: 'Published', render: (r, { toggle }) => <Toggle checked={r.published} onChange={(v) => toggle(r, 'published', v)} /> },
        ]}
        renderForm={({ values, set, bind, errors }) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client name" required error={errors.name}><Input {...bind('name')} /></Field>
            <Field label="Designation / location" hint="e.g. Home buyer, Gurugram"><Input {...bind('designation')} /></Field>
            <Field label="Feedback" required error={errors.content} className="sm:col-span-2"><Textarea rows={5} {...bind('content')} /></Field>
            <Field label="Property / project"><Input {...bind('propertyName')} /></Field>
            <Field label="Source" hint="e.g. Google review, WhatsApp feedback"><Input {...bind('source')} /></Field>
            <Field label="Photo (with permission)" className="sm:col-span-2"><ImageField value={values.photo} onChange={(x) => set('photo', x)} folder="testimonials" aspect="aspect-square max-w-[160px]" label="Add photo" /></Field>
            <Field label="Sort order"><Input type="number" {...bind('sortOrder')} /></Field>
            <div className="pt-6"><Toggle checked={values.published} onChange={(x) => set('published', x)} label="Published" /></div>
          </div>
        )}
      />
    </RequirePerm>
  );
}
