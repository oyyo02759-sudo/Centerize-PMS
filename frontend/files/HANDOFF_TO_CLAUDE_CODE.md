# Centerize PMS – Frontend Handoff สำหรับ Claude Code

> เอกสารส่งต่อจาก Choely → Claude Code
> ใช้สำหรับ implement Frontend 3 หน้าเข้า codebase จริง (Next.js 15)

---

## 1. บริบทโปรเจค (Context)

**Stack ที่มีอยู่แล้ว:**
- Backend: NestJS (port 3000)
- Frontend: Next.js 15 App Router + React 19 + Tailwind CSS v4 (port 3001)
- Database: PostgreSQL บน Docker (`centerize-pms-postgres`, port 5432)
- ORM: Prisma v6.19.3
- Realtime: Socket.io (`gridGateway`)
- Payment: Omise Webhook (idempotent 10-step pipeline)

**Properties:**
- Property A → grid 7 คอลัมน์ (14 ห้อง)
- Property B → grid 4 คอลัมน์ (8 ห้อง)

---

## 2. Design System

### สี (Color Tokens)
```css
--brand-dark:    #37160A;  /* Header, nav, ปุ่ม primary */
--brand-orange:  #D0643E;  /* Accent, hover, highlight */
--brand-peach:   #EB8E6E;  /* Subtext, secondary */
--brand-bg:      #FDF5F3;  /* Background โทนอุ่น */
--neutral-bg:    #F3F4F6;  /* Background หน้า app */
```

### สีสถานะห้อง (Room Status)
```css
ว่าง (vacant)       → เขียว  bg:#f0fdf4 text:#15803d dot:#16a34a
มีผู้เช่า (occupied) → น้ำเงิน bg:#eff6ff text:#1d4ed8 dot:#2563eb
ติดจอง (reserved)   → เหลือง bg:#fffbeb text:#b45309 dot:#d97706
ซ่อมบำรุง (maintenance) → ส้ม bg:#fff7ed text:#c2410c dot:#ea580c
```

### สีสถานะบิล (Invoice Status)
```css
ชำระแล้ว (paid)   → เขียว bg:#f0fdf4 text:#16a34a
ค้างชำระ (unpaid) → แดง   bg:#fef2f2 text:#dc2626
```

### Typography
- ภาษาไทย: **Noto Sans Thai** (weight 400/500/700/900) — ใช้ทั้งหมด
- ตัวเลข/อังกฤษ: system sans-serif
- Heading หนา (700-900) เตะตา อ่านง่าย สไตล์ patta.me

---

## 3. หน้าที่ต้อง Implement (3 หน้า)

### 3.1 Login / Landing Page
- Hero section ด้านบน: โปรย **"ผู้ช่วยเรื่องหอพัก เรื่องระบบให้เราดูแล"**
  - คำว่า "หอพัก" และ "เราดูแล" เป็นสีส้ม + ขีดเส้นใต้ highlight
  - Note เล็ก "Centerize PMS" อยู่เหนือ heading
  - Tagline: "จัดการหอพักทุกอย่างในที่เดียว ง่าย เร็ว ไม่พลาด"
  - Scroll hint ชี้ลงไปหา login card
- Login card: Email + Password (simple) + ปุ่มเข้าสู่ระบบ
- Demo account pills: **Owner** กับ **Admin** เท่านั้น (กดแล้ว auto-fill)
- Error message เมื่อ login ผิด
- ปุ่ม primary สี dark brown → hover เป็นส้ม

### 3.2 Room Grid (หน้าหลัก)
- Top navigation bar (ไม่ใช่ sidebar):
  - ซ้าย: **ช่องอัปโหลดโลโก้โครงการ** (logo slot, กดเพื่อ upload) + ชื่อ Centerize PMS
  - ขวา: **Property dropdown** (A/B) + avatar
