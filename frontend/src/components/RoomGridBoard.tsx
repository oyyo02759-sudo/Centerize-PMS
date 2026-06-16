'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import {
  PROPERTIES,
  PROPERTY_KEYS,
  STATUS_LABEL,
  type MockRoom,
  type RoomStatus,
} from '@/lib/mockData';
import type { GridRoomCell, PropertyGridMatrix, RoomStatus as ApiRoomStatus } from '@/types/pms';

interface Board {
  name: string;
  cols: number;
  rooms: MockRoom[];
}

function mockBoard(key: string): Board {
  const p = PROPERTIES[key] ?? PROPERTIES[PROPERTY_KEYS[0]];
  return { name: p.name, cols: p.cols, rooms: p.rooms };
}

const API_STATUS_MAP: Record<ApiRoomStatus, RoomStatus> = {
  VACANT: 'vacant',
  OCCUPIED: 'occupied',
  RESERVED: 'reserved',
  MAINTENANCE: 'maintenance',
  OUT_OF_SERVICE: 'maintenance',
};

function cellToRoom(cell: GridRoomCell): MockRoom {
  return {
    n: cell.roomNumber,
    s: API_STATUS_MAP[cell.status],
    tenant: cell.tenantDisplayName ?? undefined,
    note: cell.label ?? undefined,
  };
}

function gridToBoard(matrix: PropertyGridMatrix): Board {
  const rooms = [...matrix.rooms]
    .filter((c) => c.isActiveCell)
    .sort((a, b) =>
      a.gridPositionRow - b.gridPositionRow || a.gridPositionCol - b.gridPositionCol,
    )
    .map(cellToRoom);
  return { name: matrix.name, cols: matrix.gridColumns, rooms };
}

/**
 * Room grid board — stats, legend, room cards, and detail modal.
 * Visual source: frontend/files/room_grid_v2.html. Mock data for now.
 * The active property comes from the ?property= URL param (set by DashboardChrome).
 */

const STATUS_STYLES: Record<RoomStatus, { card: string; num: string; dot: string; pill: string; stat: string }> = {
  vacant: {
    card: 'bg-vacant-bg border-vacant-dot/40 hover:border-vacant-dot',
    num: 'text-vacant-text',
    dot: 'bg-vacant-dot',
    pill: 'bg-vacant-bg text-vacant-text border-vacant-dot/30',
    stat: 'text-vacant-dot',
  },
  occupied: {
    card: 'bg-occupied-bg border-occupied-dot/40 hover:border-occupied-dot',
    num: 'text-occupied-text',
    dot: 'bg-occupied-dot',
    pill: 'bg-occupied-bg text-occupied-text border-occupied-dot/30',
    stat: 'text-occupied-dot',
  },
  reserved: {
    card: 'bg-reserved-bg border-reserved-dot/40 hover:border-reserved-dot',
    num: 'text-reserved-text',
    dot: 'bg-reserved-dot',
    pill: 'bg-reserved-bg text-reserved-text border-reserved-dot/30',
    stat: 'text-reserved-dot',
  },
  maintenance: {
    card: 'bg-maintenance-bg border-maintenance-dot/40 hover:border-maintenance-dot',
    num: 'text-maintenance-text',
    dot: 'bg-maintenance-dot',
    pill: 'bg-maintenance-bg text-maintenance-text border-maintenance-dot/30',
    stat: 'text-maintenance-dot',
  },
};

const STATUS_ORDER: RoomStatus[] = ['vacant', 'occupied', 'reserved', 'maintenance'];

