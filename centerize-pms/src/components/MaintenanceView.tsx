/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PropertyProject, PropertyRoom, MaintenanceRequest } from '../types';
import { 
  Building, 
  Wrench, 
  Info, 
  Plus, 
  Check, 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  CheckCircle,
  HelpCircle,
  TrendingDown,
  ChevronRight,
  User,
  Trash2
} from 'lucide-react';

interface MaintenanceViewProps {
  currentProject: PropertyProject;
  rooms: PropertyRoom[];
  maintenance: MaintenanceRequest[];
  onAddMaintenance: (m: Omit<MaintenanceRequest, 'id'>) => void;
  onUpdateMaintenanceStatus: (id: string, status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED') => void;
  onDeleteMaintenance: (id: string) => void;
}

export default function MaintenanceView({
  currentProject,
  rooms,
  maintenance,
  onAddMaintenance,
  onUpdateMaintenanceStatus,
  onDeleteMaintenance
}: MaintenanceViewProps) {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');
  
  // Create New Request State
  const [targetRoomId, setTargetRoomId] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDesc, setIssueDesc] = useState('');
  const [reportedDate, setReportedDate] = useState('2026-05-29'); // Simulated Today
  const [isAdding, setIsAdding] = useState(false);

  // Simulated Current Date is May 29, 2026.
  const SIMULATED_TODAY = new Date('2026-05-29');

  const getDaysDifference = (reportedAtStr: string) => {
    const rDate = new Date(reportedAtStr);
    const diffTime = Math.abs(SIMULATED_TODAY.getTime() - rDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const projectRooms = rooms.filter(r => r.projectId === currentProject.id);
  const projectMaintenance = maintenance.filter(m => m.projectId === currentProject.id);

  // Filtered listing
  const filteredMaintenance = projectMaintenance.filter(m => {
    if (filter === 'ALL') return true;
    return m.status === filter;
  });

  const handleAddNewMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRoomId || !issueTitle.trim()) {
      alert('Please fill out the room number and maintenance title.');
      return;
    }

    const selectedRoom = rooms.find(r => r.id === targetRoomId);
    if (!selectedRoom) return;

    onAddMaintenance({
      projectId: currentProject.id,
      roomId: selectedRoom.id,
      roomNumber: selectedRoom.roomNumber,
      title: issueTitle.trim(),
      description: issueDesc.trim() || 'No additional details provided by tenant.',
      status: 'PENDING',
      reportedAt: reportedDate
    });

    // Reset state
    setTargetRoomId('');
    setIssueTitle('');
    setIssueDesc('');
    setReportedDate('2026-05-29');
    setIsAdding(false);
  };

