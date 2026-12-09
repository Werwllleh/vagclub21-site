import { Suspense } from 'react';
import AdminPartnersHub from '@/components/admin/admin-partners-hub';

export default function AdminPartnersPage() {
  return (
    <Suspense fallback={null}>
      <AdminPartnersHub />
    </Suspense>
  );
}