- Tab bar: ห้องพัก / บิล / ซ่อมบำรุง / ตั้งค่า
- Stats bar: นับห้องแต่ละสถานะ
- Legend แสดงความหมายสี
- Room grid: minimal card (เลขห้อง + dot สถานะ)
  - Property A → `repeat(7, 1fr)`, Property B → `repeat(4, 1fr)`
- กดห้อง → **Modal** แสดงรายละเอียด + action ตามสถานะ
  - vacant → เพิ่มผู้เช่า
  - occupied → ออกบิล / รายละเอียด
  - reserved → ยืนยันการจอง
  - maintenance → อัปเดตสถานะ

### 3.3 Invoice Page
- **ทั้งสร้างบิลและดูรายการในหน้าเดียว**
- Create invoice card (collapsible):
  - เลือกโครงการ + ห้อง
  - กรอกมิเตอร์ไฟ + มิเตอร์น้ำ (ยูนิต)
  - **คำนวณอัตโนมัติ**: ค่าเช่า + (ยูนิตไฟ × เรท) + (ยูนิตน้ำ × เรท)
  - **สำคัญ: แต่ละโครงการมีเรทค่าน้ำ/ไฟแยกกัน** (RATES object)
- Filter: ทั้งหมด / ชำระแล้ว / ค้างชำระ
- Invoice card: ห้อง + ผู้เช่า + ยอดรวม + สถานะ
- กด card → Modal:
  - Breakdown ค่าเช่า/ค่าไฟ/ค่าน้ำ แยกชัดเจน
  - **QR PromptPay** สำหรับชำระเงิน
  - ปุ่มบันทึกชำระ (unpaid → paid)

---

## 4. Mapping กับ Backend ที่มีอยู่

| Frontend | Backend Endpoint |
|----------|------------------|
| Room Grid โหลดห้อง | `GET /properties/:id/grid` |
| ออกบิล | `POST /billing/leases/:leaseId/generate-invoice` |
| ชำระเงิน (auto) | `POST /webhooks/omise` |
| Realtime update | Socket.io `gridGateway.emitRoomStateChanged` |

**หมายเหตุ:** Status enum ใน backend อาจต่างจาก label ภาษาไทย ต้องทำ mapping layer (`status` → `statusLabel`)

---

## 5. คำสั่งเริ่มต้นสำหรับ Claude Code

```
อ่าน HANDOFF_TO_CLAUDE_CODE.md และไฟล์ HTML ทั้ง 3 ไฟล์ในโฟลเดอร์นี้
จากนั้น implement เข้า frontend/src ของ Next.js 15 codebase

ลำดับงาน:
1. ตั้งค่า design tokens (สี + Noto Sans Thai) ใน Tailwind config + globals.css
2. สร้าง Login page → app/login/page.tsx
3. สร้าง Room Grid → app/(dashboard)/page.tsx + components/RoomGrid + RoomModal
4. สร้าง Invoice page → app/(dashboard)/invoices/page.tsx + InvoiceModal + QR
5. เชื่อม API จริงผ่าน usePropertyGrid / useGridSocket hooks ที่มีอยู่
6. แทนที่ mock data ด้วย fetch จาก endpoint จริง

ยึด design ตาม HTML preview แต่ refactor เป็น component ที่ reusable
ใช้ TypeScript strict + Server Components ที่เหมาะสม
```

---

## 6. ไฟล์ HTML Preview (source of truth ด้าน UI)

- `login_page.html` *(จะ export จาก preview)*
- `room_grid_v2.html` — มี logo upload slot
- `invoice_page.html` — มี QR PromptPay + utility breakdown

> ใช้ไฟล์เหล่านี้เป็นต้นแบบ visual แต่ต้อง refactor เป็น React component ไม่ใช่ copy ตรงๆ

---

## 7. Token Budget

- เป้าหมายทั้งโปรเจค: ≤ 1M tokens
- ใช้ไปแล้ว (design phase): ~ส่วนหนึ่ง
- เหลือสำหรับ implementation phase: เพียงพอ
- แนะนำให้ Claude Code ทำทีละหน้า + commit แยก เพื่อ track ง่าย
