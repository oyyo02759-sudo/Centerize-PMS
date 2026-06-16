/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PropertyProject, PropertyRoom, RoomStatus, UserRole, Invoice, MaintenanceRequest } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Wrench, 
  RefreshCw,
  Building,
  Info,
  Layers,
  CreditCard,
  Phone,
  User,
  Bell,
  Eye,
  Sliders,
  AlertTriangle
} from 'lucide-react';

interface RoomsViewProps {
  currentProject: PropertyProject;
  rooms: PropertyRoom[];
  invoices: Invoice[];
  maintenance: MaintenanceRequest[];
  language: 'th' | 'en';
  userRole: UserRole;
  onUpdateRoom: (roomId: string, updates: Partial<PropertyRoom>) => void;
  onAddRoom: (projectId: string, roomNumber: string, basePrice: number) => void;
  onDeleteRoom: (roomId: string) => void;
  onAddMaintenance: (m: Omit<MaintenanceRequest, 'id'>) => void;
  onAddInvoice: (i: Omit<Invoice, 'id'>) => void;
}

export default function RoomsView({
  currentProject,
  rooms,
  invoices,
  maintenance,
  language,
  userRole,
  onUpdateRoom,
  onAddRoom,
  onDeleteRoom,
  onAddMaintenance,
  onAddInvoice
}: RoomsViewProps) {
  // Filters and displays state
  const [filter, setFilter] = useState<RoomStatus | 'ALL'>('ALL');
  
  // Custom layout view toggle:
  // 'standard' = 5 columns per row, showing 2 rows with vertical scrolling for more
  // 'project' = Custom project configuration layout (Property A: 7 per row, Property B: 4 per row)
  const [layoutMode, setLayoutMode] = useState<'standard' | 'project'>('project');

  // Interactive Room Action Drawer State
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activeActionTab, setActiveActionTab] = useState<'options' | 'details' | 'edit' | 'notify' | 'repair' | 'contact'>('options');

  // Editor states
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editGuestName, setEditGuestName] = useState<string>('');
  const [editGuestPhone, setEditGuestPhone] = useState<string>('');
  const [editStatus, setEditStatus] = useState<RoomStatus>('AVAILABLE');

  // Repair generator states
  const [repairTitle, setRepairTitle] = useState('');
  const [repairDesc, setRepairDesc] = useState('');
  
  // Manual billing states inside room card
  const [billAmount, setBillAmount] = useState('');
  const [billElecUnits, setBillElecUnits] = useState('28');
  const [billWaterUnits, setBillWaterUnits] = useState('6');

  // Form Adding states
  const [newRoomNumber, setNewRoomNumber] = useState<string>('');
  const [newRoomPrice, setNewRoomPrice] = useState<number>(currentProject.basePrice || 3500);
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Simulation overlays
  const [simAlertSuccess, setSimAlertSuccess] = useState<string | null>(null);

  // Status mapping colors & localization dictionary
  const STATUS_CONFIG: Record<RoomStatus, { labelTh: string; labelEn: string; bg: string; border: string; text: string; dot: string }> = {
    AVAILABLE: { labelTh: 'ว่าง', labelEn: 'Vacant', bg: '#f0fdf4', border: '#10b981', text: '#065f46', dot: '#10b981' },
    OCCUPIED: { labelTh: 'มีผู้เช่า', labelEn: 'Occupied', bg: '#fff7ed', border: '#f97316', text: '#7c2d12', dot: '#f97316' },
    PENDING_PAYMENT: { labelTh: 'รอชำระเงิน', labelEn: 'Overdue Cash', bg: '#fef3c7', border: '#f59e0b', text: '#78350f', dot: '#f59e0b' },
    MAINTENANCE_REQUIRED: { labelTh: 'แจ้งซ่อมแซม', labelEn: 'Repairing', bg: '#fef2f2', border: '#ef4444', text: '#991b1b', dot: '#ef4444' },
    RESERVED: { labelTh: 'จองแล้ว', labelEn: 'Reserved', bg: '#f5f3ff', border: '#8b5cf6', text: '#4c1d95', dot: '#8b5cf6' },
    CLEANING: { labelTh: 'กำลังคลีน', labelEn: 'Cleaning', bg: '#eff6ff', border: '#3b82f6', text: '#1e3a8a', dot: '#3b82f6' }
  };

  const LANG_DICT = {
    th: {
      roomTitle: 'ผังระบบควบคุมห้องพักและสถานะเรียลไทม์',
      roomSubtitle: 'จัดแจงสถานะ จัดสรรแถวแสดงผลตามความสูง และเข้าถึงฟังก์ชันควบคุมด่วน',
      statusLabel: 'ตัวกรองสถานะ:',
      layoutToggle: 'รูปแบบผังแสดงผล:',
      layoutSt: 'มาตรฐาน 5 ห้อง/แถว (เลื่อนดู)',
      layoutProj: 'ตามรูปแบบโครงการ (Property A: 7 / B: 4)',
      statusLeg: 'คำอธิบายสีสถานะห้องพัก',
      available: 'ว่าง / สำรองพร้อมพัก',
      occupied: 'มีผู้อยู่อาศัย / สัญญาเช่า',
      pending: 'รอใบแจ้งหนี้ / ค้างเงิน',
      repairTh: 'แจ้งสิทธิ์ดูแลซ่อมบำรุง',
      reservedTh: 'จองห้องพักว่างล่วงหน้า',
      cleaningTh: 'แม่บ้านดูแลงานทำความสะอาด',
      clickModify: 'คลิกเพื่อควบคุมด่วน',
      appendRoom: 'เพิ่มและลงทะเบียนห้องใหม่',
      roomId: 'เลขที่ห้องพัก',
      monthlyRentTh: 'ราคาค่าเช่าต่อเดือน (฿)',
      addBtn: 'ลงทะเบียนห้องในระบบ',
      noRooms: 'ไม่พบฐานข้อมูลห้องพักในระบบในขณะนี้',
      roomDetails: 'รายละเอียดข้อมูลห้องพักเชิงลึก',
      viewAudit: 'ตรวจสอบรายงาน',
      editRoom: 'ปรับปรุงสถานะเช่า',
      notifyBill: 'จัดเก็บสลิปใบแจ้งหนี้',
      requestRepair: 'บันทึกใบรายงานแจ้งซ่อม',
      contactTenant: 'ส่งข้อความหาผู้เช่า',
      tenantLabel: 'ชื่อผู้รับสิทธิ์ผู้เช่าพัก',
      phoneLabel: 'เบอร์ติดต่อผู้พักอาศัย',
      activeBill: 'ยอดเก็บค่าเช่าสะสม',
      overdueLabel: 'สถานภาพการเงิน:',
      maintenanceLabel: 'ใบแจ้งซ่อมที่รอเคลียร์:',
      deleteRoom: 'ลบห้องนี้ออกจากฐาน',
      simPush: 'จำลองการส่งข้อมูล LINE Notify',
      close: 'ปิดหน้าต่าง'
    },
    en: {
      roomTitle: 'Room Matrix & Live Status System',
      roomSubtitle: 'Map room status, configure row layouts, and access structural Quick Actions.',
      statusLabel: 'Status Filter:',
      layoutToggle: 'Grid Configuration View:',
      layoutSt: 'Standard 5/Row Grid (Scrollable Rows Limit)',
      layoutProj: 'Custom Property Grid (Property A: 7 / B: 4 Rows)',
      statusLeg: 'Status Legend Codes',
      available: 'Vacant / Ready',
      occupied: 'Occupied Tenant',
      pending: 'Overdue Rent Payment',
      repairTh: 'Repair & Inspections Required',
      reservedTh: 'Reserved Room Slots',
      cleaningTh: 'Housekeeping Cleaning Active',
      clickModify: 'Click for Quick Actions',
      appendRoom: 'Append New Room Registry',
      roomId: 'Room Number Code',
      monthlyRentTh: 'Monthly Baseline Rent (฿)',
      addBtn: 'Append to Project Schema',
      noRooms: 'No rooms configured under this project.',
      roomDetails: 'Room Operational Core Dossier',
      viewAudit: 'Operational audit info',
      editRoom: 'Update Status & Tenant',
      notifyBill: 'Monthly Billing & QR',
      requestRepair: 'Submit Repair Request',
      contactTenant: 'Ping Notification',
      tenantLabel: 'Primary Checked-In Tenant',
      phoneLabel: 'Tenant Mobile Phone Number',
      activeBill: 'Rent Ledger Price',
      overdueLabel: 'Billing status:',
      maintenanceLabel: 'Active repairs outstanding:',
      deleteRoom: 'Delete Room From Database',
      simPush: 'Simulate Push LINE Notify Alerts',
      close: 'Close Panel'
    }
  };

  const t = language === 'th' ? LANG_DICT.th : LANG_DICT.en;

  // Formatting currency
  const formatTHB = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const projectRooms = rooms.filter(r => r.projectId === currentProject.id);

  // Group rooms row-by-row based on selected layout mode
  const getRoomsPerRow = () => {
    if (layoutMode === 'standard') {
      return 5;
    }
    // Custom requested project grids
    if (currentProject.id === 'property-a') return 7; // Property A: 14 total rooms -> 2 rows of 7
    if (currentProject.id === 'property-b') return 4; // Property B: 8 total rooms -> 2 rows of 4
    return 5;
  };

  const roomsPerRow = getRoomsPerRow();

  const rows: PropertyRoom[][] = [];
  for (let i = 0; i < projectRooms.length; i += roomsPerRow) {
    rows.push(projectRooms.slice(i, i + roomsPerRow));
  }

  // Filtered rooms for directory list below the interactive matrix
  const filteredRooms = projectRooms.filter(room => {
    if (filter === 'ALL') return true;
    return room.status === filter;
  });

  // Action Drawer Activation
  const handleRoomClick = (room: PropertyRoom) => {
    setSelectedRoomId(room.id);
    setActiveActionTab('options');

    // Prepopulate edit states
    setEditPrice(room.monthlyRent);
    setEditGuestName(room.guestName || '');
    setEditGuestPhone(room.guestPhone || '');
    setEditStatus(room.status);

    // Reset simulator inputs
    setBillAmount(room.monthlyRent.toString());
    setRepairTitle('');
    setRepairDesc('');
  };

  // Submit quick edit updates
  const handleQuickEditSave = () => {
    if (!selectedRoomId) return;
    onUpdateRoom(selectedRoomId, {
      monthlyRent: editPrice,
      guestName: editStatus !== 'AVAILABLE' ? editGuestName : '',
      guestPhone: editStatus !== 'AVAILABLE' ? editGuestPhone : '',
      status: editStatus,
      checkedInAt: editStatus !== 'AVAILABLE' ? '2026-05-29' : undefined
    });

    triggerToast('✓ Updated Room settings and synchronized statuses across views.');
    setSelectedRoomId(null);
  };

  // Direct actions inside drawer
  const triggerToast = (msg: string) => {
    setSimAlertSuccess(msg);
    setTimeout(() => setSimAlertSuccess(null), 3500);
  };

  // Submit direct new repair log from the Quick Actions menu
  const handleQuickRepairSubmit = (e: React.FormEvent, roomNo: string, rId: string) => {
    e.preventDefault();
    if (!repairTitle.trim()) {
      alert('Please fill out issue title.');
      return;
    }

    onAddMaintenance({
      projectId: currentProject.id,
      roomId: rId,
      roomNumber: roomNo,
      title: repairTitle,
      description: repairDesc || 'No specifics provided. Filed via Direct Room Card Quick Action.',
      status: 'PENDING',
      reportedAt: '2026-05-29' // Today
    });

    // Update room status to MAINTENANCE_REQUIRED dynamically as requested by standard workflow
    onUpdateRoom(rId, { status: 'MAINTENANCE_REQUIRED' });

    triggerToast(`🛠️ logged repair ticket for Room ${roomNo}! Mapped status to MAINTENANCE_REQUIRED.`);
    setSelectedRoomId(null);
  };

  // Issue dynamic invoice end of the month
  const handleQuickBillSubmit = (e: React.FormEvent, room: PropertyRoom) => {
    e.preventDefault();
    const grandRent = parseFloat(billAmount) || room.monthlyRent;
    const waterAmt = (parseInt(billWaterUnits) || 0) * 18;
    const elecAmt = (parseInt(billElecUnits) || 0) * 7;
    const totalPayable = grandRent + waterAmt + elecAmt;

    onAddInvoice({
      projectId: currentProject.id,
      roomId: room.id,
      roomNumber: room.roomNumber,
      guestName: room.guestName || 'Active Guest',
      amount: totalPayable,
      issuedDate: '2026-05-29',
      dueDate: '2026-06-05',
      status: 'UNPAID',
      description: `Rent (฿${grandRent}) + Elec ${billElecUnits} u. (฿${elecAmt}) + Water ${billWaterUnits} u. (฿${waterAmt}). Generated dynamically.`
    });

    // Map status to PENDING_PAYMENT
    onUpdateRoom(room.id, { status: 'PENDING_PAYMENT' });

    triggerToast(`💰 Issued dynamic monthly bill of ฿${totalPayable} for Room ${room.roomNumber}!`);
    setSelectedRoomId(null);
  };

  const handleCreateRoomLocal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomNumber.trim()) {
      setStatusMsg('Please provide room ID.');
      return;
    }
    const exists = projectRooms.some(r => r.roomNumber === newRoomNumber.trim());
    if (exists) {
      setStatusMsg(`Room ${newRoomNumber} already exists in registry.`);
      return;
    }

    onAddRoom(currentProject.id, newRoomNumber.trim(), newRoomPrice);
    setNewRoomNumber('');
    setStatusMsg(`✓ Appended Room ${newRoomNumber.trim()} with monthly rent of ${formatTHB(newRoomPrice)}`);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  return (
    <div className="space-y-6 text-left" id="rooms-view-canvas">
      
      {/* Property Information card */}
      <div 
        className="p-6 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all"
        style={{ 
          backgroundColor: currentProject.backgroundColor, 
          borderColor: currentProject.secondaryColor,
          color: currentProject.textColor
        }}
        id="property-grid-badge"
      >
        <div className="flex gap-4 items-center">
          <span className="text-3xl p-2 bg-white/70 rounded-xl shadow-xs leading-none">
            {currentProject.logoEmoji}
          </span>
          <div>
            <h3 className="font-bold text-lg tracking-tight">{currentProject.name} — {t.roomTitle}</h3>
            <p className="text-xs opacity-90 mt-1 max-w-xl">
              📍 {currentProject.address} • {t.roomSubtitle}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <span className="text-xs bg-white/50 text-slate-900 border font-bold py-1.5 px-3 rounded-lg block font-mono">
            {projectRooms.length} {language === 'th' ? 'ห้องพักรวม' : 'Total Rooms'}
          </span>
        </div>
      </div>

      {/* Grid Settings Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-xs" id="grid-controllers-wrapper">
        <div className="flex flex-col sm:flex-row items-baseline gap-2.5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.layoutToggle}</span>
          <div className="flex bg-slate-100 p-1 rounded-lg gap-1 border" id="layout-toggle-btns">
            <button
              onClick={() => setLayoutMode('project')}
              className={`py-1 px-3.5 rounded-md text-xs font-semibold cursor-pointer ${
                layoutMode === 'project'
                  ? 'bg-white text-slate-800 shadow-xs border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="layout-toggle-project"
            >
              {t.layoutProj}
            </button>
            <button
              onClick={() => setLayoutMode('standard')}
              className={`py-1 px-3.5 rounded-md text-xs font-semibold cursor-pointer ${
                layoutMode === 'standard'
                  ? 'bg-white text-slate-800 shadow-xs border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="layout-toggle-standard"
            >
              {t.layoutSt}
            </button>
          </div>
        </div>

        {/* Legend Indicator pills */}
        <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600" id="matrix-status-legend">
          {Object.entries(STATUS_CONFIG).map(([st, data]) => (
            <div key={st} className="flex items-center gap-1.5 bg-slate-50 p-1.5 px-2.5 rounded-lg border">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.dot }} />
              <span>{language === 'th' ? data.labelTh : data.labelEn}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RENDERED ROOM MATRIX CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs" id="room-matrix-section">
        
        {layoutMode === 'standard' ? (
          <div>
            {/* Standard 5 Rooms per Row showing exactly 2 rows visually with container scrolling limits */}
            <div className="border-b pb-3 mb-4 flex justify-between items-center bg-indigo-50/20 p-3 rounded-xl border border-indigo-100">
              <p className="text-xs text-indigo-900 font-medium">
                ⚡ {language === 'th' ? 'กำลังแสดงผังตัวอย่างแถวพับสมดุล 5 ห้อง/แถว (เลื่อนสกอร์ขึ้นลงเพื่อดูห้องพักที่เหลือ)' : 'Displaying balanced 5/Row grid template. Scroll vertically inside frame to audit remaining rooms.'}
              </p>
              <span className="text-[10px] uppercase font-bold text-indigo-700 bg-white border border-indigo-200 px-2 py-0.5 rounded">AUTO-SCROLL FRAME</span>
            </div>

            {/* Custom maximum height wrapper showing approx 2 visible rows (approx 190px - 220px) with custom scroll behavior */}
            <div 
              className="max-h-[250px] overflow-y-auto pr-1 border border-slate-200 p-4 bg-slate-50/50 rounded-xl space-y-4"
              id="scrolling-grid-frame-5col"
            >
              {rows.map((rowArr, rowIndex) => (
                <div 
                  key={rowIndex}
                  className="grid grid-cols-5 gap-3"
                  id={`scroll-row-${rowIndex}`}
                >
                  {rowArr.map((room) => {
                    const data = STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE;
                    
                    // Core indicators inside card:
                    // 🔧 Pending repairs count
                    const openTickets = maintenance.filter(m => m.roomId === room.id && m.status !== 'RESOLVED').length;
                    // 💳 Pending billing status
                    const roomBill = invoices.find(i => i.roomId === room.id && i.status !== 'PAID');

                    return (
                      <button
                        key={room.id}
                        id={`matrix-room-cell-${room.id}`}
                        onClick={() => handleRoomClick(room)}
                        className="group border rounded-xl p-3 text-left transition duration-150 relative bg-white hover:border-slate-800 hover:shadow-md cursor-pointer flex flex-col justify-between min-h-[100px]"
                        style={{ borderColor: data.border }}
                      >
                        <div className="flex justify-between items-start w-full">
                          <span className="font-mono font-bold text-slate-800 text-sm">{room.roomNumber}</span>
                          
                          {/* Top row status dot & mini billing indicators */}
                          <div className="flex items-center gap-1">
                            {roomBill && (
                              <span className={`w-1.5 h-1.5 rounded-full ${roomBill.status === 'OVERDUE' ? 'bg-red-500 animate-ping' : 'bg-yellow-500 animate-pulse'}`} title="Unpaid bills pending" />
                            )}
                            <span 
                              className="text-[9px] font-bold px-1 py-0.5 rounded"
                              style={{ backgroundColor: data.bg, color: data.text }}
                            >
                              {language === 'th' ? data.labelTh : data.labelEn}
                            </span>
                          </div>
                        </div>

                        {/* Middle: tenant descriptor */}
                        <div className="mt-1">
                          <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                            {room.status !== 'AVAILABLE' ? (room.guestName || 'Active Guest') : (language === 'th' ? 'ไม่มีผู้เช่า' : 'Vacant')}
                          </p>
                        </div>

                        {/* Bottom indicators: Pricing & Icons */}
                        <div className="mt-1 flex justify-between items-end">
                          <p className="text-[10px] font-semibold font-mono text-slate-500">
                            {formatTHB(room.monthlyRent)}
                          </p>

                          <div className="flex items-center gap-1 text-slate-400">
                            {openTickets > 0 && (
                              <Wrench className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
                            )}
                            {roomBill && (
                              <CreditCard className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            {/* Custom structural layout based on project limits (Property A: 7 per row, Property B: 4 per row) */}
            <div className="mb-4">
              <span className="text-xs text-slate-400 font-mono font-bold uppercase tracking-wider block">
                {currentProject.name} — Layout configuration: {roomsPerRow} rooms per row grid (Flexible matrix)
              </span>
            </div>

            <div className="space-y-3.5" id="balanced-project-rendering-matrix">
              {rows.map((rowArr, rowIndex) => (
                <div 
                  key={rowIndex}
                  className="grid gap-3.5"
                  style={{ gridTemplateColumns: `repeat(${roomsPerRow}, minmax(0, 1fr))` }}
                  id={`project-row-${rowIndex}`}
                >
                  {rowArr.map((room) => {
                    const data = STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE;
                    const openTickets = maintenance.filter(m => m.roomId === room.id && m.status !== 'RESOLVED').length;
                    const roomBill = invoices.find(i => i.roomId === room.id && i.status !== 'PAID');

                    return (
                      <button
                        key={room.id}
                        id={`matrix-room-cell-${room.id}`}
                        onClick={() => handleRoomClick(room)}
                        className="group border rounded-xl p-3 text-left transition hover:scale-[1.02] duration-150 relative bg-white flex flex-col justify-between min-h-[95px] cursor-pointer"
                        style={{ 
                          borderColor: data.border,
                          boxShadow: room.status === 'AVAILABLE' ? 'none' : '0 1px 2px rgba(0,0,0,0.02)'
                        }}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="font-mono font-bold text-slate-800 text-sm leading-none">{room.roomNumber}</span>
                          <span 
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase"
                            style={{ backgroundColor: data.bg, color: data.text }}
                          >
                            {language === 'th' ? data.labelTh : data.labelEn}
                          </span>
                        </div>

                        <div className="mt-2 text-left">
                          <p className="text-xs font-extrabold text-slate-800 truncate">
                            {room.status !== 'AVAILABLE' ? (room.guestName || 'Tenant') : (language === 'th' ? 'ห้องว่างเช่า' : 'Available Ready')}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium font-mono block mt-0.5">
                            {formatTHB(room.monthlyRent)}/mo
                          </span>
                        </div>

                        {/* Top corner hover indicator tooltips */}
                        <div className="absolute right-1 text-[11px] bottom-1 flex items-center gap-1">
                          {openTickets > 0 && (
                            <span className="bg-red-50 text-red-500 p-0.5 rounded text-[9px] font-bold flex items-center justify-center border border-red-150">
                              <Wrench className="w-3 h-3 text-red-500" /> #{openTickets}
                            </span>
                          )}
                          {roomBill && (
                            <span className={`p-0.5 rounded text-[9px] font-bold flex items-center justify-center border ${roomBill.status === 'OVERDUE' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                              ฿ {(roomBill.status === 'OVERDUE') ? 'ค้างจ่าย' : 'ใบแจ้ง'}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* QUICK ACTIONS INTERACTIVE MODAL DETAILED PANELS */}
      {selectedRoomId && (() => {
        const room = projectRooms.find(r => r.id === selectedRoomId);
        if (!room) return null;

        const data = STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE;
        const roomInvoices = invoices.filter(i => i.roomId === room.id);
        const roomMaintenance = maintenance.filter(m => m.roomId === room.id);
        const hasOpenMaintenance = roomMaintenance.some(m => m.status !== 'RESOLVED');

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="direct-quick-actions-drawer">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-105 animate-none space-y-4">
              
              {/* Header and close button */}
              <div className="flex justify-between items-start border-b pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-serif">🚪</span>
                  <div>
                    <h4 className="font-extrabold text-lg text-slate-900 leading-tight">
                      {language === 'th' ? `จัดแจงเมนูด่วน — ห้อง ${room.roomNumber}` : `Command Panel — Room ${room.roomNumber}`}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.dot }} />
                      <span className="font-bold uppercase" style={{ color: data.text }}> {language === 'th' ? data.labelTh : data.labelEn} </span>
                      <span>• {formatTHB(room.monthlyRent)}/mo</span>
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedRoomId(null)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
                  id="close-action-drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sub Navigation with LARGE touch friendly triggers for Quick Actions */}
              <div className="grid grid-cols-5 p-1 bg-slate-150 rounded-xl gap-1 border text-center" id="quick-actions-nav">
                {[
                  { id: 'options', icon: Sliders, label: language === 'th' ? 'ปุ่มเมนู' : 'Menu' },
                  { id: 'details', icon: Eye, label: language === 'th' ? 'ดูข้อมูล' : 'Details' },
                  { id: 'edit', icon: Edit2, label: language === 'th' ? 'แก้ไข' : 'Edit' },
                  { id: 'notify', icon: CreditCard, label: language === 'th' ? 'เรียกเก็บ' : 'Bill' },
                  { id: 'repair', icon: Wrench, label: language === 'th' ? 'ซ่อมบำรุง' : 'Repair' }
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveActionTab(item.id as any)}
                      className={`py-2 px-1 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center gap-1 select-none transition cursor-pointer shrink-0 ${
                        activeActionTab === item.id
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                      id={`action-tab-btn-${item.id}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate max-w-full">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* CONTROLLERS VIEWS */}
              <div className="min-h-[220px] max-h-[340px] overflow-y-auto pr-1 text-slate-800 text-xs" id="quick-action-tab-body">
                
                {activeActionTab === 'options' && (
                  <div className="space-y-4 text-center py-4" id="quick-actions-home-options">
                    <p className="text-slate-500 text-xs text-left">
                      {language === 'th' ? 'โปรดคลิกเลือกปุ่มฟังก์ชันด่วนที่ต้องการดำเนินการสำหรับผู้พักอาศัยห้องเช่านี้:' : 'Choose from the operations menu below for direct touch workflows:'}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="options-direct-trigger-grid">
                      <button 
                        onClick={() => setActiveActionTab('details')}
                        className="p-4 rounded-xl border border-slate-200 hover:border-slate-800 hover:bg-slate-50 font-bold flex items-center gap-3 text-left transition"
                        id="btn-trigger-view-details"
                      >
                        <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg"><Eye className="w-4 h-4" /></span>
                        <div>
                          <p className="text-xs text-slate-800">{language === 'th' ? '1. ตรวจสอบรายงาน / รายละเอียด' : '1. View Room Core Details'}</p>
                          <p className="text-[10px] text-slate-400 font-normal">Audit rental logs & active assets</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setActiveActionTab('edit')}
                        className="p-4 rounded-xl border border-slate-200 hover:border-slate-800 hover:bg-slate-50 font-bold flex items-center gap-3 text-left transition"
                        id="btn-trigger-edit-room"
                      >
                        <span className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Edit2 className="w-4 h-4" /></span>
                        <div>
                          <p className="text-xs text-slate-800">{language === 'th' ? '2. แก้ไขราคาและเปลี่ยนสถานะห้อง' : '2. Edit Room / Change Status'}</p>
                          <p className="text-[10px] text-slate-400 font-normal">Re-assign tenants or vacancy limits</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setActiveActionTab('notify')}
                        className="p-4 rounded-xl border border-slate-200 hover:border-slate-800 hover:bg-slate-50 font-bold flex items-center gap-3 text-left transition"
                        id="btn-trigger-generate-invoice"
                      >
                        <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CreditCard className="w-4 h-4" /></span>
                        <div>
                          <p className="text-xs text-slate-800">{language === 'th' ? '3. ออกใบเรียกเก็บเงินเดือนใหม่' : '3. Issue Rent Bills / Auto-Collect'}</p>
                          <p className="text-[10px] text-slate-400 font-normal">Calculate utilities + base price</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setActiveActionTab('repair')}
                        className="p-4 rounded-xl border border-slate-200 hover:border-slate-800 hover:bg-slate-50 font-bold flex items-center gap-3 text-left transition"
                        id="btn-trigger-add-repair"
                      >
                        <span className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Wrench className="w-4 h-4" /></span>
                        <div>
                          <p className="text-xs text-slate-800">{language === 'th' ? '4. จัดส่งช่าง / แจ้งเหตุซ่อมด่วน' : '4. Log Repairs Incident System'}</p>
                          <p className="text-[10px] text-slate-400 font-normal">File tenant pipeline dripping / AC issue</p>
                        </div>
                      </button>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          triggerToast('📱 Pinged customer via secure SMS link!');
                          setSelectedRoomId(null);
                        }}
                        className="w-full bg-slate-900 border text-slate-100 font-bold py-2.5 rounded-xl hover:bg-slate-800 flex items-center justify-center gap-2"
                        id="btn-trigger-notify-customer-direct"
                      >
                        <Phone className="w-4 h-4 text-[#EB8E6E]" />
                        <span>{language === 'th' ? '🔔 ส่งสัญญาณแจ้งดักยอด (Notify Client Tenant)' : '🔔 Send Quick Alert to Tenant'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeActionTab === 'details' && (
                  <div className="space-y-4 text-left" id="quick-actions-details-tab">
                    <h5 className="font-bold text-slate-900 border-b pb-1">Dossier: Room {room.roomNumber}</h5>
                    
                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Tenant Occupant</span>
                        <p className="font-bold text-sm text-slate-800">{room.guestName || 'None (Vacant)'}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Tenant Contact Telephone</span>
                        <p className="font-mono font-bold text-slate-700">{room.guestPhone || 'No contact registered'}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Baseline Monthly Rent</span>
                        <p className="font-bold text-sm text-emerald-700">{formatTHB(room.monthlyRent)}/mo</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Registered Check-In</span>
                        <p className="font-mono font-bold text-slate-650">{room.checkedInAt || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Pending bills history */}
                    <div className="space-y-2">
                      <h6 className="font-bold text-slate-700">{language === 'th' ? 'ประวัติใบแจ้งหนี้ห้องนี้:' : 'Invoices Ledger Sequence:'}</h6>
                      <div className="divide-y border rounded-xl overflow-hidden bg-white max-h-[140px] overflow-y-auto">
                        {roomInvoices.map(inv => (
                          <div key={inv.id} className="p-2 px-3 text-xs flex justify-between items-center hover:bg-slate-50">
                            <div>
                              <span className={`font-mono font-bold text-[10px] px-1 rounded mr-2 ${inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{inv.status}</span>
                              <span className="text-slate-650 font-medium">{inv.id} — due {inv.dueDate}</span>
                            </div>
                            <span className="font-mono font-bold text-slate-900">{formatTHB(inv.amount)}</span>
                          </div>
                        ))}
                        {roomInvoices.length === 0 && (
                          <p className="p-3 text-center text-slate-400 text-[11px] italic">No invoices issued for this room.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeActionTab === 'edit' && (
                  <div className="space-y-4" id="quick-actions-edit-tab">
                    <h5 className="font-bold text-slate-900 border-b pb-1">Edit Room Specs</h5>
                    
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ROOM STATUS</label>
                      <div className="grid grid-cols-3 gap-1.5" id="room-status-editor-pills">
                        {(['AVAILABLE', 'OCCUPIED', 'PENDING_PAYMENT', 'MAINTENANCE_REQUIRED', 'RESERVED', 'CLEANING'] as RoomStatus[]).map(st => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setEditStatus(st)}
                            className={`py-1.5 rounded-lg text-[10px] font-extrabold border transition cursor-pointer ${
                              editStatus === st 
                                ? 'border-slate-900 bg-slate-900 text-white' 
                                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            {language === 'th' ? STATUS_CONFIG[st].labelTh : STATUS_CONFIG[st].labelEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    {editStatus !== 'AVAILABLE' && (
                      <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border">
                        <div className="col-span-2 text-slate-700 font-bold border-b pb-1 text-[11px]">OCCUPIER REGISTER FORM</div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">{t.tenantLabel}</label>
                          <input
                            type="text"
                            value={editGuestName}
                            onChange={(e) => setEditGuestName(e.target.value)}
                            placeholder="Somchai Jaidee"
                            className="w-full text-xs p-2.5 border rounded-lg bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">{t.phoneLabel}</label>
                          <input
                            type="text"
                            value={editGuestPhone}
                            onChange={(e) => setEditGuestPhone(e.target.value)}
                            placeholder="081-234-5678"
                            className="w-full text-xs p-2.5 border rounded-lg bg-white"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">{language === 'th' ? 'ราคาค่าเช่ามาตรฐาน (THB)' : 'Standard Monthly rent (THB)'}</label>
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full text-xs p-2.5 border rounded-lg font-mono focus:ring-1 focus:ring-slate-800"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleQuickEditSave}
                        className="w-full bg-[#D0643E] hover:bg-[#9C492C] text-white font-bold py-2.5 rounded-lg text-xs"
                      >
                        Save Configurations
                      </button>
                    </div>
                  </div>
                )}

                {activeActionTab === 'notify' && (
                  <form onSubmit={(e) => handleQuickBillSubmit(e, room)} className="space-y-3.5" id="quick-actions-notify-tab">
                    <h5 className="font-semibold text-slate-900 border-b pb-1">{language === 'th' ? 'ออกบิลใบค่าใช้จ่ายรายเดือนด่วน (สิ้นเดือน)' : 'Issue End-of-Month Calculated Invoice'}</h5>
                    
                    <div className="bg-orange-50/50 p-2.5 rounded-lg border border-orange-100 text-[10px] text-orange-950 font-medium">
                      🏦 PromptPay Gateway: Embeds standard rent and dynamic water/electricity charges recursively for errors protection. Key rates apply: Water 18฿/unit, Electricity 7฿/unit.
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Room Rent</label>
                        <input
                          type="number"
                          value={billAmount}
                          onChange={(e) => setBillAmount(e.target.value)}
                          className="w-full p-2 border rounded font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Electricity (Units)</label>
                        <input
                          type="number"
                          value={billElecUnits}
                          onChange={(e) => setBillElecUnits(e.target.value)}
                          className="w-full p-2 border rounded font-mono"
                          placeholder="Units used"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Water (Units)</label>
                        <input
                          type="number"
                          value={billWaterUnits}
                          onChange={(e) => setBillWaterUnits(e.target.value)}
                          className="w-full p-2 border rounded font-mono"
                          placeholder="Units used"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-lg border text-xs flex justify-between font-mono font-bold text-slate-800">
                      <span>Rent: ฿{parseFloat(billAmount) || room.monthlyRent} + Elec: ฿{(parseInt(billElecUnits) || 0) * 7} + Water: ฿{(parseInt(billWaterUnits) || 0) * 18}</span>
                      <span className="text-emerald-700">Total: {formatTHB((parseFloat(billAmount) || room.monthlyRent) + (parseInt(billElecUnits) || 0) * 7 + (parseInt(billWaterUnits) || 0) * 18)}</span>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-850 active:bg-slate-950 text-white font-extrabold py-2.5 rounded-xl text-xs"
                    >
                      Issue bill invoice & trigger status set PENDING_PAYMENT
                    </button>
                  </form>
                )}

                {activeActionTab === 'repair' && (
                  <form onSubmit={(e) => handleQuickRepairSubmit(e, room.roomNumber, room.id)} className="space-y-3.5" id="quick-actions-repair-tab">
                    <h5 className="font-semibold text-slate-900 border-b pb-1">{language === 'th' ? 'สร้างใบคำแจ้งซ่อมด่วน' : 'Submit Direct Repair Request Ticket'}</h5>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">REPAIR ITEM / INCIDENT TITLE</label>
                      <input
                        type="text"
                        value={repairTitle}
                        onChange={(e) => setRepairTitle(e.target.value)}
                        placeholder="e.g. Broken wall socket, Bathroom drain blocked"
                        className="w-full p-2.5 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                        id="direct-input-repair-title"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">SPECIFIC DEFICIENCY DETAILS (OPTIONAL)</label>
                      <textarea
                        value={repairDesc}
                        onChange={(e) => setRepairDesc(e.target.value)}
                        placeholder="Detail location, pressure, leak speed..."
                        rows={2}
                        className="w-full p-2.5 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-400 font-medium">
                      <div className="flex items-center gap-1.5 border p-2 rounded-lg bg-slate-50">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                        <span>Sets room status: MAINTENANCE_REQUIRED</span>
                      </div>
                      <div className="flex items-center gap-1.5 border p-2 rounded-lg bg-slate-50">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        <span>Auto-flagged within 2-day Admin SLA warning</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs"
                    >
                      Log incident to Maintenance schedule &rarr;
                    </button>
                  </form>
                )}

              </div>

              {/* Delete action at the bottom */}
              <div className="pt-2 border-t flex justify-between items-center text-xs">
                <button
                  onClick={() => {
                    if (confirm(`Confirm permanent deletion of Room ${room.roomNumber}? This removes all associated rental logs.`)) {
                      onDeleteRoom(room.id);
                      setSelectedRoomId(null);
                    }
                  }}
                  className="text-red-500 font-bold hover:bg-red-50 p-2 rounded-lg flex items-center gap-1"
                  id={`btn-delete-room-drawer-${room.id}`}
                >
                  <Trash2 className="w-4 h-4" /> {t.deleteRoom}
                </button>

                <button
                  onClick={() => setSelectedRoomId(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl"
                  id="btn-close-action-drawer-bottom"
                >
                  {t.close}
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Persistent dynamic toast simulation popup */}
      {simAlertSuccess && (
        <div className="fixed bottom-6 right-6 bg-slate-900 border text-white p-4 rounded-2xl shadow-xl z-55 flex items-center gap-3 animate-bounce border-slate-700" id="persistence-success-notification">
          <Layers className="w-5 h-5 text-[#EB8E6E] shrink-0 animate-pulse" />
          <span className="text-xs font-bold font-sans pr-1">{simAlertSuccess}</span>
        </div>
      )}

      {/* Directory list registry below */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="rooms-registry-append-grid">
        
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs" id="custom-directory-panel">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 mb-4">
            <h4 className="font-extrabold text-slate-800 text-sm">Room Registry Directory ({filteredRooms.length})</h4>
            <div className="flex gap-1 overflow-x-auto w-full sm:w-auto" id="registers-filters">
              {(['ALL', 'AVAILABLE', 'OCCUPIED', 'PENDING_PAYMENT', 'MAINTENANCE_REQUIRED', 'RESERVED', 'CLEANING'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`py-1 px-2.5 rounded-full text-[10px] font-extrabold shrink-0 transition ${
                    filter === f 
                      ? 'bg-slate-950 text-white' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                  }`}
                  id={`registers-tab-${f}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y max-h-80 overflow-y-auto pr-1" id="registers-rows-scroll">
            {filteredRooms.map(room => (
              <div key={room.id} className="py-3 flex justify-between items-center text-xs" id={`registers-row-${room.id}`}>
                <div className="flex items-center gap-3">
                  <span className="w-12 text-center font-bold font-mono bg-slate-100 text-slate-850 py-1.5 rounded">
                    {room.roomNumber}
                  </span>
                  <div>
                    <span className="font-bold text-slate-800">
                      {room.status !== 'AVAILABLE' ? (room.guestName || 'Tenant') : 'Vacant ready'}
                    </span>
                    {room.guestPhone && (
                      <span className="block text-[10px] text-slate-500 font-mono mt-0.5">📞 {room.guestPhone}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-slate-700">{formatTHB(room.monthlyRent)}/mo</span>
                  <span 
                    className="font-extrabold px-2 py-0.5 rounded text-[10px]"
                    style={{ 
                      backgroundColor: (STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE).bg, 
                      color: (STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE).text 
                    }}
                  >
                    {room.status}
                  </span>
                  
                  <button
                    onClick={() => handleRoomClick(room)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1 px-2.5 rounded"
                  >
                    Manage
                  </button>
                </div>
              </div>
            ))}
            {filteredRooms.length === 0 && (
              <p className="text-center py-10 text-slate-400 italic">No rooms match filter criteria.</p>
            )}
          </div>
        </div>

        {/* Append room card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs h-fit" id="append-room-spec-form">
          <h4 className="font-bold text-slate-800 text-sm border-b pb-3 mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-600" />
            <span>{t.appendRoom}</span>
          </h4>

          <form onSubmit={handleCreateRoomLocal} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t.roomId}</label>
              <input
                type="text"
                value={newRoomNumber}
                onChange={(e) => setNewRoomNumber(e.target.value)}
                placeholder="e.g. 109, 212"
                className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t.monthlyRentTh}</label>
              <input
                type="number"
                value={newRoomPrice}
                onChange={(e) => setNewRoomPrice(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full text-xs p-2.5 border rounded-lg font-mono focus:ring-1 focus:ring-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-lg text-xs"
            >
              Append Room to Grid Matrix
            </button>

            {statusMsg && (
              <p className="text-[11px] text-indigo-700 bg-indigo-50 p-2.5 rounded border mt-2 font-semibold">
                {statusMsg}
              </p>
            )}
          </form>

          <p className="text-[10px] text-slate-400 leading-normal mt-4 bg-slate-50 p-2.5 rounded border">
            💡 Dynamic Addition Mapped: Adding rooms dynamically updates both the database representation and layout config matrices instantly.
          </p>
        </div>

      </div>

    </div>
  );
}
