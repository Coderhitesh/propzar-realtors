'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import LandingEditor from '@/components/admin/LandingEditor';

export default function NewLanding() {
  return (
    <RequirePerm perm="landing">
      <LandingEditor />
    </RequirePerm>
  );
}
