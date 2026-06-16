/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PropertyProject, PropertyRoom, Invoice, MaintenanceRequest } from '../types';
import { 
  Building, 
  Users, 
  CreditCard, 
  AlertTriangle, 
  Wrench, 
  Clock, 
  CheckCircle2, 
  ShieldAlert,
  ArrowUpRight,
  TrendingUp,
  Sliders,
  Bell
} from 'lucide-react';

interface DashboardViewProps {
  projects: PropertyProject[];
  rooms: PropertyRoom[];
  invoices: Invoice[];
  maintenance: MaintenanceRequest[];
  currentProject: PropertyProject;
  setCurrentProject: (proj: PropertyProject) => void;
  onNavigate: (tab: 'grid' | 'heartbeat' | 'metrics' | 'jaeger' | 'spec' | 'rooms' | 'billing' | 'maintenance' | 'settings') => void;
  // Simulations helper to populate state
  onQuickSimulate: (type: 'CHECKIN' | 'BILL' | 'MAINTENANCE_LOG') => void;
}

export default function DashboardView({
  projects,
  rooms,
  invoices,
  maintenance,
  currentProject,
  setCurrentProject,
  onNavigate,
  onQuickSimulate
}: DashboardViewProps) {
  // Format Thai Baht Currency
  const formatTHB = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Calculations for current project
  const projectRooms = rooms.filter(r => r.projectId === currentProject.id);
  const totalRooms = projectRooms.length;
  const occupiedRooms = projectRooms.filter(r => r.status === 'OCCUPIED' || r.status === 'PENDING_PAYMENT' || r.status === 'CLEANING').length;
  const cleaningRooms = projectRooms.filter(r => r.status === 'CLEANING').length;
  const maintenanceRooms = projectRooms.filter(r => r.status === 'MAINTENANCE_REQUIRED').length;
  const vacantRooms = projectRooms.filter(r => r.status === 'AVAILABLE' || r.status === 'RESERVED').length;

  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  // Invoice calculations
  const projectInvoices = invoices.filter(i => i.projectId === currentProject.id);
  const unpaidInvoices = projectInvoices.filter(i => i.status === 'UNPAID');
  const overdueInvoices = projectInvoices.filter(i => i.status === 'OVERDUE');
  const totalPendingAmount = unpaidInvoices.reduce((acc, current) => acc + current.amount, 0) + 
                            overdueInvoices.reduce((acc, current) => acc + current.amount, 0);

  // Maintenance notifications logic and calculations (Admin SLA Warning within 2 days of report)
  // Simulated Current Date is May 29, 2026.
  const SIMULATED_TODAY = new Date('2026-05-29');

  const getDaysDifference = (reportedAtStr: string) => {
    const rDate = new Date(reportedAtStr);
    const diffTime = Math.abs(SIMULATED_TODAY.getTime() - rDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const projectMaintenance = maintenance.filter(m => m.projectId === currentProject.id);
  const pendingOrProgressMaintenance = projectMaintenance.filter(m => m.status !== 'RESOLVED');

  // Filters issues reported specifically within 2 days (<= 2 days ago)
  const slaAlertIssues = pendingOrProgressMaintenance.filter(m => {
    const days = getDaysDifference(m.reportedAt);
    return days <= 2;
  });

  return (
    <div className="space-y-6" id="dashboard-view-container">
      {/* Dynamic Style variables wrapper */}
      <div 
        className="p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all"
        style={{ 
          backgroundColor: currentProject.backgroundColor, 
          borderColor: currentProject.secondaryColor,
          color: currentProject.textColor
        }}
        id="dashboard-hero-panel"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl shadow-md flex items-center justify-center text-3xl bg-white/70" id="project-logo-badge">
            {currentProject.logoEmoji || '🏢'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight">{currentProject.name} Dashboard</h2>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: currentProject.secondaryColor, color: currentProject.textColor }}>
                ACTIVE
              </span>
            </div>
            <p className="text-xs opacity-80 mt-1 max-w-xl">
              {currentProject.address || 'No Address configured.'} • Phone: {currentProject.phone || 'N/A'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0" id="project-switch-selector">
          <span className="text-xs font-semibold opacity-80">Select Project:</span>
          <select
            value={currentProject.id}
            onChange={(e) => {
              const selected = projects.find(p => p.id === e.target.value);
              if (selected) setCurrentProject(selected);
            }}
            className="rounded-lg p-2 text-xs border bg-white focus:outline-none font-semibold"
            style={{ borderColor: currentProject.secondaryColor, color: currentProject.textColor }}
            id="current-project-dropdown"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SLA Alert Bar for Administration */}
      {slaAlertIssues.length > 0 && (
        <div id="sla-alert-banner" className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 text-red-800 shadow-sm animate-none">
          <ShieldAlert className="w-5 h-5 text-red-650 shrink-0 mt-0.5 animate-pulse" />
          <div className="flex-1">
            <h5 className="font-bold text-sm tracking-tight flex items-center gap-2">
              🚨 Critical Admin SLA Notifications ({slaAlertIssues.length} Pending)
            </h5>
            <p className="text-xs text-red-700/90 mt-1">
              Thai law and building standards require administrator notification and processing of reported issues within 2 days of logging. The following demands immediate scheduling:
            </p>
            <div className="mt-2.5 space-y-2">
              {slaAlertIssues.map(issue => {
                const days = getDaysDifference(issue.reportedAt);
                return (
                  <div key={issue.id} className="bg-white/80 border border-red-200 p-2.5 rounded-lg text-xs flex justify-between items-center text-slate-800">
                    <div>
                      <span className="font-bold font-mono bg-red-100 text-red-800 px-1.5 py-0.5 rounded mr-2">
                        {issue.roomNumber}
                      </span>
                      <span className="font-semibold text-slate-800">{issue.title}</span> – <span className="text-slate-500">Reported {days} day(s) ago ({issue.reportedAt})</span>
                    </div>
                    <button 
                      onClick={() => onNavigate('maintenance')}
                      className="text-[10px] font-bold text-indigo-700 hover:underline uppercase tracking-wider"
                    >
                      Audit Request &rarr;
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="kpi-grid-dashboard">
        {/* Occupancy Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between" id="kpi-occupancy">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Occupancy Rate</span>
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 font-mono">{occupancyRate}%</span>
              <span className="text-xs text-slate-500">({occupiedRooms}/{totalRooms} Rooms)</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${occupancyRate}%`, backgroundColor: currentProject.primaryColor }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 font-mono">
              <span className="text-emerald-600 font-semibold">{occupiedRooms} Occupied</span>
              <span>{vacantRooms} Vacant</span>
            </div>
          </div>
        </div>

        {/* Pending Payout Collection */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between" id="kpi-billing">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Unresolved Invoices</span>
              <span className="p-1.5 rounded-lg bg-orange-50 text-orange-600">
                <CreditCard className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 font-mono tracking-tight select-all">
                {formatTHB(totalPendingAmount)}
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-[10px] text-slate-500 font-mono">
              Count: {unpaidInvoices.length + overdueInvoices.length} outstanding
            </span>
            <button 
              onClick={() => onNavigate('billing')}
              className="text-[10px] font-bold text-slate-700 hover:text-slate-900 flex items-center gap-0.5"
            >
              <span>View Invoices</span> <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Maintenance Requests */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between" id="kpi-maintenance">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Maintenance Queue</span>
              <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                <Wrench className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 font-mono">{pendingOrProgressMaintenance.length}</span>
              <span className="text-xs text-slate-550 font-sans">active issues</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-[10px] text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded font-bold">
              {slaAlertIssues.length} Trigger SLA Alert
            </span>
            <button 
              onClick={() => onNavigate('maintenance')}
              className="text-[10px] font-bold text-slate-700 hover:text-slate-900 flex items-center gap-0.5"
            >
              <span>Manage</span> <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Simulated Time & Sandbox Controllers */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between" id="kpi-simulation">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">System Calendar</span>
              <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <div className="text-sm font-bold text-slate-800 font-mono">
              2026-05-29 (Simulated)
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
              All SLA calculations are dynamic to the current tenant date environment standard.
            </p>
          </div>
          <div className="mt-3 flex gap-1.5" id="sim-dashboard-btns">
            <button
              onClick={() => onQuickSimulate('MAINTENANCE_LOG')}
              className="flex-1 bg-slate-100 hover:bg-slate-200/80 active:bg-slate-200 text-slate-700 text-[10px] py-1 rounded font-semibold transition"
              id="btn-trigger-broken-sink"
            >
              + Add Repair Log
            </button>
            <button
              onClick={() => onQuickSimulate('BILL')}
              className="flex-1 bg-slate-100 hover:bg-slate-200/80 active:bg-slate-200 text-slate-700 text-[10px] py-1 rounded font-semibold transition"
              id="btn-simulate-monthly-rent"
            >
              + Gen Invoice
            </button>
          </div>
        </div>
      </div>

      {/* Detailed Side-by-Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-detail-columns">
        
        {/* Room Occupancy Visual Matrix Breakdown */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm" id="matrix-overview-dashboard">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4" id="matrix-dash-hdr">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-slate-700" />
              <h4 className="font-bold text-slate-800 text-sm">Room Occupancy Block Allocation</h4>
            </div>
            <button 
              onClick={() => onNavigate('rooms')}
              className="text-xs font-bold text-indigo-600 hover:underline uppercase tracking-wider"
            >
              Go to Room Allocations &rarr;
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2" id="dash-matrix-grid">
            {projectRooms.slice(0, 15).map(room => (
              <div 
                key={room.id}
                id={`dash-room-${room.id}`}
                className="aspect-video border rounded-lg p-2.5 flex flex-col justify-between transition hover:shadow-xs text-left"
                style={{ 
                  backgroundColor: room.status === 'OCCUPIED' || room.status === 'PENDING_PAYMENT' ? `${currentProject.secondaryColor}15` : '#f8fafc',
                  borderColor: room.status === 'OCCUPIED' || room.status === 'PENDING_PAYMENT' ? currentProject.secondaryColor : '#e2e8f0'
                }}
              >
                <div className="flex justify-between items-center w-full">
                  <span className="font-mono font-bold text-xs text-slate-800">{room.roomNumber}</span>
                  <div 
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ 
                      backgroundColor: room.status === 'OCCUPIED' || room.status === 'PENDING_PAYMENT'
                        ? currentProject.primaryColor 
                        : room.status === 'MAINTENANCE_REQUIRED' 
                        ? '#ef4444' 
                        : room.status === 'CLEANING' 
                        ? '#3b82f6' 
                        : room.status === 'RESERVED'
                        ? '#8b5cf6'
                        : '#10b981' 
                    }}
                  />
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-medium font-sans">
                    {room.status === 'OCCUPIED' ? (room.guestName ? `${room.guestName.split(' ')[0]}` : 'Occupied') : room.status.toLowerCase()}
                  </span>
                </div>
              </div>
            ))}
            {projectRooms.length === 0 && (
              <div className="col-span-5 text-center py-10 text-slate-400 text-xs" id="no-rooms-to-render">
                No rooms configured for this project. Head to Settings or Rooms menu to append rooms list.
              </div>
            )}
          </div>
        </div>

        {/* Contact and Payment details quick check */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between" id="recipient-quick-info">
          <div>
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Sliders className="w-4 h-4 text-slate-550" />
                <span>Recipient & Gateway Rules</span>
              </h4>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700" id="recipient-details-box">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="block text-[10px] uppercase text-slate-400 font-semibold tracking-wider font-mono">PROMPTPAY BANK RECEIVER</span>
                <span className="block font-bold mt-1 text-slate-800 text-xs select-all">
                  {currentProject.recipient.name || 'Not Configured'}
                </span>
                <span className="block text-slate-500 text-[11px] mt-0.5">
                  {currentProject.recipient.bankName} Account: {currentProject.recipient.accountNumber}
                </span>
                <p className="text-[10px] text-slate-400 font-mono mt-1 leading-snug">
                  Configured PromptPay: <strong>{currentProject.recipient.promptpayId || 'N/A'}</strong>
                </p>
              </div>

              <div className="flex gap-2 text-[11px] leading-relaxed text-slate-500 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Dynamic QR Code Ready:</strong> Generating PromptPay payloads using EMVCo specifications natively inside invoice view. No manual ledger needed.
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => onNavigate('settings')}
            className="w-full text-center py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-200/90 text-slate-700 font-semibold rounded-lg text-xs mt-4 transition"
            id="btn-goto-settings-shortcut"
          >
            Modify Gateway & Receiver Config &rarr;
          </button>
        </div>

      </div>
    </div>
  );
}
