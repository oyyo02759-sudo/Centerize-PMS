import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api, safe } from '@/lib/api';
import { MOCK_WORK_INSTRUCTIONS } from '@/lib/mockWorkInstructions';
import { WorkInstructionActions } from '@/components/WorkInstructionActions';

export const dynamic = 'force-dynamic';

const STATUS_LABEL = { PUBLISHED: 'เผยแพร่', DRAFT: 'ร่าง', ARCHIVED: 'เก็บถาวร' } as const;

export default async function WorkInstructionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mock = MOCK_WORK_INSTRUCTIONS.find((w) => w.id === id) ?? null;
  const wi = await safe(api.getWorkInstruction(id), mock);
  if (!wi) notFound();

  return (
    <div className="flex flex-col gap-4">
      <Link href="/work-instructions" className="flex items-center gap-1 text-[13px] text-brand-orange">
        <BackIcon /> กลับไปคู่มือทั้งหมด
      </Link>

      <div>
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-md bg-brand-bg px-2 py-0.5 text-[11px] font-medium text-brand-orange">
            {wi.category}
          </span>
          <span className="text-[11px] text-gray-400">
            {STATUS_LABEL[wi.status]} · เวอร์ชัน {wi.version}
          </span>
        </div>
        <h1 className="text-xl font-black text-brand-dark">{wi.title}</h1>
        {wi.summary && <p className="mt-1 text-[13px] text-gray-500">{wi.summary}</p>}
        {wi.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {wi.tags.map((t) => (
              <span key={t} className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-500">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      <WorkInstructionActions id={wi.id} status={wi.status} />

      <ol className="flex flex-col gap-3">
        {wi.steps.map((step) => (
          <li key={step.id} className="flex gap-3 rounded-2xl border border-gray-200 bg-white p-4">
            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-dark text-[13px] font-bold text-brand-bg">
              {step.stepNumber}
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-bold text-gray-900">{step.title}</span>
              {step.body && <p className="text-[13px] leading-relaxed text-gray-600">{step.body}</p>}
            </div>
          </li>
        ))}
        {wi.steps.length === 0 && (
          <li className="py-6 text-center text-[13px] text-gray-400">ยังไม่มีขั้นตอนในคู่มือนี้</li>
        )}
      </ol>
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}
