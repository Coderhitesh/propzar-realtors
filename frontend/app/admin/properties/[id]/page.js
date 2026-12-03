'use client';

import { use } from 'react';
import { RequirePerm } from '@/components/admin/AdminShell';
import PropertyEditor from '@/components/admin/PropertyEditor';

export default function EditProperty({ params }) {
  const { id } = use(params);
  return (
    <RequirePerm perm="properties">
      <PropertyEditor id={id} />
    </RequirePerm>
  );
}
