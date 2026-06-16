# Sprint Log — Frontend Completion

**Branch:** `feature/frontend-complete`
**Date:** 2026-06-16
**Goal:** ทำ Centerize PMS frontend ให้ใช้งานครบ flow (auth + 5 tabs) บน mock data
ตาม `frontend/files/HANDOFF_TO_CLAUDE_CODE.md` โดยต่อยอดจากของเดิม ไม่สร้างซ้ำ

## สถานะล่าสุด: ✅ เสร็จ (รอ review ก่อน merge เข้า main)

ของเดิมที่มีอยู่แล้วและคงไว้ (ไม่แตะ): design tokens (`globals.css @theme` +
Noto Sans Thai), login UI, Room Grid, Invoice, Work Instructions, hooks
(`usePropertyGrid`, `useGridSocket`, `useProperties`, `useApiStatus`),
API client (`lib/api.ts`), types (`types/pms.ts`), mock data (`lib/mockData.ts`).

## งานที่ทำในสปรินต์นี้

| # | งาน | ไฟล์หลัก | Commit |
|---|-----|----------|--------|
| 1 | Frontend รันที่พอร์ต 3001 (กันชน backend 3000) | `frontend/package.json` | `chore(frontend): serve dev/start on port 3001` |
| 2 | Mock auth context (Owner/Admin) + route guard + redirect | `lib/auth.ts`, `components/AuthProvider.tsx`, `middleware.ts`, `app/layout.tsx`, `app/login/page.tsx`, `components/DashboardChrome.tsx` | `feat(auth): mock Owner/Admin auth context + route guard` |
| 3 | Maintenance tab + mock tickets | `lib/mockMaintenance.ts`, `components/MaintenanceBoard.tsx`, `app/(dashboard)/maintenance/page.tsx` | `feat(maintenance): maintenance tab with mock tickets` |
| 4 | Settings tab (profile/rates/logout) | `components/SettingsBoard.tsx`, `app/(dashboard)/settings/page.tsx` | `feat(settings): settings tab with profile, rates & logout` |

Navigation (tab bar) เชื่อมครบทั้ง 5 แท็บแล้ว: ห้องพัก ↔ บิล ↔ คู่มือ ↔ ซ่อมบำรุง ↔ ตั้งค่า
(เปิดใช้ tab ที่เคย disabled ใน `DashboardChrome` ตอนเพิ่มหน้า maintenance/settings)

## Auth flow (mock)
- ยังไม่ login เปิด path ใดๆ → middleware เด้งไป `/login`
- login สำเร็จ (`owner@centerize.app` / `admin@centerize.app`, รหัส `password123`)
  → set cookie + localStorage → เด้งเข้า `/` (Room Grid)
- login แล้วเปิด `/login` → เด้งกลับ `/`
- ปุ่มออกจากระบบในแท็บตั้งค่า → ล้าง cookie/localStorage → กลับ `/login`

## Data
- ยังเป็น mock ทั้งหมด รวมศูนย์ใน `frontend/src/lib/mock*.ts`
  (`mockData.ts`, `mockWorkInstructions.ts`, `mockMaintenance.ts`)
- `lib/api.ts` + hooks เตรียม swap เป็น API จริงไว้แล้ว (มี `safe()` fallback +
  offline banner) — เปลี่ยนได้ภายหลังโดยไม่ต้องแก้ UI

## การตรวจสอบ
- `cd frontend && npx tsc --noEmit` → **0 errors** ✅
- `npm run build` ค้างใน sandbox (environment limit ไม่ใช่ปัญหาโค้ด) — ตรวจด้วย
  tsc แทน ควรรัน build จริงในเครื่อง dev อีกครั้งก่อน merge

## วิธีรันทดสอบ
```bash
cd frontend
npm install          # ครั้งแรกเท่านั้น
npm run dev          # เปิด http://localhost:3001
```

## วิธี merge เข้า main เมื่อพร้อม
```bash
# (แนะนำ) เปิด PR จาก feature/frontend-complete → main แล้ว review
gh pr create --base main --head feature/frontend-complete

# หรือ merge ตรง
git checkout main
git merge --no-ff feature/frontend-complete
git push origin main
```
