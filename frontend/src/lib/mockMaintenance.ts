/**
 * Mock maintenance tickets — task §6 (maintenance tab). Mirrors the mock-first
 * approach of mockData.ts; replace with a real GET /maintenance endpoint later.
 * Rooms flagged `maintenance` in mockData.ts have a matching open ticket here.
 */

export type TicketStatus = 'pending' | 'in_progress' | 'done';
export type TicketPriority = 'low' | 'medium' | 'high';

export interface MaintenanceTicket {
  id: string;
  prop: string;
  room: string;
  title: string;
  detail: string;
  status: TicketStatus;
  priority: TicketPriority;
  reportedBy: string;
  reportedAt: string;
}

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  pending: 'รอดำเนินการ',
  in_progress: 'กำลังซ่อม',
  done: 'เสร็จสิ้น',
};

export const TICKET_PRIORITY_LABEL: Record<TicketPriority, string> = {
  low: 'ต่ำ',
  medium: 'ปานกลาง',
  high: 'เร่งด่วน',
};

export const TICKET_STATUS_ORDER: TicketStatus[] = ['pending', 'in_progress', 'done'];

export const INITIAL_TICKETS: MaintenanceTicket[] = [
  {
    id: 'MT-001',
    prop: 'A',
    room: '13',
    title: 'แอร์ไม่เย็น',
    detail: 'ผู้เช่าแจ้งว่าแอร์เปิดแล้วลมไม่เย็น คาดว่าน้ำยาแอร์หมด',
    status: 'in_progress',
    priority: 'high',
    reportedBy: 'ชลิตา ดีเด่น',
    reportedAt: '14 มิ.ย. 2569',
  },
  {
    id: 'MT-002',
    prop: 'B',
    room: '7',
    title: 'ประตูปิดไม่สนิท',
    detail: 'บานพับประตูหลวม ปิดแล้วมีช่องลม',
    status: 'pending',
    priority: 'medium',
    reportedBy: 'ฝ่ายดูแลอาคาร',
    reportedAt: '15 มิ.ย. 2569',
  },
  {
    id: 'MT-003',
    prop: 'A',
    room: '5',
    title: 'ก๊อกน้ำในห้องน้ำรั่ว',
    detail: 'น้ำหยดตลอดเวลา ต้องเปลี่ยนชุดวาล์ว',
    status: 'pending',
    priority: 'low',
    reportedBy: 'มานะ ขยัน',
    reportedAt: '13 มิ.ย. 2569',
  },
  {
    id: 'MT-004',
    prop: 'A',
    room: '2',
    title: 'หลอดไฟทางเดินขาด',
    detail: 'เปลี่ยนหลอด LED หน้าห้องเรียบร้อยแล้ว',
    status: 'done',
    priority: 'low',
    reportedBy: 'ฝ่ายดูแลอาคาร',
    reportedAt: '10 มิ.ย. 2569',
  },
  {
    id: 'MT-005',
    prop: 'B',
    room: '3',
    title: 'เครื่องทำน้ำอุ่นไม่ทำงาน',
    detail: 'ตรวจสอบและเปลี่ยนฮีตเตอร์เรียบร้อย',
    status: 'done',
    priority: 'medium',
    reportedBy: 'ปิยะ รุ่งโรจน์',
    reportedAt: '8 มิ.ย. 2569',
  },
];
