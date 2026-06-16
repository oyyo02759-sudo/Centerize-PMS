export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'PENDING_PAYMENT' | 'MAINTENANCE_REQUIRED' | 'RESERVED' | 'CLEANING';
export type InvoiceStatus = 'PAID' | 'UNPAID' | 'OVERDUE';
export type UserRole = 'OWNER' | 'ADMIN' | 'STAFF' | 'TECHNICIAN';
export interface PromptPayRecipient {
    name: string;
    bankName: string;
    accountNumber: string;
    promptpayId: string;
}
export interface PropertyProject {
    id: string;
    name: string;
    address: string;
    phone: string;
    logoEmoji: string;
    logoUrl?: string;
    recipient: PromptPayRecipient;
    basePrice: number;
    roomsCount: number;
    primaryColor: string;
    secondaryColor: string;
    textColor: string;
    backgroundColor: string;
}
export interface PropertyRoom {
    id: string;
    projectId: string;
    roomNumber: string;
    status: RoomStatus;
    guestName?: string;
    guestPhone?: string;
    checkedInAt?: string;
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
    reportedAt: string;
}
