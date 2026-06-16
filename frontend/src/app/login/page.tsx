'use client';

import { useState } from 'react';

/**
 * Login / landing page — visual source of truth: frontend/files/login_page.html
 * Auth is mocked (handoff: "mock data first"). Replace ACCOUNTS + handleLogin
 * with a real call to the NestJS backend and redirect to the dashboard later.
 */

interface DemoAccount {
  pass: string;
  role: string;
  label: string;
}

const ACCOUNTS: Record<string, DemoAccount> = {
  'owner@centerize.app': { pass: 'password123', role: 'Owner', label: 'เจ้าของ' },
  'admin@centerize.app': { pass: 'password123', role: 'Admin', label: 'ผู้ดูแลระบบ' },
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword('password123');
    setError(false);
    setSuccess(null);
  }

  function handleLogin() {
    setError(false);
    setSuccess(null);
    const account = ACCOUNTS[email.trim()];
    if (account && password === account.pass) {
      setSuccess(`เข้าสู่ระบบสำเร็จ · ${account.role} (${account.label})`);
    } else {
      setError(true);
    }
  }

  return (
    <div className="mx-auto min-h-screen max-w-[600px]">
      {/* Hero */}
      <section className="flex min-h-[60vh] flex-col items-center justify-center px-8 pb-12 pt-16 text-center">
        <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.12em] text-brand-orange/80">
          Centerize PMS
        </p>
        <h1 className="mb-3 text-[42px] font-black leading-[1.3] tracking-tight text-brand-dark">
          ผู้ช่วยเรื่อง<Highlight>หอพัก</Highlight>
          <br />
          เรื่องระบบให้<Highlight>เราดูแล</Highlight>
        </h1>
        <p className="mx-auto mb-10 max-w-[300px] text-base font-normal leading-loose text-[#7a4a35]">
          จัดการหอพักทุกอย่างในที่เดียว
          <br />
          ง่าย เร็ว ไม่พลาด
        </p>
        <div className="flex animate-bounce flex-col items-center gap-1.5 text-[11px] text-[#c0856a]">
          <span>เข้าสู่ระบบด้านล่าง</span>
          <ChevronDownIcon />
        </div>
      </section>

      {/* Divider */}
      <div className="flex items-center gap-3 px-8">
        <hr className="flex-1 border-t border-brand-orange/20" />
        <span className="whitespace-nowrap text-[11px] text-[#c0856a]">เข้าสู่ระบบ</span>
        <hr className="flex-1 border-t border-brand-orange/20" />
      </div>

      {/* Login card */}
      <div className="flex flex-col items-center px-4 pb-12 pt-8">
        <div className="w-full max-w-[380px] rounded-2xl border border-[#f0e0da] bg-white p-8">
          <h2 className="mb-1 text-xl font-bold text-gray-900">ยินดีต้อนรับ</h2>
          <p className="mb-6 text-[13px] text-gray-400">ลงชื่อเข้าใช้เพื่อจัดการหอพักของคุณ</p>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-300 bg-unpaid-bg px-3.5 py-2.5 text-[13px] text-unpaid-text">
              <AlertCircleIcon />
              อีเมลหรือรหัสผ่านไม่ถูกต้อง
            </div>
          )}
          {success && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-300 bg-paid-bg px-3.5 py-2.5 text-[13px] text-paid-text">
              <CheckCircleIcon />
              {success}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="email" className="mb-1.5 block text-[13px] text-gray-500">
              อีเมล
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@centerize.app"
              className="w-full rounded-[10px] border border-gray-300 bg-gray-50 px-3.5 py-2.5 font-sans text-[15px] text-gray-900 outline-none transition-colors focus:border-brand-orange focus:bg-white focus:ring-[3px] focus:ring-brand-orange/10"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="password" className="mb-1.5 block text-[13px] text-gray-500">
              รหัสผ่าน
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="••••••••"
              className="w-full rounded-[10px] border border-gray-300 bg-gray-50 px-3.5 py-2.5 font-sans text-[15px] text-gray-900 outline-none transition-colors focus:border-brand-orange focus:bg-white focus:ring-[3px] focus:ring-brand-orange/10"
            />
          </div>

          <button
            type="button"
            onClick={handleLogin}
            className="mt-2 w-full rounded-[10px] bg-brand-dark py-3 text-[15px] font-bold text-brand-bg transition-colors hover:bg-brand-orange active:scale-[0.98]"
          >
            เข้าสู่ระบบ
          </button>

          {/* Demo accounts */}
          <div className="my-5 flex items-center gap-2.5">
            <hr className="flex-1 border-t border-[#f0e0da]" />
            <span className="text-[11px] text-gray-400">บัญชีตัวอย่าง</span>
            <hr className="flex-1 border-t border-[#f0e0da]" />
          </div>
          <div className="flex gap-2">
            <DemoPill
              icon={<CrownIcon />}
              label="Owner"
              active
              onClick={() => fillDemo('owner@centerize.app')}
            />
            <DemoPill
              icon={<ShieldIcon />}
              label="Admin"
              onClick={() => fillDemo('admin@centerize.app')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block text-brand-orange">
      {children}
      <span className="absolute inset-x-0 bottom-0.5 -z-10 h-1.5 rounded-sm bg-brand-orange/[0.18]" />
    </span>
  );
}

function DemoPill({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-1 rounded-[10px] border px-2.5 py-2 text-xs transition-colors ${
        active
          ? 'border-brand-orange/30 bg-brand-orange/[0.08] text-brand-orange'
          : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-brand-orange hover:text-brand-orange'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/* --- Inline icons (replaces the Tabler webfont used in the mockup) --- */

function ChevronDownIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function AlertCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}

function CrownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    </svg>
  );
}
