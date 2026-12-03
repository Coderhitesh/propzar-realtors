'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import PropertyEditor from '@/components/admin/PropertyEditor';

export default function NewProperty() {
  return (
    <RequirePerm perm="properties">
      <PropertyEditor />
    </RequirePerm>
  );
}
