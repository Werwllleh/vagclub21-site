import { Suspense } from 'react';
import AdminBlog from '@/components/admin/admin-blog';

export default function AdminBlogPage() {
  return (
    <Suspense fallback={null}>
      <AdminBlog />
    </Suspense>
  );
}
