import { PropertyProject, PropertyRoom, MaintenanceRequest } from '../types';
interface MaintenanceViewProps {
    currentProject: PropertyProject;
    rooms: PropertyRoom[];
    maintenance: MaintenanceRequest[];
    onAddMaintenance: (m: Omit<MaintenanceRequest, 'id'>) => void;
    onUpdateMaintenanceStatus: (id: string, status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED') => void;
    onDeleteMaintenance: (id: string) => void;
}
export default function MaintenanceView({ currentProject, rooms, maintenance, onAddMaintenance, onUpdateMaintenanceStatus, onDeleteMaintenance }: MaintenanceViewProps): any;
export {};
