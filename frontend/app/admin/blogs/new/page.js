'use client';

import { RequirePerm } from '@/components/admin/AdminShell';
import BlogEditor from '@/components/admin/BlogEditor';

export default function NewBlog() {
  return (
    <RequirePerm perm="blogs">
      <BlogEditor />
    </RequirePerm>
  );
}
