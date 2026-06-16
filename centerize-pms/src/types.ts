/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'PENDING_PAYMENT' | 'MAINTENANCE_REQUIRED' | 'RESERVED' | 'CLEANING';
export type InvoiceStatus = 'PAID' | 'UNPAID' | 'OVERDUE';
export type UserRole = 'OWNER' | 'ADMIN' | 'STAFF' | 'TECHNICIAN';

export interface PromptPayRecipient {
  name: string;
  bankName: string;
  accountNumber: string;
  promptpayId: string; // e.g. Phone or Citizen ID for generating QR
}

export interface PropertyProject {
  id: string;
  name: string;
  address: string;
  phone: string;
  logoEmoji: string; // Dynamic property logo selector/emoji
  logoUrl?: string; // Optional custom logo url
  recipient: PromptPayRecipient;
  basePrice: number;
  roomsCount: number;
  primaryColor: string; // e.g. '#D0643E'
  secondaryColor: string; // e.g. '#EB8E6E'
  textColor: string; // e.g. '#37160A'
  backgroundColor: string; // e.g. '#FDF5F3'
}

export interface PropertyRoom {
  id: string; // e.g. "proj-1-101"
  projectId: string;
  roomNumber: string; // e.g. "101"
  status: RoomStatus;
  guestName?: string;
  guestPhone?: string;
  checkedInAt?: string; // date string
  monthlyRent: number;
}

export interface Invoice {
  id: string;
  projectId: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  amount: number;
  dueDate: string;
  issuedDate: string;
  status: InvoiceStatus;
  description: string;
}

export interface MaintenanceRequest {
  id: string;
  projectId: string;
  roomId: string;
  roomNumber: string;
  title: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';
  reportedAt: string; // e.g. '2026-05-28' (within last 2 days)
}
