import { Suspense } from 'react';
import AdminCars from '@/components/admin/admin-cars';

export default function AdminCarsPage() {
  return (
    <Suspense fallback={null}>
      <AdminCars />
    </Suspense>
  );
}
