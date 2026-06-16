/**
 * Mock data for the dashboard pages — visual source of truth:
 * frontend/files/room_grid_v2.html (grid) + invoice_page.html (rates).
 *
 * Handoff plan is "mock data first"; replace these with calls to the real
 * NestJS endpoints (GET /properties/:id/grid, etc.) in a later pass.
 */

export type RoomStatus = 'vacant' | 'occupied' | 'reserved' | 'maintenance';

export interface MockRoom {
  n: string;
  s: RoomStatus;
  tenant?: string;
  rent?: string;
  due?: string;
  note?: string;
}

export interface MockProperty {
  key: string;
  name: string;
  cols: number;
  rooms: MockRoom[];
}

export const PROPERTIES: Record<string, MockProperty> = {
  A: {
    key: 'A',
    name: 'Property A',
    cols: 7,
    rooms: [
      { n: '1', s: 'vacant' },
      { n: '2', s: 'occupied', tenant: 'สมชาย ใจดี', rent: '4,500', due: '30 มิ.ย.' },
      { n: '3', s: 'occupied', tenant: 'วิภา รักดี', rent: '4,500', due: '30 มิ.ย.' },
      { n: '4', s: 'occupied', tenant: 'ธนา สุขใจ', rent: '5,000', due: '30 มิ.ย.' },
      { n: '5', s: 'occupied', tenant: 'มานะ ขยัน', rent: '4,500', due: '30 มิ.ย.' },
      { n: '6', s: 'occupied', tenant: 'สุดา มีสุข', rent: '4,500', due: '1 ก.ค.' },
      { n: '7', s: 'occupied', tenant: 'ประยุทธ์ ดีใจ', rent: '5,000', due: '1 ก.ค.' },
      { n: '8', s: 'vacant' },
      { n: '9', s: 'occupied', tenant: 'นิดา งามดี', rent: '4,500', due: '30 มิ.ย.' },
      { n: '10', s: 'vacant' },
      { n: '11', s: 'reserved', note: 'จองแล้ว 20 มิ.ย.' },
      { n: '12', s: 'occupied', tenant: 'ชลิตา ดีเด่น', rent: '4,500', due: '30 มิ.ย.' },
      { n: '13', s: 'maintenance', note: 'ซ่อมแอร์' },
      { n: '14', s: 'vacant' },
    ],
  },
  B: {
    key: 'B',
    name: 'Property B',
    cols: 4,
    rooms: [
      { n: '1', s: 'occupied', tenant: 'กานดา สดใส', rent: '3,500', due: '30 มิ.ย.' },
      { n: '2', s: 'vacant' },
      { n: '3', s: 'occupied', tenant: 'ปิยะ รุ่งโรจน์', rent: '3,500', due: '30 มิ.ย.' },
      { n: '4', s: 'reserved', note: 'จองแล้ว 25 มิ.ย.' },
      { n: '5', s: 'vacant' },
      { n: '6', s: 'occupied', tenant: 'วรรณา แจ่มใส', rent: '3,500', due: '1 ก.ค.' },
      { n: '7', s: 'maintenance', note: 'ซ่อมประตู' },
      { n: '8', s: 'occupied', tenant: 'ณัฐ มั่นคง', rent: '3,500', due: '1 ก.ค.' },
    ],
  },
};

export const PROPERTY_KEYS = Object.keys(PROPERTIES);

export const STATUS_LABEL: Record<RoomStatus, string> = {
  vacant: 'ว่าง',
  occupied: 'มีผู้เช่า',
  reserved: 'ติดจอง',
  maintenance: 'ซ่อมบำรุง',
};

/**
 * Per-property utility + rent rates — from invoice_page.html RATES.
 * Each property has its own water/electric rate (handoff §3.3).
 */
export const RATES: Record<string, { rent: number; elec: number; water: number }> = {
  A: { rent: 4500, elec: 7, water: 18 },
  B: { rent: 3500, elec: 7, water: 18 },
};

export type InvoiceStatus = 'paid' | 'unpaid';

export interface MockInvoice {
  id: string;
  room: string;
  tenant: string;
  prop: string;
  status: InvoiceStatus;
  rent: number;
  elec: number;
  elecU: number;
  water: number;
  waterU: number;
  due: string;
}

export const INITIAL_INVOICES: MockInvoice[] = [
  { id: 'INV-001', room: '2', tenant: 'สมชาย ใจดี', prop: 'A', status: 'unpaid', rent: 4500, elec: 840, elecU: 120, water: 144, waterU: 8, due: '30 มิ.ย. 2569' },
  { id: 'INV-002', room: '3', tenant: 'วิภา รักดี', prop: 'A', status: 'paid', rent: 4500, elec: 630, elecU: 90, water: 108, waterU: 6, due: '30 มิ.ย. 2569' },
  { id: 'INV-003', room: '4', tenant: 'ธนา สุขใจ', prop: 'A', status: 'unpaid', rent: 5000, elec: 980, elecU: 140, water: 162, waterU: 9, due: '30 มิ.ย. 2569' },
  { id: 'INV-004', room: '1', tenant: 'กานดา สดใส', prop: 'B', status: 'paid', rent: 3500, elec: 490, elecU: 70, water: 90, waterU: 5, due: '30 มิ.ย. 2569' },
  { id: 'INV-005', room: '6', tenant: 'วรรณา แจ่มใส', prop: 'B', status: 'unpaid', rent: 3500, elec: 700, elecU: 100, water: 126, waterU: 7, due: '1 ก.ค. 2569' },
];

export const invoiceTotal = (inv: Pick<MockInvoice, 'rent' | 'elec' | 'water'>): number =>
  inv.rent + inv.elec + inv.water;

export const formatBaht = (n: number): string => `฿${n.toLocaleString()}`;

/** Occupied rooms of a property, for the "create invoice" room dropdown. */
export function occupiedRooms(propKey: string): MockRoom[] {
  return (PROPERTIES[propKey]?.rooms ?? []).filter((r) => r.s === 'occupied');
}
