export interface WorkInstructionStepDto {
  id: string;
  stepNumber: number;
  title: string;
  body: string | null;
}

export interface WorkInstructionSummaryDto {
  id: string;
  category: string;
  title: string;
  summary: string | null;
  status: string;
  version: number;
  tags: string[];
  stepCount: number;
  updatedAt: string;
}

export interface WorkInstructionDetailDto {
  id: string;
  organizationId: string;
  category: string;
  title: string;
  summary: string | null;
  status: string;
  version: number;
  tags: string[];
  metadata: Record<string, unknown>;
  steps: WorkInstructionStepDto[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkInstructionStepInput {
  title: string;
  body?: string | null;
}

export interface CreateWorkInstructionInput {
  organizationId?: string;
  category: string;
  title: string;
  summary?: string | null;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  tags?: string[];
  steps?: WorkInstructionStepInput[];
}

export interface UpdateWorkInstructionInput {
  category?: string;
  title?: string;
  summary?: string | null;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  tags?: string[];
  steps?: WorkInstructionStepInput[];
}

export interface ListWorkInstructionsFilter {
  category?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  q?: string;
}
