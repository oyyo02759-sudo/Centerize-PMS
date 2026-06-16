import { PropertyProject, PropertyRoom, UserRole, Invoice, MaintenanceRequest } from '../types';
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
export default function RoomsView({ currentProject, rooms, invoices, maintenance, language, userRole, onUpdateRoom, onAddRoom, onDeleteRoom, onAddMaintenance, onAddInvoice }: RoomsViewProps): any;
export {};
