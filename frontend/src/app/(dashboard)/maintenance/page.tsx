import { Suspense } from 'react';
import { MaintenanceBoard } from '@/components/MaintenanceBoard';

export default function MaintenancePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-gray-400">กำลังโหลด…</div>}>
      <MaintenanceBoard />
    </Suspense>
  );
}
