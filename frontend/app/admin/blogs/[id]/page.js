'use client';

import { use } from 'react';
import { RequirePerm } from '@/components/admin/AdminShell';
import BlogEditor from '@/components/admin/BlogEditor';

export default function EditBlog({ params }) {
  const { id } = use(params);
  return (
    <RequirePerm perm="blogs">
      <BlogEditor id={id} />
    </RequirePerm>
  );
}
