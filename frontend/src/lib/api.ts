import type {
  GenerateInvoiceInput,
  InvoiceDetail,
  InvoiceSummary,
  LeaseSummary,
  PropertyGridMatrix,
  PropertySummary,
  WorkInstructionDetail,
  WorkInstructionSummary,
} from '@/types/pms';

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:3000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

const get = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' });

function qs(params: Record<string, string | undefined>): string {
  const entries = Object.entries(params).filter(([, v]) => v != null && v !== '');
  if (entries.length === 0) return '';
  return `?${new URLSearchParams(entries as [string, string][]).toString()}`;
}

export interface WorkInstructionStepInput {
  title: string;
  body?: string | null;
}

export interface WorkInstructionInput {
  category: string;
  title: string;
  summary?: string | null;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  tags?: string[];
  steps?: WorkInstructionStepInput[];
}

export const api = {
  listProperties: () => get<PropertySummary[]>('/properties'),
  getGridMatrix: (propertyId: string) =>
    get<PropertyGridMatrix>(`/properties/${propertyId}/grid`),
  listLeases: (propertyId: string) =>
    get<LeaseSummary[]>(`/properties/${propertyId}/leases`),

  listInvoices: (params: { propertyId?: string; status?: string } = {}) =>
    get<InvoiceSummary[]>(`/billing/invoices${qs(params)}`),
  getInvoice: (id: string) => get<InvoiceDetail>(`/billing/invoices/${id}`),
  generateInvoice: (leaseId: string, body: GenerateInvoiceInput) =>
    post<InvoiceDetail>(`/billing/leases/${leaseId}/generate-invoice`, body),
  issueInvoice: (id: string) =>
    post<{ invoiceId: string; status: string }>(`/billing/invoices/${id}/issue`),

  listWorkInstructions: (params: { category?: string; status?: string; q?: string } = {}) =>
    get<WorkInstructionSummary[]>(`/work-instructions${qs(params)}`),
  getWorkInstruction: (id: string) =>
    get<WorkInstructionDetail>(`/work-instructions/${id}`),
  createWorkInstruction: (body: WorkInstructionInput) =>
    post<WorkInstructionDetail>('/work-instructions', body),
  updateWorkInstruction: (id: string, body: WorkInstructionInput) =>
    patch<WorkInstructionDetail>(`/work-instructions/${id}`, body),
  publishWorkInstruction: (id: string) =>
    post<WorkInstructionDetail>(`/work-instructions/${id}/publish`),
  deleteWorkInstruction: (id: string) =>
    del<{ id: string; deleted: true }>(`/work-instructions/${id}`),
};

/**
 * Resolve an API call, returning `fallback` if the backend is unreachable or
 * errors. Lets pages render with mock data offline (handoff: "mock data first")
 * while transparently using real data once the NestJS API is up.
 */
export async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

/** True when the backend answers GET /properties; used for the offline banner. */
export async function checkApiOnline(): Promise<boolean> {
  try {
    await api.listProperties();
    return true;
  } catch {
    return false;
  }
}
