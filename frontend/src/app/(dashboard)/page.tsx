import { Suspense } from 'react';
import { RoomGridBoard } from '@/components/RoomGridBoard';

export default function GridPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-gray-400">กำลังโหลด…</div>}>
      <RoomGridBoard />
    </Suspense>
  );
}
