'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { api } from '@/lib/api';
import {
  INITIAL_INVOICES,
  PROPERTY_KEYS,
  RATES,
  formatBaht,
  invoiceTotal,
  occupiedRooms,
  type MockInvoice,
} from '@/lib/mockData';
import { buildPromptPayPayload } from '@/lib/promptpay';
import type { LeaseSummary, InvoiceSummary } from '@/types/pms';

/**
 * Invoice page — create-invoice card, filter, list, and a detail modal with a
 * real PromptPay QR. Visual source: frontend/files/invoice_page.html.
 * The LIST uses GET /billing/invoices (mock fallback offline). When the
 * selected property is a real UUID with active leases, the create card uses the
 * real generate-invoice flow (lease + meter readings); otherwise it stays mock.
 */

type DisplayStatus = 'paid' | 'unpaid';
type Filter = 'all' | DisplayStatus;

interface MockBreakdown {
  rent: number;
  elec: number;
  elecU: number;
  water: number;
  waterU: number;
}

interface BoardInvoice {
  id: string;
  room: string;
  tenant: string;
  prop: string;
  status: DisplayStatus;
  total: number;
  due: string;
  source: 'mock' | 'api';
  breakdown?: MockBreakdown;
}

const FILTERS: { key: Filter; label: string; active: string }[] = [
  { key: 'all', label: 'ทั้งหมด', active: 'bg-brand-dark border-brand-dark text-brand-bg' },
  { key: 'paid', label: 'ชำระแล้ว', active: 'bg-paid-text border-paid-text text-white' },
  { key: 'unpaid', label: 'ค้างชำระ', active: 'bg-unpaid-text border-unpaid-text text-white' },
];

function fromMock(inv: MockInvoice): BoardInvoice {
  return {
    id: inv.id,
    room: inv.room,
    tenant: inv.tenant,
    prop: inv.prop,
    status: inv.status,
    total: invoiceTotal(inv),
    due: inv.due,
    source: 'mock',
    breakdown: {
      rent: inv.rent,
      elec: inv.elec,
      elecU: inv.elecU,
      water: inv.water,
      waterU: inv.waterU,
    },
  };
}

function fromApi(inv: InvoiceSummary): BoardInvoice {
  return {
    id: inv.id,
    room: inv.roomNumber ?? '—',
    tenant: inv.tenantName ?? '—',
    prop: inv.propertyId,
    status: inv.status === 'PAID' ? 'paid' : 'unpaid',
    total: inv.totalAmount,
    due: inv.dueDate ?? '—',
    source: 'api',
  };
}

