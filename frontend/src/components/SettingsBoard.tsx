'use client';

import { useAuth } from '@/components/AuthProvider';
import { PROPERTIES, RATES, formatBaht } from '@/lib/mockData';

/**
 * Settings tab (task §6) — signed-in profile, per-property utility rates, and
 * sign-out. Rates/properties are mock (lib/mockData.ts); swap for real settings
 * endpoints later. Profile + logout come from the mock AuthProvider.
 */
export function SettingsBoard() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-4">
      {/* Profile */}
      <Section title="โปรไฟล์">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-orange text-base font-black text-white">
            {user?.role.charAt(0) ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">{user?.email ?? '—'}</p>
            <p className="text-[12px] text-brand-orange">
              {user ? `${user.role} · ${user.label}` : 'ยังไม่ได้เข้าสู่ระบบ'}
            </p>
          </div>
        </div>
      </Section>

      {/* Utility rates per property */}
      <Section title="อัตราค่าน้ำ / ค่าไฟ (แยกตามโครงการ)">
        <div className="space-y-2.5">
          {Object.values(PROPERTIES).map((p) => {
            const rate = RATES[p.key];
            return (
              <div key={p.key} className="rounded-[10px] border border-gray-200 bg-white p-3">
                <p className="mb-2 text-[13px] font-bold text-gray-900">{p.name}</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <RateCell label="ค่าเช่าเริ่มต้น" value={formatBaht(rate?.rent ?? 0)} />
                  <RateCell label="ค่าไฟ/ยูนิต" value={formatBaht(rate?.elec ?? 0)} />
                  <RateCell label="ค่าน้ำ/ยูนิต" value={formatBaht(rate?.water ?? 0)} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-gray-400">
          อัตราเหล่านี้ใช้คำนวณบิลอัตโนมัติในหน้าบิล (ข้อมูลตัวอย่าง)
        </p>
      </Section>

      {/* App info */}
      <Section title="เกี่ยวกับระบบ">
        <div className="space-y-2">
          <InfoRow k="แอป" v="Centerize PMS" />
          <InfoRow k="เวอร์ชัน" v="0.1.0" />
          <InfoRow k="โหมดข้อมูล" v="ข้อมูลตัวอย่าง (Mock)" />
        </div>
      </Section>

      <button
        type="button"
        onClick={logout}
        className="w-full rounded-[10px] border border-unpaid-text/30 bg-unpaid-bg py-3 text-[14px] font-bold text-unpaid-text transition-colors hover:bg-unpaid-text hover:text-white"
      >
        ออกจากระบบ
      </button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-[13px] font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

function RateCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-brand-bg px-1.5 py-2">
      <div className="text-sm font-black text-brand-dark">{value}</div>
      <div className="text-[10px] text-gray-400">{label}</div>
    </div>
  );
}

function InfoRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className="text-gray-500">{k}</span>
      <span className="font-medium text-gray-900">{v}</span>
    </div>
  );
}
