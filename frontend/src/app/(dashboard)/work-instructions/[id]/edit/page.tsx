import { notFound } from 'next/navigation';
import { api, safe } from '@/lib/api';
import { MOCK_WORK_INSTRUCTIONS } from '@/lib/mockWorkInstructions';
import { WorkInstructionEditor } from '@/components/WorkInstructionEditor';

export const dynamic = 'force-dynamic';

export default async function EditWorkInstructionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mock = MOCK_WORK_INSTRUCTIONS.find((w) => w.id === id) ?? null;
  const wi = await safe(api.getWorkInstruction(id), mock);
  if (!wi) notFound();

  return (
    <WorkInstructionEditor
      mode="edit"
      id={wi.id}
      initial={{
        category: wi.category,
        title: wi.title,
        summary: wi.summary ?? '',
        status: wi.status,
        tags: wi.tags,
        steps: wi.steps.map((s) => ({ title: s.title, body: s.body ?? '' })),
      }}
    />
  );
}