  return (
    <div className="space-y-6" id="maintenance-view-container">

      {/* Admin SLA Timing Banner */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl flex items-start gap-3 text-amber-900 shadow-sm" id="sla-regulation-disclosure">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-left font-sans">
          <h4 className="font-bold text-sm tracking-tight">SLA Directive: 48-Hour Admin Alerts (<i className="font-serif">No More Than 2 Days</i>)</h4>
          <p className="text-xs text-amber-850 mt-1 leading-relaxed">
            Administrators must review and handle reported issues within <strong>2 days</strong> after a maintenance issue is logged.
            Unresolved incidents logged ≤ 2 days ago are tagged with a <span className="text-red-700 font-extrabold bg-red-100 px-1 py-0.5 rounded text-[10px]">⏰ PRIORITY REPAIR SLA</span> indicator banner dynamically below to prevent any notification breaches.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-xs" id="maintenance-actions-row">
        {/* Filters */}
        <div className="flex gap-2.5 overflow-x-auto w-full md:w-auto" id="maintenance-filter-tabs">
          {(['ALL', 'PENDING', 'IN_PROGRESS', 'RESOLVED'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold transition shrink-0 ${
                filter === tab
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              id={`maint-tab-${tab}`}
            >
              {tab === 'ALL' ? 'All Incidents' : tab}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition flex items-center gap-1.5 shrink-0"
          id="btn-open-request-logger"
        >
          <Plus className="w-4 h-4" /> Log Tenant Maintenance Issue
        </button>
      </div>

      {/* Main Grid: list of issues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" id="maintenance-list-grid">
        {filteredMaintenance.map((issue) => {
          const daysAgo = getDaysDifference(issue.reportedAt);
          const needsSLAWarning = issue.status !== 'RESOLVED' && daysAgo <= 2;

          return (
            <div 
              key={issue.id}
              className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between transition text-left ${
                needsSLAWarning ? 'ring-2 ring-red-300 border-red-300 bg-red-50/20' : 'border-slate-200'
              }`}
              id={`maintenance-card-${issue.id}`}
            >
              <div>
                {/* SLA alert banner badge */}
                {needsSLAWarning && (
                  <div className="bg-red-100 text-red-800 font-bold text-[10px] uppercase px-2.5 py-1 rounded-md tracking-wider flex items-center gap-1.5 mb-3 w-fit" id={`sla-alert-badge-${issue.id}`}>
                    <AlertTriangle className="w-3.5 h-3.5 text-red-700 animate-pulse" />
                    <span>🚨 SLA Warning: Reported {daysAgo} day(s) ago (Review Immediately)</span>
                  </div>
                )}

                <div className="flex justify-between items-start mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold px-2 py-0.5 bg-slate-100 text-slate-800 rounded">
                      Room {issue.roomNumber}
                    </span>
                    <h4 className="font-bold text-slate-850 text-sm leading-tight">
                      {issue.title}
                    </h4>
                  </div>

                  <span 
                    className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded`}
                    style={{
                      backgroundColor: issue.status === 'RESOLVED' 
                        ? '#d1fae5' 
                        : issue.status === 'IN_PROGRESS' 
                        ? '#dbeafe' 
                        : '#fee2e2',
                      color: issue.status === 'RESOLVED' 
                        ? '#065f46' 
                        : issue.status === 'IN_PROGRESS' 
                        ? '#1e40af' 
                        : '#991b1b'
                    }}
                  >
                    {issue.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  {issue.description}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                <span className="text-slate-400 font-mono text-[11px] font-medium flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Filed: {issue.reportedAt} ({daysAgo} day(s) ago)
                </span>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {issue.status !== 'RESOLVED' && (
                    <div className="flex gap-1" id="maint-actions-selection">
                      <button
                        onClick={() => onUpdateMaintenanceStatus(issue.id, 'IN_PROGRESS')}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1 rounded text-[10px] transition"
                        id={`btn-maint-progress-${issue.id}`}
                      >
                        Start Repair
                      </button>
                      <button
                        onClick={() => onUpdateMaintenanceStatus(issue.id, 'RESOLVED')}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded text-[10px] transition"
                        id={`btn-maint-resolve-${issue.id}`}
                      >
                        Mark Fixed
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      if (confirm('Delete this maintenance log permanently?')) {
                        onDeleteMaintenance(issue.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    id={`btn-maint-delete-${issue.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredMaintenance.length === 0 && (
          <div className="col-span-1 lg:col-span-2 text-center py-16 text-slate-400 text-xs italic bg-white rounded-2xl border" id="maint-empty-state">
            No active maintenance incidents filed with these system statuses. Use "Log Tenant Maintenance Issue" button to file repair reports dynamically.
          </div>
        )}
      </div>

      {/* SLA Simulation test generator controller */}
      <div className="bg-slate-50 border border-slate-250 p-5 rounded-2xl text-left" id="sla-test-panel">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <Wrench className="w-4 h-4 text-slate-700" />
          <span>Interactive Maintenance Notification Tester Checklist</span>
        </h4>
        <p className="text-xs text-slate-500 mt-1">
          Verify compliance of the "2 days SLA review" warning logic instantly by logging pre-dated sandbox issues below:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4" id="sim-maint-predated-btns">
          <button
            onClick={() => {
              const targetRoom = projectRooms[0] || rooms[0];
              onAddMaintenance({
                projectId: currentProject.id,
                roomId: targetRoom.id,
                roomNumber: targetRoom.roomNumber,
                title: '⚡ Dynamic Check: Broken AC remote control unit',
                description: 'A/C remote system won’t respond. Reported today. Alert active.',
                status: 'PENDING',
                reportedAt: '2026-05-29' // Today
              });
            }}
            className="bg-white hover:bg-slate-100 active:bg-slate-150 border text-slate-750 font-bold p-3 rounded-xl text-xs transition shadow-xs flex flex-col justify-between min-h-[75px]"
            id="sim-report-today"
          >
            <span className="font-bold text-slate-800">1. Reported TODAY</span>
            <span className="text-[10px] text-red-600 font-semibold font-mono bg-red-50 p-1 rounded w-fit mt-1">SLA Alert Active (&lt;= 2 days)</span>
          </button>

          <button
            onClick={() => {
              const targetRoom = projectRooms[1] || rooms[1];
              onAddMaintenance({
                projectId: currentProject.id,
                roomId: targetRoom.id,
                roomNumber: targetRoom.roomNumber,
                title: '🔥 yesterday check: Water heater pipe leak',
                description: 'Pressure drops on warm pipes. Leak reported yesterday. Within 2 days threshold, alert must highlight.',
                status: 'PENDING',
                reportedAt: '2026-05-28' // Yesterday
              });
            }}
            className="bg-white hover:bg-slate-100 active:bg-slate-150 border text-slate-750 font-bold p-3 rounded-xl text-xs transition shadow-xs flex flex-col justify-between min-h-[75px]"
            id="sim-report-yesterday"
          >
            <span className="font-bold text-slate-800">2. Reported YESTERDAY</span>
            <span className="text-[10px] text-red-650 font-semibold font-mono bg-red-50 p-1 rounded w-fit mt-1">SLA Alert Active (1 day ago)</span>
          </button>

          <button
            onClick={() => {
              const targetRoom = projectRooms[2] || rooms[2] || rooms[0];
              onAddMaintenance({
                projectId: currentProject.id,
                roomId: targetRoom.id,
                roomNumber: targetRoom?.roomNumber || '101',
                title: '🚪 Past standard check: Balcony handrail repair request',
                description: 'Wooden trim has rusted brackets. Reported 5 days ago.',
                status: 'PENDING',
                reportedAt: '2026-05-24' // 5 days ago
              });
            }}
            className="bg-white hover:bg-slate-100 active:bg-slate-150 border text-slate-755 font-bold p-3 rounded-xl text-xs transition shadow-xs flex flex-col justify-between min-h-[75px]"
            id="sim-report-past"
          >
            <span className="font-bold text-slate-850">3. Reported 5 DAYS AGO</span>
            <span className="text-[10px] text-slate-450 font-semibold font-mono bg-slate-100 p-1 rounded w-fit mt-1">SLA Flag Normal (&gt; 2 days)</span>
          </button>
        </div>
      </div>

      {/* Add Maintenance Form Dialog */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-55 p-4" id="maint-logger-modal">
          <form onSubmit={handleAddNewMaintenance} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-105 space-y-4 text-left">
            <div className="border-b border-slate-100 pb-3">
              <h4 className="font-bold text-lg text-slate-900 font-sans">Submit tenant maintenance report</h4>
              <p className="text-xs text-slate-500">Record new repair request instantly mapped to property and room.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">TARGET ROOM</label>
              <select
                value={targetRoomId}
                onChange={(e) => setTargetRoomId(e.target.value)}
                className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                id="select-maint-room"
              >
                <option value="">-- Choose active room --</option>
                {projectRooms.map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} ({r.guestName || 'Vacant / Not occupied'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">REPAIR INCIDENT TYPE / TITLE</label>
                <input
                  type="text"
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  placeholder="e.g. Broken faucet leak, AC fan rattle noise"
                  className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                  id="input-maint-title"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">REPORT LOG DATA DATE</label>
                <input
                  type="date"
                  value={reportedDate}
                  onChange={(e) => setReportedDate(e.target.value)}
                  className="w-full text-xs p-2.5 border rounded-lg font-mono focus:ring-1 focus:ring-indigo-500"
                  id="input-maint-date"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">DESCRIPTION & SPECIFICS</label>
              <textarea
                value={issueDesc}
                onChange={(e) => setIssueDesc(e.target.value)}
                rows={3}
                placeholder="Give specific details..."
                className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-indigo-500"
                id="textarea-maint-desc"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-xs font-bold text-slate-500 hover:bg-slate-100 py-2 px-3.5 rounded-lg border border-slate-200"
                id="btn-close-maint-modal"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="text-white bg-slate-900 hover:bg-slate-800 font-bold text-xs py-2 px-4 rounded-lg"
                id="btn-submit-maint-modal"
              >
                Log Incident & Sync SLA Alerts
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
