'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useProperties } from '@/hooks/useProperties';
import { useApiStatus } from '@/hooks/useApiStatus';
import { useAuth } from '@/components/AuthProvider';

/**
 * Shared dashboard chrome — dark brand top nav (logo-upload slot, property
 * dropdown, avatar) + tab bar. Visual source: frontend/files/room_grid_v2.html.
 * Rendered by app/(dashboard)/layout.tsx so grid/invoice/etc. share it.
 */

const TABS = [
  { href: '/', label: 'ห้องพัก', icon: <GridIcon />, enabled: true },
  { href: '/invoices', label: 'บิล', icon: <InvoiceIcon />, enabled: true },
  { href: '/work-instructions', label: 'คู่มือ', icon: <BookIcon />, enabled: true },
  { href: '/maintenance', label: 'ซ่อมบำรุง', icon: <ToolIcon />, enabled: false },
  { href: '/settings', label: 'ตั้งค่า', icon: <SettingsIcon />, enabled: false },
];

export function DashboardChrome() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { options } = useProperties();
  const apiStatus = useApiStatus();
  const { user } = useAuth();
  const property = searchParams.get('property') ?? options[0]?.id ?? '';
  const [logo, setLogo] = useState<string | null>(null);

  function handleProperty(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('property', value);
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setLogo(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <>
      <nav className="flex items-center justify-between gap-2.5 bg-brand-dark px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <label
            className="relative flex h-[42px] w-[42px] flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-white/25 bg-white/5 transition-colors hover:border-brand-peach/60"
            title="กดเพื่ออัปโหลดโลโก้โครงการ"
          >
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="โลโก้โครงการ" className="h-full w-full object-contain" />
            ) : (
              <span className="flex flex-col items-center gap-px text-white/30">
                <PhotoIcon />
                <span className="text-[8px] text-white/25">โลโก้</span>
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleLogo}
              aria-label="อัปโหลดโลโก้โครงการ"
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-brand-bg">Centerize PMS</span>
            <span className="text-[10px] text-brand-peach/80">ระบบจัดการหอพัก</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={property}
            onChange={(e) => handleProperty(e.target.value)}
            className="cursor-pointer rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[13px] text-brand-bg outline-none"
          >
            {options.map((opt) => (
              <option key={opt.id} value={opt.id} className="bg-brand-dark text-brand-bg">
                {opt.label}
              </option>
            ))}
          </select>
          <div
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-orange text-[11px] font-bold text-white"
            title={user ? `${user.role} · ${user.email}` : undefined}
          >
            {user?.role.charAt(0) ?? 'O'}
          </div>
        </div>
      </nav>

      <div className="flex gap-1 overflow-x-auto border-b border-gray-200 bg-white px-3.5">
        {TABS.map((tab) => {
          const active = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href);
          const className = `flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-[13px] transition-colors ${
            active
              ? 'border-brand-orange font-bold text-brand-orange'
              : 'border-transparent text-gray-500'
          } ${tab.enabled ? 'hover:text-brand-orange' : 'cursor-not-allowed opacity-50'}`;
          const query = `?property=${property}`;

          return tab.enabled ? (
            <Link key={tab.href} href={`${tab.href}${query}`} className={className}>
              {tab.icon}
              {tab.label}
            </Link>
          ) : (
            <span key={tab.href} className={className} aria-disabled="true">
              {tab.icon}
              {tab.label}
            </span>
          );
        })}
      </div>

      {apiStatus === 'offline' && (
        <div className="flex items-center justify-center gap-1.5 bg-reserved-bg px-3.5 py-1.5 text-[11px] font-medium text-reserved-text">
          <OfflineIcon />
          โหมดออฟไลน์ · เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กำลังแสดงข้อมูลตัวอย่าง
        </div>
      )}
    </>
  );
}

function OfflineIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h.01" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M2 8.82a15 15 0 0 1 20 0" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

/* --- Inline icons (replaces the Tabler webfont used in the mockup) --- */

function PhotoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 8h.01" />
      <path d="M12.5 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6.5" />
      <path d="m3 16 5-5c.928-.893 2.072-.893 3 0l4 4" />
      <path d="m14 14 1-1c.617-.593 1.328-.793 2.009-.598" />
      <path d="M16 19h6" />
      <path d="M19 16v6" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="5" r="1.6" /><circle cx="12" cy="5" r="1.6" /><circle cx="19" cy="5" r="1.6" />
      <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
      <circle cx="5" cy="19" r="1.6" /><circle cx="12" cy="19" r="1.6" /><circle cx="19" cy="19" r="1.6" />
    </svg>
  );
}

function InvoiceIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
      <path d="M9 9h1M9 13h6M9 17h6" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

function ToolIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
