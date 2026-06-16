'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import type { WorkInstructionStatus } from '@/types/pms';

/** Edit / publish / delete toolbar for a Work Instruction detail page. */
export function WorkInstructionActions({
  id,
  status,
}: {
  id: string;
  status: WorkInstructionStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>, after: () => void) {
    setError(null);
    setBusy(true);
    try {
      await action();
      after();
    } catch {
      setError('ดำเนินการไม่สำเร็จ — ต้องเชื่อมต่อเซิร์ฟเวอร์ (API)');
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-[12px] text-unpaid-text">{error}</p>}
      <div className="flex gap-2">
        <Link
          href={`/work-instructions/${id}/edit`}
          className="flex-1 rounded-[10px] border border-gray-200 bg-gray-100 py-2.5 text-center text-[13px] font-bold text-gray-900 hover:bg-gray-200"
        >
          แก้ไข
        </Link>
        {status !== 'PUBLISHED' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => api.publishWorkInstruction(id), () => router.refresh())}
            className="flex-1 rounded-[10px] border border-brand-dark bg-brand-dark py-2.5 text-[13px] font-bold text-brand-bg hover:border-brand-orange hover:bg-brand-orange disabled:opacity-50"
          >
            เผยแพร่
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (confirm('ลบคู่มือนี้?')) {
              run(() => api.deleteWorkInstruction(id), () => {
                router.push('/work-instructions');
                router.refresh();
              });
            }
          }}
          className="rounded-[10px] border border-unpaid-text/40 bg-unpaid-bg px-3 py-2.5 text-[13px] font-bold text-unpaid-text hover:bg-red-100 disabled:opacity-50"
        >
          ลบ
        </button>
      </div>
    </div>
  );
}
