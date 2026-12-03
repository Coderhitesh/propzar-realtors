'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import CrudManager from '@/components/admin/CrudManager';
import { Badge, Field, Input, Toggle } from '@/components/admin/ui';

export default function RedirectsAdmin() {
  return (
    <RequirePerm perm="redirects">
      <CrudManager
        title="Redirects"
        description="Send old URLs to new ones (301/308 permanent or 307 temporary). Changes apply within ~5 minutes."
        endpoint="/admin/redirects"
        itemLabel="redirect"
        emptyItem={{ from: '', to: '', permanent: true, active: true, note: '' }}
        columns={[
          { key: 'from', label: 'From', render: (r) => <code className="text-[12.5px]">{r.from}</code> },
          { key: 'to', label: 'To', render: (r) => <code className="text-[12.5px] text-wine-800">{r.to}</code> },
          { key: 'permanent', label: 'Type', render: (r) => <Badge color={r.permanent ? 'blue' : 'amber'}>{r.permanent ? 'Permanent' : 'Temporary'}</Badge> },
          { key: 'active', label: 'Active', render: (r) => <Badge color={r.active ? 'green' : 'gray'}>{r.active ? 'Active' : 'Off'}</Badge> },
          { key: 'note', label: 'Note' },
        ]}
        renderForm={({ values, set, bind, errors }) => (
          <div className="grid gap-4">
            <Field label="From path" required hint="e.g. /old-property-page" error={errors.from}><Input {...bind('from')} placeholder="/old-url" /></Field>
            <Field label="To" required hint="Path (/properties/new-slug) or full URL" error={errors.to}><Input {...bind('to')} placeholder="/new-url" /></Field>
            <Field label="Note"><Input {...bind('note')} /></Field>
            <Toggle checked={values.permanent} onChange={(x) => set('permanent', x)} label="Permanent redirect" hint="Use for content that has moved for good (passes SEO value)" />
            <Toggle checked={values.active} onChange={(x) => set('active', x)} label="Active" />
          </div>
        )}
      />
    </RequirePerm>
  );
}
