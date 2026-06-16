import { PropertyProject, PropertyRoom, Invoice, InvoiceStatus, UserRole } from '../types';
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
export default function BillingView({ currentProject, rooms, invoices, language, userRole, onAddInvoice, onUpdateInvoiceStatus, onDeleteInvoice }: BillingViewProps): any;
export {};
