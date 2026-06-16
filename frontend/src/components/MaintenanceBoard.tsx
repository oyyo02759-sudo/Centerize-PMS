'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PROPERTY_KEYS } from '@/lib/mockData';
import {
  INITIAL_TICKETS,
  TICKET_PRIORITY_LABEL,
  TICKET_STATUS_LABEL,
  TICKET_STATUS_ORDER,
  type MaintenanceTicket,
  type TicketPriority,
  type TicketStatus,
} from '@/lib/mockMaintenance';

/**
 * Maintenance board — stats, status filter, ticket cards, and a detail modal
 * that can advance a ticket's status (mock, local-only). Follows the visual
 * language of RoomGridBoard. The active property comes from ?property=.
 */

const STATUS_STYLES: Record<TicketStatus, { pill: string; dot: string; stat: string }> = {
  pending: {
    pill: 'bg-reserved-bg text-reserved-text border-reserved-dot/30',
    dot: 'bg-reserved-dot',
    stat: 'text-reserved-dot',
  },
  in_progress: {
    pill: 'bg-maintenance-bg text-maintenance-text border-maintenance-dot/30',
    dot: 'bg-maintenance-dot',
    stat: 'text-maintenance-dot',
  },
  done: {
    pill: 'bg-paid-bg text-paid-text border-paid-text/30',
    dot: 'bg-paid-text',
    stat: 'text-paid-text',
  },
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  low: 'bg-gray-100 text-gray-500',
  medium: 'bg-occupied-bg text-occupied-text',
  high: 'bg-unpaid-bg text-unpaid-text',
};

type Filter = 'all' | TicketStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'pending', label: TICKET_STATUS_LABEL.pending },
  { key: 'in_progress', label: TICKET_STATUS_LABEL.in_progress },
  { key: 'done', label: TICKET_STATUS_LABEL.done },
];

export function MaintenanceBoard() {
  const searchParams = useSearchParams();
  const prop = searchParams.get('property') ?? PROPERTY_KEYS[0];
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(INITIAL_TICKETS);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const propTickets = useMemo(() => tickets.filter((t) => t.prop === prop), [tickets, prop]);
  const visible = useMemo(
    () => (filter === 'all' ? propTickets : propTickets.filter((t) => t.status === filter)),
    [propTickets, filter],
  );

  const counts = TICKET_STATUS_ORDER.reduce<Record<TicketStatus, number>>(
    (acc, status) => {
      acc[status] = propTickets.filter((t) => t.status === status).length;
      return acc;
    },
    { pending: 0, in_progress: 0, done: 0 },
  );

  const selected = tickets.find((t) => t.id === selectedId) ?? null;

  function updateStatus(id: string, status: TicketStatus) {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  return (
    <div className="space-y-3.5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        {TICKET_STATUS_ORDER.map((status) => (
          <div key={status} className="rounded-[10px] border border-gray-200 bg-white px-2 py-2.5 text-center">
            <div className={`text-xl font-black ${STATUS_STYLES[status].stat}`}>{counts[status]}</div>
            <div className="text-[10px] text-gray-400">{TICKET_STATUS_LABEL[status]}</div>
          </div>
        ))}
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
              filter === f.key
                ? 'border-brand-dark bg-brand-dark text-brand-bg'
                : 'border-gray-200 bg-white text-gray-500 hover:border-brand-orange hover:text-brand-orange'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Ticket list */}
      {visible.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-400">ไม่มีรายการแจ้งซ่อมในหมวดนี้</p>
      ) : (
        <div className="space-y-2.5">
          {visible.map((ticket) => {
            const style = STATUS_STYLES[ticket.status];
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => setSelectedId(ticket.id)}
                className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-gray-200 bg-white px-3.5 py-3 text-left transition-colors hover:border-brand-orange"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">ห้อง {ticket.room}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[ticket.priority]}`}>
                      {TICKET_PRIORITY_LABEL[ticket.priority]}
                    </span>
                  </div>
                  <p className="truncate text-[13px] text-gray-600">{ticket.title}</p>
                  <p className="text-[11px] text-gray-400">{ticket.reportedAt}</p>
                </div>
                <span className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${style.pill}`}>
                  <span className={`h-[7px] w-[7px] rounded-full ${style.dot}`} />
                  {TICKET_STATUS_LABEL[ticket.status]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <TicketModal
          ticket={selected}
          onClose={() => setSelectedId(null)}
          onUpdateStatus={updateStatus}
        />
      )}
    </div>
  );
}

function TicketModal({
  ticket,
  onClose,
  onUpdateStatus,
}: {
  ticket: MaintenanceTicket;
  onClose: () => void;
  onUpdateStatus: (id: string, status: TicketStatus) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const style = STATUS_STYLES[ticket.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4" onClick={onClose}>
      <div
        className="w-full max-w-[340px] rounded-2xl border border-gray-200 bg-white p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="text-lg font-black text-gray-900">ห้อง {ticket.room}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${style.pill}`}>
            <span className={`h-[7px] w-[7px] rounded-full ${style.dot}`} />
            {TICKET_STATUS_LABEL[ticket.status]}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${PRIORITY_STYLES[ticket.priority]}`}>
            {TICKET_PRIORITY_LABEL[ticket.priority]}
          </span>
        </div>

        <h3 className="mb-1 text-base font-bold text-gray-900">{ticket.title}</h3>
        <p className="mb-4 text-[13px] leading-relaxed text-gray-600">{ticket.detail}</p>

        <div className="mb-5 flex flex-col gap-2">
          <DetailRow k="รหัสงาน" v={ticket.id} />
          <DetailRow k="ผู้แจ้ง" v={ticket.reportedBy} />
          <DetailRow k="วันที่แจ้ง" v={ticket.reportedAt} />
        </div>

        <p className="mb-2 text-[12px] font-medium text-gray-500">อัปเดตสถานะ</p>
        <div className="flex gap-2">
          {TICKET_STATUS_ORDER.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onUpdateStatus(ticket.id, status)}
              className={`flex-1 rounded-[10px] border px-2 py-2 text-[12px] font-bold transition-colors ${
                ticket.status === status
                  ? 'border-brand-dark bg-brand-dark text-brand-bg'
                  : 'border-gray-200 bg-gray-100 text-gray-600 hover:border-brand-orange hover:text-brand-orange'
              }`}
            >
              {TICKET_STATUS_LABEL[status]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className="text-gray-500">{k}</span>
      <span className="font-medium text-gray-900">{v}</span>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
