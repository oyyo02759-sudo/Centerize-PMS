import { api, safe } from '@/lib/api';
import { mockWorkInstructionSummaries } from '@/lib/mockWorkInstructions';
import { WorkInstructionList } from '@/components/WorkInstructionList';

export const dynamic = 'force-dynamic';

export default async function WorkInstructionsPage() {
  const items = await safe(api.listWorkInstructions(), mockWorkInstructionSummaries());
  return <WorkInstructionList items={items} />;
}
