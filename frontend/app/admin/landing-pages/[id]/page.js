'use client';

import { use } from 'react';
import { RequirePerm } from '@/components/admin/AdminShell';
import LandingEditor from '@/components/admin/LandingEditor';

export default function EditLanding({ params }) {
  const { id } = use(params);
  return (
    <RequirePerm perm="landing">
      <LandingEditor id={id} />
    </RequirePerm>
  );
}
