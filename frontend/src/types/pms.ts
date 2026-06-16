export type RoomStatus =
  | 'VACANT'
  | 'RESERVED'
  | 'OCCUPIED'
  | 'MAINTENANCE'
  | 'OUT_OF_SERVICE';

export type GridBillingBadge = 'NONE' | 'OVERDUE' | 'DUE';

export interface GridRoomCell {
  id: string;
  roomNumber: string;
  gridPositionRow: number;
  gridPositionCol: number;
  status: RoomStatus;
  statusLabel: string;
  isActiveCell: boolean;
  label: string | null;
  activeLeaseId: string | null;
  tenantDisplayName: string | null;
  billingBadge: GridBillingBadge;
  metadata: Record<string, unknown>;
}

export interface PropertyGridMatrix {
  propertyId: string;
  code: string;
  name: string;
  gridRows: number;
  gridColumns: number;
  rooms: GridRoomCell[];
  generatedAt: string;
}

export interface PropertySummary {
  id: string;
  code: string;
  name: string;
  gridRows: number;
  gridColumns: number;
  locationNotes: string | null;
}

export interface RoomStateChangedEvent {
  propertyId: string;
  roomId: string;
  from: string;
  to: string;
}

// --- Billing ---------------------------------------------------------------

export type InvoiceStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'VOID'
  | 'WRITTEN_OFF';

export interface InvoiceSummary {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  propertyId: string;
  roomId: string | null;
  roomNumber: string | null;
  tenantId: string | null;
  tenantName: string | null;
  totalAmount: number;
  amountPaid: number;
  dueDate: string | null;
}

export interface InvoiceLine {
  id: string;
  lineNumber: number;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  metadata: Record<string, unknown>;
}

export interface InvoiceDetail {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  propertyId: string;
  roomId: string | null;
  tenantId: string | null;
  currency: string;
  subtotalAmount: number;
  taxAmount: number;
  totalAmount: number;
  amountPaid: number;
  dueDate: string | null;
  notes: string | null;
  lines: InvoiceLine[];
}

export interface LeaseSummary {
  id: string;
  roomId: string;
  roomNumber: string;
  tenantId: string;
  tenantName: string;
  status: string;
  monthlyRent: number;
  currency: string;
}

export interface MeterReadingInput {
  utilityType: 'electricity' | 'water';
  previousReading: number;
  currentReading: number;
  ratePerUnit: number;
}

export interface GenerateInvoiceInput {
  billingPeriod: string;
  dueDate: string;
  meterReadings: MeterReadingInput[];
}

// --- Work Instructions (SOP docs) ------------------------------------------

export type WorkInstructionStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface WorkInstructionStep {
  id: string;
  stepNumber: number;
  title: string;
  body: string | null;
}

export interface WorkInstructionSummary {
  id: string;
  category: string;
  title: string;
  summary: string | null;
  status: WorkInstructionStatus;
  version: number;
  tags: string[];
  stepCount: number;
  updatedAt: string;
}

export interface WorkInstructionDetail {
  id: string;
  organizationId: string;
  category: string;
  title: string;
  summary: string | null;
  status: WorkInstructionStatus;
  version: number;
  tags: string[];
  metadata: Record<string, unknown>;
  steps: WorkInstructionStep[];
  createdAt: string;
  updatedAt: string;
}
