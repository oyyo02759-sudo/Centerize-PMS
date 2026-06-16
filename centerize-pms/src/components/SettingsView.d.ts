import { PropertyProject, PropertyRoom, UserRole } from '../types';
interface SettingsViewProps {
    currentProject: PropertyProject;
    projects: PropertyProject[];
    rooms: PropertyRoom[];
    language: 'th' | 'en';
    userRole: UserRole;
    onUpdateProject: (id: string, updates: Partial<PropertyProject>) => void;
    onAddProject: (proj: PropertyProject) => void;
    onDeleteProject: (id: string) => void;
    onClearData: () => void;
    onSyncRoomsCount: (id: string, targetCount: number) => void;
}
export default function SettingsView({ currentProject, projects, rooms, language, userRole, onUpdateProject, onAddProject, onDeleteProject, onClearData, onSyncRoomsCount }: SettingsViewProps): any;
export {};
