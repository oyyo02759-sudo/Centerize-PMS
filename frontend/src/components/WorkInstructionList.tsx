'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { WorkInstructionSummary } from '@/types/pms';

/**
 * SOP / Work Instruction list with category filter + text search.
 * Source data comes from the server page (real API with mock fallback).
 */
export function WorkInstructionList({ items }: { items: WorkInstructionSummary[] }) {
  const [category, setCategory] = useState<string>('ทั้งหมด');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['ทั้งหมด', ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (category !== 'ทั้งหมด' && i.category !== category) return false;
      if (!q) return true;
      return (
        i.title.toLowerCase().includes(q) ||
        (i.summary ?? '').toLowerCase().includes(q) ||
        i.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, category, query]);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-black text-brand-dark">คู่มือการทำงาน</h1>
          <p className="text-[13px] text-gray-400">ขั้นตอนการทำงานมาตรฐาน (SOP) สำหรับทีมงาน</p>
        </div>
        <Link
          href="/work-instructions/new"
          className="flex-shrink-0 rounded-[10px] bg-brand-dark px-3 py-2 text-[13px] font-bold text-brand-bg hover:bg-brand-orange"
        >
          + สร้างคู่มือ
        </Link>
      </div>

      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <SearchIcon />
        </span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาคู่มือ…"
          className="w-full rounded-[10px] border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-[13px] text-gray-900 outline-none focus:border-brand-orange"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
              category === c
                ? 'border-brand-dark bg-brand-dark text-brand-bg'
                : 'border-gray-300 bg-white text-gray-500 hover:border-brand-orange hover:text-brand-orange'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-gray-400">ไม่พบคู่มือที่ค้นหา</div>
        ) : (
          filtered.map((wi) => (
            <Link
              key={wi.id}
              href={`/work-instructions/${wi.id}`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-3.5 transition-colors hover:border-brand-orange"
            >
              <div className="mb-1 flex items-start justify-between gap-2">
                <span className="text-[15px] font-bold text-brand-dark">{wi.title}</span>
                <StatusBadge status={wi.status} />
              </div>
              {wi.summary && <p className="mb-2 text-[13px] text-gray-500">{wi.summary}</p>}
              <div className="flex items-center gap-2 text-[11px] text-gray-400">
                <span className="rounded-md bg-brand-bg px-1.5 py-0.5 font-medium text-brand-orange">
                  {wi.category}
                </span>
                <span>{wi.stepCount} ขั้นตอน</span>
                <span>·</span>
                <span>เวอร์ชัน {wi.version}</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: WorkInstructionSummary['status'] }) {
  const map = {
    PUBLISHED: { label: 'เผยแพร่', cls: 'bg-paid-bg text-paid-text border-paid-text/40' },
    DRAFT: { label: 'ร่าง', cls: 'bg-reserved-bg text-reserved-text border-reserved-dot/40' },
    ARCHIVED: { label: 'เก็บถาวร', cls: 'bg-gray-100 text-gray-500 border-gray-300' },
  } as const;
  const s = map[status];
  return (
    <span className={`flex-shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${s.cls}`}>
      {s.label}
    </span>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
  );
}