export function InvoiceBoard() {
  const searchParams = useSearchParams();
  const propertyParam = searchParams.get('property') ?? PROPERTY_KEYS[0];

  const [invoices, setInvoices] = useState<BoardInvoice[]>(() =>
    INITIAL_INVOICES.map(fromMock),
  );
  const [filter, setFilter] = useState<Filter>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<BoardInvoice | null>(null);
  const [leases, setLeases] = useState<LeaseSummary[]>([]);

  const isRealProperty = !RATES[propertyParam];

  // Create-form state (mock flow)
  const formProp = RATES[propertyParam] ? propertyParam : PROPERTY_KEYS[0];
  const [prop, setProp] = useState(formProp);
  const rooms = occupiedRooms(prop);
  const [room, setRoom] = useState(rooms[0]?.n ?? '');
  const [elecU, setElecU] = useState(120);
  const [waterU, setWaterU] = useState(8);

  const rate = RATES[prop] ?? RATES[PROPERTY_KEYS[0]];
  const elec = elecU * rate.elec;
  const water = waterU * rate.water;
  const total = rate.rent + elec + water;

  // Try real invoices for the selected property; fall back to mock when offline.
  const refreshInvoices = useCallback(() => {
    let cancelled = false;
    api
      .listInvoices(isRealProperty ? { propertyId: propertyParam } : {})
      .then((list) => {
        if (!cancelled && list.length > 0) setInvoices(list.map(fromApi));
      })
      .catch(() => {
        /* keep mock */
      });
    return () => {
      cancelled = true;
    };
  }, [propertyParam, isRealProperty]);

  useEffect(() => refreshInvoices(), [refreshInvoices]);

  // Real lease list (enables the real generate-invoice flow) for UUID properties.
  useEffect(() => {
    if (!isRealProperty) {
      setLeases([]);
      return;
    }
    let cancelled = false;
    api
      .listLeases(propertyParam)
      .then((list) => {
        if (!cancelled) setLeases(list);
      })
      .catch(() => {
        if (!cancelled) setLeases([]);
      });
    return () => {
      cancelled = true;
    };
  }, [propertyParam, isRealProperty]);

  function handleProp(value: string) {
    setProp(value);
    setRoom(occupiedRooms(value)[0]?.n ?? '');
  }

  function createInvoice() {
    const picked = rooms.find((r) => r.n === room);
    const newInvoice: BoardInvoice = {
      id: `INV-LOCAL-${Date.now()}`,
      room,
      tenant: picked?.tenant ?? '—',
      prop,
      status: 'unpaid',
      total,
      due: '31 ก.ค. 2569',
      source: 'mock',
      breakdown: { rent: rate.rent, elec, elecU, water, waterU },
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    setCreateOpen(false);
    setSelected(newInvoice);
  }

  function markPaid(id: string) {
    // No backend "mark paid" endpoint — payment confirmation arrives via the
    // Omise webhook. This updates the local view only.
    setInvoices((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: 'paid' } : i)),
    );
    setSelected(null);
  }

  const filtered = filter === 'all' ? invoices : invoices.filter((i) => i.status === filter);

  return (
    <div className="flex flex-col gap-3.5">
      {/* Create invoice (mock) */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => setCreateOpen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3.5"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-brand-dark">
            <PlusIcon /> ออกบิลใหม่
          </span>
          <ChevronIcon open={createOpen} />
        </button>

        {createOpen && leases.length > 0 && (
          <RealInvoiceCreateForm
            leases={leases}
            onCreated={() => {
              setCreateOpen(false);
              refreshInvoices();
            }}
          />
        )}

        {createOpen && leases.length === 0 && (
          <div className="flex flex-col gap-3 px-4 pb-4">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="โครงการ">
                <select value={prop} onChange={(e) => handleProp(e.target.value)} className={selectClass}>
                  {PROPERTY_KEYS.map((k) => (
                    <option key={k} value={k}>Property {k}</option>
                  ))}
                </select>
              </Field>
              <Field label="ห้อง">
                <select value={room} onChange={(e) => setRoom(e.target.value)} className={selectClass}>
                  {rooms.map((r) => (
                    <option key={r.n} value={r.n}>ห้อง {r.n} – {r.tenant}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="มิเตอร์ไฟ (ยูนิต)">
                <input type="number" min={0} value={elecU} onChange={(e) => setElecU(Math.max(0, +e.target.value || 0))} className={inputClass} />
              </Field>
              <Field label="มิเตอร์น้ำ (ยูนิต)">
                <input type="number" min={0} value={waterU} onChange={(e) => setWaterU(Math.max(0, +e.target.value || 0))} className={inputClass} />
              </Field>
            </div>

            <div className="rounded-[10px] border border-brand-orange/20 bg-brand-bg p-3">
              <CalcRow label="ค่าเช่า" value={formatBaht(rate.rent)} />
              <CalcRow label={`ค่าไฟ (${elecU} ยูนิต × ฿${rate.elec})`} value={formatBaht(elec)} />
              <CalcRow label={`ค่าน้ำ (${waterU} ยูนิต × ฿${rate.water})`} value={formatBaht(water)} />
              <div className="mt-2 flex justify-between border-t border-brand-orange/20 pt-2 text-[15px] font-black text-brand-dark">
                <span>รวมทั้งสิ้น</span>
                <span>{formatBaht(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={createInvoice}
              disabled={!room}
              className="w-full rounded-[10px] bg-brand-dark py-3 text-sm font-bold text-brand-bg transition-colors hover:bg-brand-orange disabled:opacity-50"
            >
              ออกบิล
            </button>
          </div>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              filter === f.key ? f.active : 'border-gray-300 bg-white text-gray-500'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-gray-400">ไม่มีบิลในขณะนี้</div>
        ) : (
          filtered.map((inv) => (
            <button
              key={inv.id}
              type="button"
              onClick={() => setSelected(inv)}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-left transition-colors hover:border-brand-orange"
            >
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <div className="text-[15px] font-black text-brand-dark">
                    ห้อง {inv.room}
                    {inv.source === 'mock' && ` · Property ${inv.prop}`}
                  </div>
                  <div className="mt-px text-xs text-gray-500">{inv.tenant}</div>
                </div>
                <StatusPill status={inv.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-black text-gray-900">{formatBaht(inv.total)}</span>
                <span className="text-[11px] text-gray-400">ครบ {inv.due}</span>
              </div>
            </button>
          ))
        )}
      </div>

      {selected && <InvoiceModal invoice={selected} onClose={() => setSelected(null)} onMarkPaid={markPaid} />}
    </div>
  );
}

function RealInvoiceCreateForm({
  leases,
  onCreated,
}: {
  leases: LeaseSummary[];
  onCreated: () => void;
}) {
  const [leaseId, setLeaseId] = useState(leases[0]?.id ?? '');
  const [billingPeriod, setBillingPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [elecPrev, setElecPrev] = useState(0);
  const [elecCur, setElecCur] = useState(0);
  const [elecRate, setElecRate] = useState(7);
  const [waterPrev, setWaterPrev] = useState(0);
  const [waterCur, setWaterCur] = useState(0);
  const [waterRate, setWaterRate] = useState(18);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lease = leases.find((l) => l.id === leaseId);
  const elecUnits = Math.max(0, elecCur - elecPrev);
  const waterUnits = Math.max(0, waterCur - waterPrev);
  const elecTotal = elecUnits * elecRate;
  const waterTotal = waterUnits * waterRate;
  const rent = lease?.monthlyRent ?? 0;
  const total = rent + elecTotal + waterTotal;

  async function submit() {
    setError(null);
    if (!leaseId) {
      setError('กรุณาเลือกสัญญาเช่า');
      return;
    }
    setSaving(true);
    try {
      const inv = await api.generateInvoice(leaseId, {
        billingPeriod,
        dueDate,
        meterReadings: [
          { utilityType: 'electricity', previousReading: elecPrev, currentReading: elecCur, ratePerUnit: elecRate },
          { utilityType: 'water', previousReading: waterPrev, currentReading: waterCur, ratePerUnit: waterRate },
        ],
      });
      await api.issueInvoice(inv.id).catch(() => {});
      onCreated();
    } catch {
      setError('ออกบิลไม่สำเร็จ — ตรวจสอบการเชื่อมต่อเซิร์ฟเวอร์ (API)');
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 px-4 pb-4">
      {error && (
        <div className="rounded-[10px] border border-red-300 bg-unpaid-bg px-3 py-2 text-[12px] text-unpaid-text">
          {error}
        </div>
      )}
      <Field label="สัญญาเช่า (ห้อง · ผู้เช่า)">
        <select value={leaseId} onChange={(e) => setLeaseId(e.target.value)} className={selectClass}>
          {leases.map((l) => (
            <option key={l.id} value={l.id}>ห้อง {l.roomNumber} – {l.tenantName}</option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2.5">
        <Field label="รอบบิล (ปี-เดือน)">
          <input type="month" value={billingPeriod} onChange={(e) => setBillingPeriod(e.target.value)} className={inputClass} />
        </Field>
        <Field label="ครบกำหนด">
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <MeterRow label="ไฟฟ้า" prev={elecPrev} cur={elecCur} rate={elecRate} onPrev={setElecPrev} onCur={setElecCur} onRate={setElecRate} />
      <MeterRow label="น้ำ" prev={waterPrev} cur={waterCur} rate={waterRate} onPrev={setWaterPrev} onCur={setWaterCur} onRate={setWaterRate} />

      <div className="rounded-[10px] border border-brand-orange/20 bg-brand-bg p-3">
        <CalcRow label="ค่าเช่า" value={formatBaht(rent)} />
        <CalcRow label={`ค่าไฟ (${elecUnits} ยูนิต × ฿${elecRate})`} value={formatBaht(elecTotal)} />
        <CalcRow label={`ค่าน้ำ (${waterUnits} ยูนิต × ฿${waterRate})`} value={formatBaht(waterTotal)} />
        <div className="mt-2 flex justify-between border-t border-brand-orange/20 pt-2 text-[15px] font-black text-brand-dark">
          <span>รวมทั้งสิ้น</span>
          <span>{formatBaht(total)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={saving || !leaseId}
        className="w-full rounded-[10px] bg-brand-dark py-3 text-sm font-bold text-brand-bg transition-colors hover:bg-brand-orange disabled:opacity-50"
      >
        {saving ? 'กำลังออกบิล…' : 'ออกบิล (จากข้อมูลจริง)'}
      </button>
    </div>
  );
}

function MeterRow({
  label,
  prev,
  cur,
  rate,
  onPrev,
  onCur,
  onRate,
}: {
  label: string;
  prev: number;
  cur: number;
  rate: number;
  onPrev: (n: number) => void;
  onCur: (n: number) => void;
  onRate: (n: number) => void;
}) {
  const num = (v: string) => Math.max(0, +v || 0);
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-gray-500">มิเตอร์{label}</span>
      <div className="grid grid-cols-3 gap-2">
        <input type="number" min={0} value={prev} onChange={(e) => onPrev(num(e.target.value))} placeholder="เลขก่อน" className={inputClass} />
        <input type="number" min={0} value={cur} onChange={(e) => onCur(num(e.target.value))} placeholder="เลขล่าสุด" className={inputClass} />
        <input type="number" min={0} value={rate} onChange={(e) => onRate(num(e.target.value))} placeholder="เรท/ยูนิต" className={inputClass} />
      </div>
    </div>
  );
}

function InvoiceModal({
  invoice,
  onClose,
  onMarkPaid,
}: {
  invoice: BoardInvoice;
  onClose: () => void;
  onMarkPaid: (id: string) => void;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [lines, setLines] = useState<{ description: string; lineTotal: number }[] | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const payload = buildPromptPayPayload('0812345678', invoice.total);
    QRCode.toDataURL(payload, { width: 160, margin: 1, color: { dark: '#37160A', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(null));
  }, [invoice.total]);

  // For real (api) invoices, fetch the detailed line items for the breakdown.
  useEffect(() => {
    if (invoice.source !== 'api') return;
    let cancelled = false;
    api
      .getInvoice(invoice.id)
      .then((detail) => {
        if (!cancelled) setLines(detail.lines.map((l) => ({ description: l.description, lineTotal: l.lineTotal })));
      })
      .catch(() => {
        if (!cancelled) setLines(null);
      });
    return () => {
      cancelled = true;
    };
  }, [invoice.id, invoice.source]);

  const isPaid = invoice.status === 'paid';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-[600px] overflow-y-auto rounded-t-[20px] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-gray-200" />
        <div className="mb-4 flex items-center justify-between">
          <span className="text-lg font-black text-gray-900">บิล {invoice.id}</span>
          <button type="button" onClick={onClose} aria-label="ปิด" className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
            <CloseIcon />
          </button>
        </div>

        <SectionLabel>รายละเอียดบิล</SectionLabel>
        <div className="overflow-hidden rounded-[10px] border border-gray-200 bg-gray-50">
          <DetailRow k="ห้อง" v={`ห้อง ${invoice.room}`} />
          <DetailRow k="ผู้เช่า" v={invoice.tenant} />
          {invoice.breakdown ? (
            <>
              <DetailRow k="ค่าเช่า" v={formatBaht(invoice.breakdown.rent)} />
              <DetailRow k={`ค่าไฟ (${invoice.breakdown.elecU} ยูนิต)`} v={formatBaht(invoice.breakdown.elec)} />
              <DetailRow k={`ค่าน้ำ (${invoice.breakdown.waterU} ยูนิต)`} v={formatBaht(invoice.breakdown.water)} />
            </>
          ) : (
            lines?.map((l, i) => <DetailRow key={i} k={l.description} v={formatBaht(l.lineTotal)} />)
          )}
          <DetailRow k="ครบกำหนด" v={invoice.due} last />
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-[10px] bg-brand-dark px-3.5 py-3">
          <span className="text-[13px] text-brand-peach">รวมทั้งสิ้น</span>
          <span className="text-xl font-black text-brand-bg">{formatBaht(invoice.total)}</span>
        </div>

        <SectionLabel>ชำระผ่าน PromptPay</SectionLabel>
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-center">
          <p className="mb-3 text-[13px] text-gray-500">สแกน QR เพื่อชำระเงิน</p>
          <div className="mb-3 flex justify-center">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="PromptPay QR" width={160} height={160} className="rounded-lg" />
            ) : (
              <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                QR Preview
              </div>
            )}
          </div>
          <div className="text-[22px] font-black text-brand-dark">{formatBaht(invoice.total)}</div>
          <div className="text-[11px] text-gray-400">PromptPay · Centerize PMS · อ้างอิงบิล {invoice.id}</div>
        </div>

        <div className="mt-5 flex gap-2">
          {isPaid ? (
            <button type="button" disabled className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-paid-text bg-paid-text py-3 text-[13px] font-bold text-white">
              <CheckIcon /> ชำระแล้ว
            </button>
          ) : (
            <>
              <button type="button" onClick={() => onMarkPaid(invoice.id)} className="flex-1 rounded-[10px] border border-gray-200 bg-gray-100 py-3 text-[13px] font-bold text-gray-900 hover:bg-gray-200">
                บันทึกชำระ
              </button>
              <button type="button" onClick={onClose} className="flex-1 rounded-[10px] border border-brand-dark bg-brand-dark py-3 text-[13px] font-bold text-brand-bg hover:border-brand-orange hover:bg-brand-orange">
                แชร์บิล
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const selectClass = 'rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-900 outline-none focus:border-brand-orange focus:bg-white';
const inputClass = selectClass;

function StatusPill({ status }: { status: DisplayStatus }) {
  return status === 'paid' ? (
    <span className="rounded-full border border-paid-text/40 bg-paid-bg px-2.5 py-0.5 text-[11px] font-bold text-paid-text">ชำระแล้ว</span>
  ) : (
    <span className="rounded-full border border-unpaid-text/40 bg-unpaid-bg px-2.5 py-0.5 text-[11px] font-bold text-unpaid-text">ค้างชำระ</span>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      {children}
    </label>
  );
}

function CalcRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5 text-[13px]">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}

function DetailRow({ k, v, last = false }: { k: string; v: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-3.5 py-2.5 text-[13px] ${last ? '' : 'border-b border-gray-200'}`}>
      <span className="text-gray-500">{k}</span>
      <span className="font-medium text-gray-900">{v}</span>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">{children}</p>;
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d0643e" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d0643e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21.801 10A10 10 0 1 1 17 3.335" /><path d="m9 11 3 3L22 4" />
    </svg>
  );
}
