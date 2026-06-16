import { PropertyProject, PropertyRoom, Invoice, MaintenanceRequest } from '../types';
interface DashboardViewProps {
    projects: PropertyProject[];
    rooms: PropertyRoom[];
    invoices: Invoice[];
    maintenance: MaintenanceRequest[];
    currentProject: PropertyProject;
    setCurrentProject: (proj: PropertyProject) => void;
    onNavigate: (tab: 'grid' | 'heartbeat' | 'metrics' | 'jaeger' | 'spec' | 'rooms' | 'billing' | 'maintenance' | 'settings') => void;
    onQuickSimulate: (type: 'CHECKIN' | 'BILL' | 'MAINTENANCE_LOG') => void;
}
export default function DashboardView({ projects, rooms, invoices, maintenance, currentProject, setCurrentProject, onNavigate, onQuickSimulate }: DashboardViewProps): any;
export {};
