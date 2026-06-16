'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, type WorkInstructionInput } from '@/lib/api';
import type { WorkInstructionStatus } from '@/types/pms';

/**
 * Create / edit a Work Instruction (SOP). POSTs/PATCHes to the WI API.
 * Mutations require the backend to be online; failures surface inline.
 */

interface StepDraft {
  title: string;
  body: string;
}

export interface EditorInitial {
  category: string;
  title: string;
  summary: string;
  status: WorkInstructionStatus;
  tags: string[];
  steps: StepDraft[];
}

const STATUSES: WorkInstructionStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];
const STATUS_LABEL: Record<WorkInstructionStatus, string> = {
  DRAFT: 'ร่าง',
  PUBLISHED: 'เผยแพร่',
  ARCHIVED: 'เก็บถาวร',
};

export function WorkInstructionEditor({
  mode,
  id,
  initial,
}: {
  mode: 'create' | 'edit';
  id?: string;
  initial?: EditorInitial;
}) {
  const router = useRouter();
  const [category, setCategory] = useState(initial?.category ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [status, setStatus] = useState<WorkInstructionStatus>(initial?.status ?? 'DRAFT');
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '));
  const [steps, setSteps] = useState<StepDraft[]>(
    initial?.steps?.length ? initial.steps : [{ title: '', body: '' }],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateStep(index: number, patch: Partial<StepDraft>) {
    setSteps((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }
  function addStep() {
    setSteps((prev) => [...prev, { title: '', body: '' }]);
  }
  function removeStep(index: number) {
    setSteps((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    setError(null);
    if (!category.trim() || !title.trim()) {
      setError('กรุณากรอกหมวดหมู่และชื่อคู่มือ');
      return;
    }
    const payload: WorkInstructionInput = {
      category: category.trim(),
      title: title.trim(),
      summary: summary.trim() || null,
      status,
      tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      steps: steps
        .filter((s) => s.title.trim())
        .map((s) => ({ title: s.title.trim(), body: s.body.trim() || null })),
    };

    setSaving(true);
    try {
      const result =
        mode === 'edit' && id
          ? await api.updateWorkInstruction(id, payload)
          : await api.createWorkInstruction(payload);
      router.push(`/work-instructions/${result.id}`);
      router.refresh();
    } catch {
      setError('บันทึกไม่สำเร็จ — ตรวจสอบว่าเซิร์ฟเวอร์ออนไลน์อยู่ (ต้องเชื่อมต่อ API)');
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-black text-brand-dark">
        {mode === 'edit' ? 'แก้ไขคู่มือ' : 'สร้างคู่มือใหม่'}
      </h1>

      {error && (
        <div className="rounded-xl border border-red-300 bg-unpaid-bg px-3.5 py-2.5 text-[13px] text-unpaid-text">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <Field label="หมวดหมู่">
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="เช่น การเงิน" className={inputClass} />
        </Field>
        <Field label="สถานะ">
          <select value={status} onChange={(e) => setStatus(e.target.value as WorkInstructionStatus)} className={inputClass}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="ชื่อคู่มือ">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ชื่อขั้นตอนการทำงาน" className={inputClass} />
      </Field>

      <Field label="สรุปย่อ">
        <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} className={inputClass} />
      </Field>

      <Field label="แท็ก (คั่นด้วยจุลภาค)">
        <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="บิล, มิเตอร์" className={inputClass} />
      </Field>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-gray-500">ขั้นตอน</span>
        {steps.map((step, i) => (
          <div key={i} className="flex gap-2 rounded-2xl border border-gray-200 bg-white p-3">
            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-dark text-[12px] font-bold text-brand-bg">
              {i + 1}
            </span>
            <div className="flex flex-1 flex-col gap-2">
              <input value={step.title} onChange={(e) => updateStep(i, { title: e.target.value })} placeholder="หัวข้อขั้นตอน" className={inputClass} />
              <textarea value={step.body} onChange={(e) => updateStep(i, { body: e.target.value })} rows={2} placeholder="รายละเอียด" className={inputClass} />
            </div>
            <button type="button" onClick={() => removeStep(i)} aria-label="ลบขั้นตอน" className="h-6 w-6 flex-shrink-0 rounded-md bg-gray-100 text-gray-400 hover:bg-gray-200">
              ×
            </button>
          </div>
        ))}
        <button type="button" onClick={addStep} className="rounded-[10px] border border-dashed border-gray-300 py-2 text-[13px] text-gray-500 hover:border-brand-orange hover:text-brand-orange">
          + เพิ่มขั้นตอน
        </button>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={() => router.back()} className="flex-1 rounded-[10px] border border-gray-200 bg-gray-100 py-3 text-[13px] font-bold text-gray-900 hover:bg-gray-200">
          ยกเลิก
        </button>
        <button type="button" onClick={handleSubmit} disabled={saving} className="flex-1 rounded-[10px] bg-brand-dark py-3 text-[13px] font-bold text-brand-bg transition-colors hover:bg-brand-orange disabled:opacity-50">
          {saving ? 'กำลังบันทึก…' : 'บันทึก'}
        </button>
      </div>
    </div>
  );
}

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-900 outline-none focus:border-brand-orange focus:bg-white';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      {children}
    </label>
  );
}
