import type { WorkInstructionDetail, WorkInstructionSummary } from '@/types/pms';

/**
 * Mock SOP / work-instruction content — fallback for offline dev when the
 * NestJS /work-instructions API is unreachable. Replaced transparently by real
 * data via api.listWorkInstructions / api.getWorkInstruction when the API is up.
 */

export const MOCK_WORK_INSTRUCTIONS: WorkInstructionDetail[] = [
  {
    id: 'wi-checkin',
    organizationId: 'mock-org',
    category: 'ผู้เช่า',
    title: 'ขั้นตอนรับผู้เช่าเข้าหอ (Check-in)',
    summary: 'ขั้นตอนมาตรฐานสำหรับการรับผู้เช่าใหม่เข้าพักและส่งมอบห้อง',
    status: 'PUBLISHED',
    version: 3,
    tags: ['check-in', 'สัญญา', 'ผู้เช่า'],
    metadata: {},
    createdAt: '2026-01-10T00:00:00.000Z',
    updatedAt: '2026-05-02T00:00:00.000Z',
    steps: [
      { id: 's1', stepNumber: 1, title: 'ตรวจสอบเอกสารผู้เช่า', body: 'ขอสำเนาบัตรประชาชน เบอร์ติดต่อ และผู้ติดต่อฉุกเฉิน บันทึกลงระบบ' },
      { id: 's2', stepNumber: 2, title: 'ทำสัญญาเช่าและเก็บเงินประกัน', body: 'ให้ผู้เช่าลงนามสัญญา เก็บค่าเช่าเดือนแรก + เงินประกัน 1 เดือน ออกใบเสร็จ' },
      { id: 's3', stepNumber: 3, title: 'ตรวจสภาพห้องร่วมกัน', body: 'ถ่ายรูปสภาพห้อง จดเลขมิเตอร์ไฟ/น้ำเริ่มต้น และให้ผู้เช่าเซ็นรับทราบ' },
      { id: 's4', stepNumber: 4, title: 'ส่งมอบกุญแจและอัปเดตสถานะห้อง', body: 'มอบกุญแจ/คีย์การ์ด แล้วเปลี่ยนสถานะห้องในระบบเป็น "มีผู้เช่า"' },
    ],
  },
  {
    id: 'wi-meter',
    organizationId: 'mock-org',
    category: 'การเงิน',
    title: 'การจดมิเตอร์และออกบิลประจำเดือน',
    summary: 'รอบการจดมิเตอร์ไฟ/น้ำ คำนวณค่าใช้จ่าย และออกบิลให้ผู้เช่า',
    status: 'PUBLISHED',
    version: 5,
    tags: ['บิล', 'มิเตอร์', 'การเงิน'],
    metadata: {},
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
    steps: [
      { id: 's1', stepNumber: 1, title: 'จดเลขมิเตอร์ทุกห้อง', body: 'จดเลขมิเตอร์ไฟและน้ำของทุกห้องในวันที่ 28 ของเดือน ถ่ายรูปไว้เป็นหลักฐาน' },
      { id: 's2', stepNumber: 2, title: 'กรอกค่ามิเตอร์ในหน้าออกบิล', body: 'เลือกโครงการและห้อง กรอกยูนิตไฟ/น้ำ ระบบจะคำนวณยอดตามเรทของแต่ละโครงการ' },
      { id: 's3', stepNumber: 3, title: 'ตรวจทานยอดและออกบิล', body: 'ตรวจค่าเช่า + ค่าไฟ + ค่าน้ำ ให้ถูกต้อง แล้วกด "ออกบิล"' },
      { id: 's4', stepNumber: 4, title: 'ส่ง QR PromptPay ให้ผู้เช่า', body: 'แชร์บิลพร้อม QR PromptPay ให้ผู้เช่าชำระ ภายในวันครบกำหนด' },
    ],
  },
  {
    id: 'wi-maintenance',
    organizationId: 'mock-org',
    category: 'ซ่อมบำรุง',
    title: 'การรับแจ้งซ่อมและติดตามงาน',
    summary: 'ขั้นตอนเมื่อผู้เช่าแจ้งปัญหา จนถึงปิดงานซ่อม',
    status: 'PUBLISHED',
    version: 2,
    tags: ['ซ่อมบำรุง', 'งานช่าง'],
    metadata: {},
    createdAt: '2026-03-15T00:00:00.000Z',
    updatedAt: '2026-04-20T00:00:00.000Z',
    steps: [
      { id: 's1', stepNumber: 1, title: 'บันทึกการแจ้งซ่อม', body: 'รับรายละเอียดปัญหา ห้อง และความเร่งด่วน เปลี่ยนสถานะห้องเป็น "ซ่อมบำรุง" หากจำเป็น' },
      { id: 's2', stepNumber: 2, title: 'มอบหมายช่างและนัดเวลา', body: 'จ่ายงานให้ช่างที่เหมาะสม นัดวันเวลากับผู้เช่า' },
      { id: 's3', stepNumber: 3, title: 'ดำเนินการซ่อมและบันทึกผล', body: 'ช่างเข้าซ่อม ถ่ายรูปก่อน/หลัง บันทึกค่าใช้จ่ายและอะไหล่' },
      { id: 's4', stepNumber: 4, title: 'ปิดงานและคืนสถานะห้อง', body: 'ยืนยันกับผู้เช่าว่าแก้ไขเรียบร้อย ปิดงาน และคืนสถานะห้องเดิม' },
    ],
  },
  {
    id: 'wi-emergency',
    organizationId: 'mock-org',
    category: 'ความปลอดภัย',
    title: 'แนวปฏิบัติกรณีฉุกเฉิน (ไฟไหม้/น้ำท่วม)',
    summary: 'ขั้นตอนความปลอดภัยเบื้องต้นเมื่อเกิดเหตุฉุกเฉินภายในหอพัก',
    status: 'DRAFT',
    version: 1,
    tags: ['ฉุกเฉิน', 'ความปลอดภัย'],
    metadata: {},
    createdAt: '2026-06-10T00:00:00.000Z',
    updatedAt: '2026-06-10T00:00:00.000Z',
    steps: [
      { id: 's1', stepNumber: 1, title: 'แจ้งเตือนและอพยพ', body: 'กดสัญญาณเตือน แจ้งผู้เช่าทุกห้อง และนำผู้เช่าออกตามทางหนีไฟ' },
      { id: 's2', stepNumber: 2, title: 'ติดต่อหน่วยงานที่เกี่ยวข้อง', body: 'โทรแจ้ง 199 (ดับเพลิง) หรือหน่วยงานที่เกี่ยวข้อง พร้อมแจ้งตำแหน่งหอพัก' },
      { id: 's3', stepNumber: 3, title: 'ตัดระบบไฟ/น้ำหากปลอดภัย', body: 'หากเข้าถึงได้อย่างปลอดภัย ให้ตัดเบรกเกอร์ไฟหลักและวาล์วน้ำ' },
    ],
  },
];

export function mockWorkInstructionSummaries(): WorkInstructionSummary[] {
  return MOCK_WORK_INSTRUCTIONS.map((wi) => ({
    id: wi.id,
    category: wi.category,
    title: wi.title,
    summary: wi.summary,
    status: wi.status,
    version: wi.version,
    tags: wi.tags,
    stepCount: wi.steps.length,
    updatedAt: wi.updatedAt,
  }));
}
