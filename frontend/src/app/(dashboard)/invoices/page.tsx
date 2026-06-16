import { Suspense } from 'react';
import { InvoiceBoard } from '@/components/InvoiceBoard';

export default function InvoicesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-gray-400">กำลังโหลด…</div>}>
      <InvoiceBoard />
    </Suspense>
  );
}