export function RoomGridBoard() {
  const searchParams = useSearchParams();
  const requested = searchParams.get('property') ?? PROPERTY_KEYS[0];
  const [selected, setSelected] = useState<MockRoom | null>(null);
  const [property, setProperty] = useState<Board>(() => mockBoard(requested));

  // For real (UUID) properties fetch the live grid; mock keys (A/B) stay mock.
  useEffect(() => {
    setProperty(mockBoard(requested));
    if (PROPERTIES[requested]) return;
    let cancelled = false;
    api
      .getGridMatrix(requested)
      .then((matrix) => {
        if (!cancelled) setProperty(gridToBoard(matrix));
      })
      .catch(() => {
        /* keep mock fallback */
      });
    return () => {
      cancelled = true;
    };
  }, [requested]);

  const counts = STATUS_ORDER.reduce<Record<RoomStatus, number>>(
    (acc, status) => {
      acc[status] = property.rooms.filter((r) => r.s === status).length;
      return acc;
    },
    { vacant: 0, occupied: 0, reserved: 0, maintenance: 0 },
  );

  return (
    <div className="space-y-3.5">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {STATUS_ORDER.map((status) => (
          <div key={status} className="rounded-[10px] border border-gray-200 bg-white px-2 py-2.5 text-center">
            <div className={`text-xl font-black ${STATUS_STYLES[status].stat}`}>{counts[status]}</div>
            <div className="text-[10px] text-gray-400">{STATUS_LABEL[status]}</div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {STATUS_ORDER.map((status) => (
          <div key={status} className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[status].dot}`} />
            {STATUS_LABEL[status]}
          </div>
        ))}
      </div>

      <p className="text-[11px] font-medium text-gray-400">
        {property.name} · {property.rooms.length} ห้อง
      </p>

      {/* Room grid */}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${property.cols}, minmax(0, 1fr))` }}
      >
        {property.rooms.map((room) => {
          const style = STATUS_STYLES[room.s];
          return (
            <button
              key={room.n}
              type="button"
              onClick={() => setSelected(room)}
              aria-label={`ห้อง ${room.n}`}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-[10px] border px-1.5 py-2.5 transition-transform hover:scale-105 active:scale-[0.97] ${style.card}`}
            >
              <span className={`text-sm font-black ${style.num}`}>{room.n}</span>
              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            </button>
          );
        })}
      </div>

      {selected && <RoomModal room={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function RoomModal({ room, onClose }: { room: MockRoom; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const style = STATUS_STYLES[room.s];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[320px] rounded-2xl border border-gray-200 bg-white p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="text-lg font-black text-gray-900">ห้อง {room.n}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={`mb-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${style.pill}`}>
          <span className={`h-[7px] w-[7px] rounded-full ${style.dot}`} />
          {STATUS_LABEL[room.s]}
        </div>

        <div className="flex flex-col gap-2">
          {room.tenant && <DetailRow k="ผู้เช่า" v={room.tenant} />}
          {room.rent && <DetailRow k="ค่าเช่า" v={`฿${room.rent}/เดือน`} />}
          {room.due && <DetailRow k="ครบกำหนด" v={room.due} />}
          {room.note && <DetailRow k="หมายเหตุ" v={room.note} />}
          {room.s === 'vacant' && (
            <p className="text-[13px] text-gray-400">ห้องนี้ว่างพร้อมให้เช่า</p>
          )}
        </div>

        <div className="mt-5 flex gap-2">
          <RoomActions status={room.s} onClose={onClose} />
        </div>
      </div>
    </div>
  );
}

function RoomActions({ status, onClose }: { status: RoomStatus; onClose: () => void }) {
  // Mock actions — wire to real flows (add tenant / generate invoice / confirm
  // booking / update status) when the backend is connected.
  const base = 'flex-1 rounded-[10px] border px-2.5 py-2.5 text-[13px] font-bold transition-colors';
  const secondary = `${base} border-gray-200 bg-gray-100 text-gray-900 hover:bg-gray-200`;
  const primary = `${base} border-brand-dark bg-brand-dark text-brand-bg hover:bg-brand-orange hover:border-brand-orange`;

  switch (status) {
    case 'vacant':
      return <button type="button" className={primary} onClick={onClose}>เพิ่มผู้เช่า</button>;
    case 'occupied':
      return (
        <>
          <button type="button" className={secondary} onClick={onClose}>ออกบิล</button>
          <button type="button" className={primary} onClick={onClose}>รายละเอียด</button>
        </>
      );
    case 'reserved':
      return <button type="button" className={primary} onClick={onClose}>ยืนยันการจอง</button>;
    case 'maintenance':
      return <button type="button" className={primary} onClick={onClose}>อัปเดตสถานะ</button>;
  }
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
