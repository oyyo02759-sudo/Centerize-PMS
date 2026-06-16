import { Suspense } from 'react';
import { DashboardChrome } from '@/components/DashboardChrome';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-[600px] flex-col">
      <Suspense fallback={<div className="h-[97px] bg-brand-dark" />}>
        <DashboardChrome />
      </Suspense>
      <main className="flex-1 p-3.5">{children}</main>
    </div>
  );
}
