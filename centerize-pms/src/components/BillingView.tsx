/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PropertyProject, PropertyRoom, Invoice, InvoiceStatus, UserRole } from '../types';
import { 
  Plus, 
  Search, 
  CreditCard, 
  CheckCircle, 
  Clock, 
  QrCode, 
  Check, 
  TrendingUp, 
  User, 
  FileText, 
  Sparkles,
  Zap,
  Bell,
  CheckCircle2,
  Trash2,
  X,
  FileCheck2,
  Layers,
  ArrowRight
} from 'lucide-react';

interface BillingViewProps {
  currentProject: PropertyProject;
  rooms: PropertyRoom[];
  invoices: Invoice[];
  language: 'th' | 'en';
  userRole: UserRole;
  onAddInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  onUpdateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  onDeleteInvoice: (id: string) => void;
}

export default function BillingView({
  currentProject,
  rooms,
  invoices,
  language,
  userRole,
  onAddInvoice,
  onUpdateInvoiceStatus,
  onDeleteInvoice
}: BillingViewProps) {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  // New Invoice Modal
  const [isCreating, setIsCreating] = useState(false);
  const [targetRoomId, setTargetRoomId] = useState('');
  
  // Dynamic pricing components
  const [baseRentInput, setBaseRentInput] = useState('');
  const [electricityUnits, setElectricityUnits] = useState('24');
  const [waterUnits, setWaterUnits] = useState('5');
  const [billingDesc, setBillingDesc] = useState('');
  const [dueDays, setDueDays] = useState('5');

  // Search/Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InvoiceStatus>('ALL');

  // Webhook reconciliation simulation states
  const [reconcilingId, setReconcilingId] = useState<string | null>(null);
  const [reconcileSuccess, setReconcileSuccess] = useState(false);

  // Thai Baht (THB) currency formatting
  const formatTHB = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const projectRooms = rooms.filter(r => r.projectId === currentProject.id);
  const projectInvoices = invoices.filter(i => i.projectId === currentProject.id);

  // Apply search query filters
  const filteredInvoices = projectInvoices.filter(invoice => {
    const matchesStatus = statusFilter === 'ALL' || invoice.status === statusFilter;
    const matchesSearch = invoice.roomNumber.includes(searchQuery) || 
                          invoice.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          invoice.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Safe selected target invoice
  const activeInvoice = projectInvoices.find(i => i.id === selectedInvoiceId) || filteredInvoices[0];

  // Auto select first invoice on launch or project swap
  React.useEffect(() => {
    if (projectInvoices.length > 0) {
      setSelectedInvoiceId(projectInvoices[0].id);
    } else {
      setSelectedInvoiceId(null);
    }
  }, [currentProject.id, invoices.length]);

  // Compute live billing summary in the modal dialog on changes
  const computedElectricityAmount = (parseFloat(electricityUnits) || 0) * 7;
  const computedWaterAmount = (parseFloat(waterUnits) || 0) * 18;
  const computedBaseRent = parseFloat(baseRentInput) || 0;
  const computedTotalSum = computedBaseRent + computedElectricityAmount + computedWaterAmount;

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRoomId) {
      alert('Please select an occupied target room.');
      return;
    }

    const selectedRoom = rooms.find(r => r.id === targetRoomId);
    if (!selectedRoom) return;

    const todayStr = new Date('2026-05-29').toISOString().split('T')[0];
    const dueDate = new Date('2026-05-29');
    dueDate.setDate(dueDate.getDate() + parseInt(dueDays || '5'));
    const dueStr = dueDate.toISOString().split('T')[0];

    const finalDescription = billingDesc || `ห้องเช่า ${selectedRoom.roomNumber}: ค่าเช่าเดือนพฤษภาคม ฿${computedBaseRent} + ค่าไฟ ${electricityUnits} หน่วย (฿${computedElectricityAmount}) + ค่าน้ำ ${waterUnits} หน่วย (฿${computedWaterAmount})`;

    onAddInvoice({
      projectId: currentProject.id,
      roomId: selectedRoom.id,
      roomNumber: selectedRoom.roomNumber,
      guestName: selectedRoom.guestName || 'Tenant Occupant',
      amount: computedTotalSum,
      issuedDate: todayStr,
      dueDate: dueStr,
      status: 'UNPAID',
      description: finalDescription
    });

    setIsCreating(false);
    setTargetRoomId('');
    setBaseRentInput('');
    setElectricityUnits('24');
    setWaterUnits('5');
    setBillingDesc('');
    
    // Auto select newly created invoice
    setTimeout(() => {
      const refreshedInvoices = invoices.filter(i => i.projectId === currentProject.id);
      if (refreshedInvoices.length > 0) {
        setSelectedInvoiceId(refreshedInvoices[refreshedInvoices.length - 1].id);
      }
    }, 50);
  };

  // Simulated Payment Webhook Trigger
  const triggerAutoReconciliationWebhook = (invoiceId: string) => {
    setReconcilingId(invoiceId);
    setReconcileSuccess(false);

    // Simulate payment webhook receipt
    setTimeout(() => {
      onUpdateInvoiceStatus(invoiceId, 'PAID');
      setReconcilingId(null);
      setReconcileSuccess(true);
      setTimeout(() => setReconcileSuccess(false), 4000);
    }, 1200);
  };

  // PromptPay SVG builder incorporating localized Thailand QR standard
  const renderPromptPayQR = (amount: number, promptpayId: string) => {
    return (
      <div className="w-52 bg-white border border-slate-200 rounded-xl p-3 shadow-md mx-auto flex flex-col items-center gap-2" id="promptpay-qr-box">
        <div className="bg-[#002f56] w-full text-white text-center rounded p-1.5 flex flex-col items-center leading-none">
          <span className="text-[10px] font-black tracking-widest font-sans uppercase">PROMPTPAY QR</span>
          <span className="text-[8px] opacity-80 mt-0.5">THAILAND LOCAL BILLING GATEWAY</span>
        </div>

        {/* Mock visual barcode matrices */}
        <div className="p-2 border rounded-lg bg-slate-50 relative">
          <svg className="w-32 h-32 text-[#002f56]" viewBox="0 0 100 100">
            {/* Corner anchor blocks */}
            <rect x="0" y="0" width="25" height="25" fill="currentColor" rx="2" />
            <rect x="5" y="5" width="15" height="15" fill="white" rx="1" />
            <text x="10" y="16" fill="currentColor" fontSize="10" fontWeight="bold">PP</text>
            
            <rect x="75" y="0" width="25" height="25" fill="currentColor" rx="2" />
            <rect x="80" y="5" width="15" height="15" fill="white" rx="1" />

            <rect x="0" y="75" width="25" height="25" fill="currentColor" rx="2" />
            <rect x="5" y="80" width="15" height="15" fill="white" rx="1" />

            {/* Simulating QR elements noise */}
            <rect x="35" y="10" width="10" height="15" fill="currentColor" />
            <rect x="50" y="5" width="15" height="10" fill="currentColor" />
            <rect x="35" y="35" width="25" height="30" fill="currentColor" opacity="0.85" />
            <rect x="10" y="45" width="15" height="10" fill="currentColor" />
            <rect x="70" y="40" width="20" height="40" fill="currentColor" opacity="0.9" />
            <rect x="40" y="75" width="20" height="15" fill="currentColor" />
            
            {/* Embed small center logo */}
            <circle cx="50" cy="50" r="12" fill="white" stroke="#002f56" strokeWidth="2" />
            <text x="50" y="53" textAnchor="middle" fill="#002f56" fontSize="8" fontWeight="black">฿</text>
          </svg>
        </div>

        <div className="text-center font-mono space-y-0.5">
          <p className="text-[8px] text-slate-400 font-bold uppercase">SECURED EMVCO MERCHANT ID</p>
          <p className="text-xs font-bold text-slate-800">{promptpayId || '081-456-7890'}</p>
          <div className="bg-slate-100 text-[#002f56] px-2.5 py-1 rounded-md mt-1 text-[11px] font-black">
            {formatTHB(amount)}
          </div>
        </div>
      </div>
    );
  };

  const LANG_DICT = {
    th: {
      billingTitle: 'สรุปการเรียกเก็บเงินประเดือนและการชำระเงิน',
      issueBillBtn: '📝 นำส่งใบแจ้งเบี้ยใหม่ (End of Month)',
      invoiceListHeader: 'รายการใบชำระรายเดือนทั้งหมด',
      searchHolder: 'ค้นหาเลขที่ห้อง หรือชื่อผู้เช่า...',
      totalPend: 'ยอดรอชำระรวม:',
      issueDate: 'วันที่บันทึก:',
      dueDate: 'วันที่นัดจ่าย:',
      statusTh: 'สถานะ:',
      particulars: 'รายการค่าบริการสะสมรายเดือน',
      baseRentLabel: 'ค่าเช่าห้องพักเบื้องต้น:',
      waterLabel: 'ค่าน้ำประปาประจำหน่วยและราคาต่อหน่่วย (18฿):',
      elecLabel: 'ค่าไฟฟ้าประจำหน่วยและราคาต่อหน่วย (7฿):',
      descLabel: 'บันทึกใบรายงานเก็บเงิน:',
      btnTriggerWebhook: '⚡ ตรวจรับยอดผ่าน Webhooks อัตโนมัติ (Opn)',
      webhookSecured: 'ใบเสร็จรับเงินออกโดยระบบอัตโนมัติ',
      signatureLabel: 'ลายเซ็นดิจิทัลเข้ารหัสสำเร็จ OCR SDK',
      overdueWarning: 'ค้างจ่ายเกิน 2 วัน',
      reconcilingText: 'กำลังดำเนินงานการสื่อสารเชื่อม Webhook...',
      receiptsTitle: 'ข้อมูลสรุปดิจิทัลใบเสร็จรับเงิน (Digital Receipt)',
      paidBadge: 'ชำระเงินเรียบร้อยแล้ว'
    },
    en: {
      billingTitle: 'End-of-Month Billing Registry & Reconciliation',
      issueBillBtn: '📝 New End-of-Month Invoice',
      invoiceListHeader: 'All Invoices Ledger',
      searchHolder: 'Search Room or Tenant...',
      totalPend: 'Cumulative Pending Total:',
      issueDate: 'Issue date:',
      dueDate: 'Due date:',
      statusTh: 'Status:',
      particulars: 'Consolidated Billing Particulars',
      baseRentLabel: 'Base Rent Tier:',
      waterLabel: 'Water Meter (Rate: ฿18/Unit):',
      elecLabel: 'Electricity Meter (Rate: ฿7/Unit):',
      descLabel: 'Ledger Description Memo:',
      btnTriggerWebhook: '⚡ Trigger Opn WebSocket Payment Gateway Webhook',
      webhookSecured: 'Digitally authenticated transactions secured',
      signatureLabel: 'Inter-Gateway Digital Verification',
      overdueWarning: 'Payment overdue warning',
      reconcilingText: 'Verifying with payment gateway webhook...',
      receiptsTitle: 'Transaction Success Digital Receipt',
      paidBadge: 'Settled & Reconciled'
    }
  };

  const t = language === 'th' ? LANG_DICT.th : LANG_DICT.en;

  const unpaidInvoices = projectInvoices.filter(i => i.status !== 'PAID');
  const outstandingSum = unpaidInvoices.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6 text-left" id="billing-view-workspace">
      
      {/* Title Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="billing-brand-caption">
        <div>
          <h3 className="font-extrabold text-[#9C492C] text-lg tracking-tight">🏢 {t.billingTitle}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'th' ? 'ควบคุมบัญชีรายรับ จัดเก็บรายเดือนด้วย QR Code และตรวจสอบความถูกต้องผ่าน Gateway Webhooks แบบทันที' : 'Monitor room charges ledger, generate PromptPay barcode, and check transaction webhook confirmations live.'}
          </p>
        </div>

        {userRole !== 'TECHNICIAN' && (
          <button
            onClick={() => setIsCreating(true)}
            className="bg-slate-900 border hover:bg-slate-800 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-sm shrink-0"
            id="btn-billing-issue-invoice"
          >
            <Plus className="w-4 h-4 text-[#EB8E6E]" />
            <span>{t.issueBillBtn}</span>
          </button>
        )}
      </div>

      {/* Main double column screen layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="billing-workspace-grid">
        
        {/* Left Column: List view of project invoices */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4" id="invoices-column-list">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b pb-3.5">
            <h4 className="font-bold text-slate-800 text-sm">{t.invoiceListHeader} ({filteredInvoices.length})</h4>
            
            <div className="flex bg-slate-100 p-1 rounded-lg gap-0.5 border" id="billing-status-filters">
              {(['ALL', 'UNPAID', 'OVERDUE', 'PAID'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`py-1 px-2.5 rounded-md text-[9px] font-black cursor-pointer uppercase ${
                    statusFilter === f 
                      ? 'bg-slate-900 text-white shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  id={`billing-filter-tab-${f}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="relative" id="search-invoice-box">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder={t.searchHolder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs p-3.5 pl-9 border rounded-xl bg-slate-50 focus:bg-white focus:outline-slate-800 focus:ring-0 leading-normal"
              id="search-invoice-input"
            />
          </div>

          {/* Scrolling invoice listing pane */}
          <div className="divide-y max-h-[440px] overflow-y-auto space-y-0.5 pr-1" id="invoices-list-scroll">
            {filteredInvoices.map(invoice => {
              const active = activeInvoice?.id === invoice.id;
              const isPaid = invoice.status === 'PAID';
              const isOverdue = invoice.status === 'OVERDUE';

              return (
                <button
                  key={invoice.id}
                  onClick={() => setSelectedInvoiceId(invoice.id)}
                  id={`invoice-item-btn-${invoice.id}`}
                  className={`w-full text-left p-3.5 rounded-xl transition duration-150 flex justify-between items-center border group ${
                    active 
                      ? 'border-slate-800 bg-slate-50' 
                      : 'border-slate-100 bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-1 block max-w-[70%]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono bg-slate-100 text-slate-800 py-0.5 px-2 rounded-md font-bold text-xs" id={`invoice-room-${invoice.id}`}>
                        Room {invoice.roomNumber}
                      </span>
                      <span 
                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${
                          isPaid 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : isOverdue 
                            ? 'bg-rose-100 text-rose-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}
                        id={`invoice-status-${invoice.id}`}
                      >
                        {invoice.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-800 font-extrabold truncate md:max-w-xs">{invoice.guestName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">Issued {invoice.issuedDate} • due {invoice.dueDate}</p>
                  </div>

                  <div className="text-right flex flex-col justify-between items-end gap-1 shrink-0">
                    <span className="text-xs font-black font-mono text-slate-900 leading-none">{formatTHB(invoice.amount)}</span>
                    <span className="text-[9px] font-bold text-slate-400 font-sans tracking-wide uppercase transition opacity-0 group-hover:opacity-100 mr-1">
                      Check Recipient &rarr;
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredInvoices.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-xs italic">
                No invoices found on current project filters.
              </div>
            )}
          </div>

          <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border flex justify-between items-center mt-3 text-xs">
            <span className="font-semibold text-slate-400">{t.totalPend}</span>
            <span className="font-black text-sm text-[#EB8E6E] font-mono">{formatTHB(outstandingSum)}</span>
          </div>

        </div>

        {/* Right Column: Detailed PromptPay QR & Webhook Auto Reconciliation Center */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6" id="invoice-details-column">
          
          {activeInvoice ? (
            <div className="space-y-6" id="active-invoice-dossier">
              
              {/* Header and overview billing details */}
              <div className="border-b pb-4 flex justify-between items-start flex-wrap gap-3">
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2">
                    <h5 className="font-mono font-black text-sm text-slate-800">{activeInvoice.id}</h5>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                      activeInvoice.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {activeInvoice.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Issued for Room {activeInvoice.roomNumber} ({activeInvoice.guestName})</p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-400 block uppercase font-sans">GRAND AMOUNT</span>
                  <span className="text-lg font-black font-mono text-slate-900 leading-none">{formatTHB(activeInvoice.amount)}</span>
                </div>
              </div>

              {/* Localization detailed invoice particulars */}
              <div className="p-4 bg-slate-50/50 rounded-xl border space-y-3">
                <p className="text-xs font-bold text-slate-700 pb-1.5 border-b border-slate-200 flex items-center gap-1">
                  <FileText className="w-4 h-4 text-[#D0643E]" />
                  <span>{t.particulars}</span>
                </p>

                <div className="space-y-2 text-xs font-medium text-slate-600 font-mono">
                  <div className="flex justify-between">
                    <span>Base monthly rent (ค่าเช่า):</span>
                    <span className="text-slate-800 font-bold">{formatTHB(currentProject.basePrice)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>{t.elecLabel}</span>
                    <span className="text-slate-800 font-bold">฿7 / Unit</span>
                  </div>

                  <div className="flex justify-between">
                    <span>{t.waterLabel}</span>
                    <span className="text-slate-800 font-bold">฿18 / Unit</span>
                  </div>

                  <div className="pt-2 border-t flex justify-between font-bold text-slate-900 text-sm">
                    <span className="font-sans">Grand Total:</span>
                    <span>{formatTHB(activeInvoice.amount)}</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border text-[11px] text-slate-500 font-medium font-sans leading-relaxed mt-2">
                  <span className="font-bold text-slate-850 block mb-0.5">{t.descLabel}</span>
                  {activeInvoice.description}
                </div>
              </div>

              {/* PromptPay Generation & simulated webhook automation */}
              {activeInvoice.status !== 'PAID' ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center border p-5 rounded-2xl bg-indigo-50/20 border-indigo-150">
                  
                  {/* Promptpay QR block */}
                  <div className="md:col-span-5">
                    {renderPromptPayQR(activeInvoice.amount, currentProject.recipient.promptpayId)}
                  </div>

                  {/* Webhook simulate controls */}
                  <div className="md:col-span-7 space-y-4 text-left">
                    <div>
                      <h6 className="font-bold text-xs text-indigo-950 flex items-center gap-1.5 uppercase">
                        <QrCode className="w-4 h-4 text-indigo-700 shrink-0" />
                        <span>Dynamic QR Billing Prevention</span>
                      </h6>
                      <p className="text-[11px] text-slate-500 mt-1 leading-normal leading-relaxed">
                        Tenants pay this exact QR amount using local Thai mobile banking. Our payment gateway webhook captures the payment and settles the invoice instantly to prevent ledger entry mismatch errors.
                      </p>
                    </div>

                    <button
                      onClick={() => triggerAutoReconciliationWebhook(activeInvoice.id)}
                      disabled={!!reconcilingId}
                      className="w-full bg-[#002f56] hover:bg-[#00203a] text-white font-extrabold py-3 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                      id="btn-trigger-reconciliation-webhook"
                    >
                      {reconcilingId === activeInvoice.id ? (
                        <>
                          <RefreshCwIcon className="w-4 h-4 animate-spin text-[#EB8E6E]" />
                          <span>{t.reconcilingText}</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 text-[#EB8E6E]" />
                          <span>{t.btnTriggerWebhook}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-150 p-5 rounded-2xl text-center flex flex-col items-center gap-3 animate-none" id="digital-receipt-panel-comply">
                  <span className="p-3 bg-emerald-100 text-emerald-700 rounded-full leading-none shrink-0 border border-emerald-250">
                    <FileCheck2 className="w-8 h-8 shrink-0" />
                  </span>

                  <div>
                    <h5 className="text-sm font-extrabold text-emerald-950 uppercase">{t.receiptsTitle}</h5>
                    <p className="text-xs text-emerald-700 mt-1 max-w-sm mx-auto leading-relaxed font-medium">
                      ✓ {t.webhookSecured}. Payment verified and closed instantly. No manual slip verification was required from the admin.
                    </p>
                  </div>

                  {/* Receipt token print details */}
                  <div className="w-full max-w-md bg-white p-4 rounded-xl border border-emerald-150 text-[10px] text-slate-500 text-left font-mono leading-relaxed space-y-1">
                    <div className="text-slate-800 font-extrabold mb-1.5 uppercase tracking-wider border-b pb-1 flex justify-between">
                      <span>🔒 SECURE METADATA</span>
                      <span>{t.paidBadge}</span>
                    </div>
                    <div className="flex justify-between"><span>RECEIVER GATEWAY:</span> <span className="font-bold text-slate-700">OPN_HTTPS_RECON</span></div>
                    <div className="flex justify-between"><span>WEBHOOK EVENT CODE:</span> <span className="font-bold text-slate-700">charge.success.reconciled_9w9a</span></div>
                    <div className="flex justify-between"><span>RECON AUTO FINAL TIMESTAMP:</span> <span className="font-bold text-slate-700">2026-05-29 12:45:00 UTC</span></div>
                    <div className="flex justify-between"><span>ALGORITHM SIGNATURE:</span> <span className="font-bold text-slate-700">HMAC-SHA256::RSA2048_CERT</span></div>
                  </div>
                </div>
              )}

              {reconcileSuccess && (
                <div className="bg-emerald-600 text-white text-xs p-3 rounded-xl shadow-md font-bold text-center flex items-center justify-center gap-1.5" id="reconciliation-toast-overlay">
                  <CheckCircle2 className="w-4 h-4 text-[#FDF5F3] shrink-0 animate-ping" />
                  <span>Real-time webhook payment detected! Status synced.</span>
                </div>
              )}

              {/* Delete Ledger log option */}
              {userRole === 'OWNER' && (
                <div className="pt-3 border-t flex justify-end">
                  <button
                    onClick={() => {
                      if (confirm(`⚠️ Erase ledger receipt log "${activeInvoice.id}"? This modifies total property balance parameters.`)) {
                        onDeleteInvoice(activeInvoice.id);
                        setSelectedInvoiceId(null);
                      }
                    }}
                    className="text-slate-400 hover:text-red-500 font-semibold text-xs flex items-center gap-1 py-1.5 px-3 rounded-lg hover:bg-slate-50 transition"
                    id={`btn-delete-receipt-ledger-${activeInvoice.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Record Ledger</span>
                  </button>
                </div>
              )}

            </div>
          ) : (
            <div className="text-center py-24 text-slate-400 text-xs italic">
              Select or check an invoice on the left ledger listing to check PromptPay details or run automatic webhook reconciliations.
            </div>
          )}
        </div>

      </div>

      {/* CREATE CUSTOM INVOICE MODAL (MANUAL OVERLAY WITH METER CALCULATORS) */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-55 p-4" id="manual-invoice-generator-modal">
          <form onSubmit={handleCreateInvoiceSubmit} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-105 space-y-4 text-left">
            
            <div className="border-b pb-3 flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-[#9C492C] text-base">Issue End-of-Month Invoice Receipt</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Enter active occupied room meter charges dynamically to compute final THB.</p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsCreating(false)} 
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Room selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">TARGET OCCUPIED ROOM</label>
              <select
                required
                value={targetRoomId}
                onChange={(e) => {
                  setTargetRoomId(e.target.value);
                  const roomObj = rooms.find(r => r.id === e.target.value);
                  if (roomObj) {
                    setBaseRentInput(roomObj.monthlyRent.toString());
                  }
                }}
                className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800"
              >
                <option value="">-- Choose active room --</option>
                {projectRooms.filter(r => r.guestName).map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} ({r.guestName})
                  </option>
                ))}
              </select>
            </div>

            {/* Utilities calculations meters */}
            <div className="grid grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border">
              <div className="col-span-3 text-slate-800 font-bold text-[11px] border-b pb-1">METERED BILLINGS & UTILITY ESTIMATIONS</div>
              
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Base Room Rent (฿)</label>
                <input
                  type="number"
                  required
                  value={baseRentInput}
                  onChange={(e) => setBaseRentInput(e.target.value)}
                  className="w-full text-xs p-2 bg-white border rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Elec Units (Rate: ฿7)</label>
                <input
                  type="number"
                  value={electricityUnits}
                  onChange={(e) => setElectricityUnits(e.target.value)}
                  className="w-full text-xs p-2 bg-white border rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Water Units (Rate: ฿18)</label>
                <input
                  type="number"
                  value={waterUnits}
                  onChange={(e) => setWaterUnits(e.target.value)}
                  className="w-full text-xs p-2 bg-white border rounded font-mono"
                />
              </div>

              <div className="col-span-3 pt-2 text-[11px] font-mono text-emerald-800 font-extrabold flex justify-between items-center bg-emerald-50 p-2 rounded border border-emerald-100">
                <span>Total formula: Rent ({baseRentInput || 0}) + Elec ({(parseFloat(electricityUnits) || 0) * 7}) + Water ({(parseFloat(waterUnits) || 0) * 18})</span>
                <span className="text-sm">Sum: {formatTHB(computedTotalSum)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">DUE DATE TERM (DAYS)</label>
                <input
                  type="number"
                  value={dueDays}
                  onChange={(e) => setDueDays(e.target.value)}
                  className="w-full text-xs p-2.5 border rounded-lg font-mono focus:ring-1 focus:ring-slate-850"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">LEST RECORD MEMO</label>
                <input
                  type="text"
                  placeholder="Leave empty for auto-generated layout"
                  value={billingDesc}
                  onChange={(e) => setBillingDesc(e.target.value)}
                  className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-850"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="text-xs font-bold text-slate-500 hover:bg-slate-100 py-2 px-4 rounded-xl border"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="text-xs font-extrabold text-white py-2 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <span>Generate Invoice & Sync QR</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}

function RefreshCwIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      {...props}
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}
