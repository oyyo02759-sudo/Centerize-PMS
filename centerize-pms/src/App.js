"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const react_1 = require("react");
const DashboardView_1 = require("./components/DashboardView");
const RoomsView_1 = require("./components/RoomsView");
const BillingView_1 = require("./components/BillingView");
const MaintenanceView_1 = require("./components/MaintenanceView");
const SettingsView_1 = require("./components/SettingsView");
const lucide_react_1 = require("lucide-react");
const react_2 = require("motion/react");
const INITIAL_PROJECTS = [
    {
        id: 'property-a',
        name: 'Property A (Grand Residency)',
        address: '99 Central Avenue near District Station, Sra Kaeo, Thailand',
        phone: '081-123-4567',
        logoEmoji: '🏢',
        recipient: {
            name: 'Somchai Jaidee',
            bankName: 'KASIKORNBANK (KBank)',
            accountNumber: '084-2-84192-3',
            promptpayId: '0811234567'
        },
        basePrice: 4200,
        roomsCount: 14,
        primaryColor: '#D0643E',
        secondaryColor: '#EB8E6E',
        textColor: '#37160A',
        backgroundColor: '#FDF5F3'
    },
    {
        id: 'property-b',
        name: 'Property B (District Suites Office)',
        address: 'District Office Parkway, Aranyaprathet, Sra Kaeo, Thailand',
        phone: '089-987-6543',
        logoEmoji: '🏠',
        recipient: {
            name: 'Kasem Somboon',
            bankName: 'Siam Commercial Bank (SCB)',
            accountNumber: '408-1-12495-9',
            promptpayId: '0899876543'
        },
        basePrice: 5500,
        roomsCount: 8,
        primaryColor: '#9C492C',
        secondaryColor: '#F3C3B3',
        textColor: '#672E1A',
        backgroundColor: '#FDF5F3'
    }
];
const generateDefaultRooms = () => {
    const list = [];
    const propAGuests = {
        2: 'Somsak Jaidee',
        3: 'Anong Srisai',
        4: 'Thanakorn Mek',
        5: 'Chayanila Ploy',
        6: 'Malee Sripet',
        7: 'Natthawat Kamtong',
        9: 'Kittisak Suk',
        11: 'Jariya Kaew',
        12: 'Sarit Rakthai',
        13: 'Nattawut Dee'
    };
    const propAGuestPhones = {
        2: '081-345-6712',
        3: '089-112-2334',
        4: '062-887-1249',
        5: '085-456-1122',
        6: '083-998-1120',
        7: '087-123-5599',
        9: '098-124-8844',
        11: '061-992-1249',
        12: '084-556-9911',
        13: '082-123-9990'
    };
    for (let i = 1; i <= 14; i++) {
        const isVacant = i === 1 || i === 8 || i === 10 || i === 14;
        const roomNumber = i <= 7 ? `10${i}` : `20${i - 7}`;
        list.push({
            id: `prop-a-${i}`,
            projectId: 'property-a',
            roomNumber,
            status: isVacant ? 'AVAILABLE' : 'OCCUPIED',
            guestName: isVacant ? undefined : propAGuests[i],
            guestPhone: isVacant ? undefined : propAGuestPhones[i],
            checkedInAt: isVacant ? undefined : '2026-05-01',
            monthlyRent: 4200
        });
    }
    const propBGuests = {
        1: 'Suriya Khasem',
        3: 'Nid Chomchoy',
        4: 'Aree Wattanapan',
        6: 'Prasert Ngam',
        7: 'Sunee Kaew'
    };
    for (let i = 1; i <= 8; i++) {
        const isVacant = i === 2 || i === 5 || i === 8;
        const roomNumber = i <= 4 ? `10${i}` : `20${i - 4}`;
        list.push({
            id: `prop-b-${i}`,
            projectId: 'property-b',
            roomNumber,
            status: isVacant ? 'AVAILABLE' : 'OCCUPIED',
            guestName: isVacant ? undefined : propBGuests[i],
            guestPhone: isVacant ? undefined : `089-223-45${i}1`,
            checkedInAt: isVacant ? undefined : '2026-05-15',
            monthlyRent: 5500
        });
    }
    return list;
};
const generateDefaultInvoices = () => {
    return [
        {
            id: 'INV-A-102',
            projectId: 'property-a',
            roomId: 'prop-a-2',
            roomNumber: '102',
            guestName: 'Somsak Jaidee',
            amount: 4200,
            dueDate: '2026-06-05',
            issuedDate: '2026-05-25',
            status: 'UNPAID',
            description: 'Monthly Property Rent & Water Maintenance Allowance'
        },
        {
            id: 'INV-A-103',
            projectId: 'property-a',
            roomId: 'prop-a-3',
            roomNumber: '103',
            guestName: 'Anong Srisai',
            amount: 4500,
            dueDate: '2026-06-05',
            issuedDate: '2026-05-25',
            status: 'OVERDUE',
            description: 'Monthly Apartment Rent + Electricity (SLA Backlog Adjustment)'
        },
        {
            id: 'INV-B-101',
            projectId: 'property-b',
            roomId: 'prop-b-1',
            roomNumber: '101',
            guestName: 'Suriya Khasem',
            amount: 5500,
            dueDate: '2026-06-03',
            issuedDate: '2026-05-25',
            status: 'PAID',
            description: 'First Term Apartment Lease Bill (Reconciled via gateway)'
        }
    ];
};
const generateDefaultMaintenance = () => {
    return [
        {
            id: 'REQ-101',
            projectId: 'property-a',
            roomId: 'prop-a-7',
            roomNumber: '107',
            title: 'Water filter pipeline dripping issue',
            description: 'The faucet hose has thin micro-cracks spraying tiny water jets under high pressure.',
            status: 'PENDING',
            reportedAt: '2026-05-28'
        },
        {
            id: 'REQ-102',
            projectId: 'property-b',
            roomId: 'prop-b-3',
            roomNumber: '103',
            title: 'Thermostat of A/C unit emitting high pitch sound',
            description: 'Inner relay fan makes a buzzing chirp every 15 minutes when power kicks in.',
            status: 'IN_PROGRESS',
            reportedAt: '2026-05-29'
        },
        {
            id: 'REQ-103',
            projectId: 'property-a',
            roomId: 'prop-a-5',
            roomNumber: '105',
            title: 'Broken window latch bracket',
            description: 'Balcony aluminum frame slide key got bent during heavy windstorm.',
            status: 'PENDING',
            reportedAt: '2026-05-23'
        }
    ];
};
function App() {
    const [activeTab, setActiveTab] = (0, react_1.useState)('dashboard');
    const [language, setLanguage] = (0, react_1.useState)('th');
    const [userRole, setUserRole] = (0, react_1.useState)('OWNER');
    const [projects, setProjects] = (0, react_1.useState)(() => {
        const cached = localStorage.getItem('pms_projects');
        return cached ? JSON.parse(cached) : INITIAL_PROJECTS;
    });
    const [currentProjectId, setCurrentProjectId] = (0, react_1.useState)(() => {
        return projects[0]?.id || 'property-a';
    });
    const [rooms, setRooms] = (0, react_1.useState)(() => {
        const cached = localStorage.getItem('pms_rooms');
        return cached ? JSON.parse(cached) : generateDefaultRooms();
    });
    const [invoices, setInvoices] = (0, react_1.useState)(() => {
        const cached = localStorage.getItem('pms_invoices');
        return cached ? JSON.parse(cached) : generateDefaultInvoices();
    });
    const [maintenance, setMaintenance] = (0, react_1.useState)(() => {
        const cached = localStorage.getItem('pms_maintenance');
        return cached ? JSON.parse(cached) : generateDefaultMaintenance();
    });
    (0, react_1.useEffect)(() => {
        localStorage.setItem('pms_projects', JSON.stringify(projects));
    }, [projects]);
    (0, react_1.useEffect)(() => {
        localStorage.setItem('pms_rooms', JSON.stringify(rooms));
    }, [rooms]);
    (0, react_1.useEffect)(() => {
        localStorage.setItem('pms_invoices', JSON.stringify(invoices));
    }, [invoices]);
    (0, react_1.useEffect)(() => {
        localStorage.setItem('pms_maintenance', JSON.stringify(maintenance));
    }, [maintenance]);
    const currentProject = projects.find(p => p.id === currentProjectId) || projects[0];
    const handleUpdateProject = (id, updates) => {
        setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    };
    const handleAddProject = (newProj) => {
        setProjects(prev => [...prev, newProj]);
        setCurrentProjectId(newProj.id);
    };
    const handleDeleteProject = (id) => {
        if (projects.length <= 1) {
            alert('Cannot delete the last remaining project. Please keep at least one active.');
            return;
        }
        setProjects(prev => prev.filter(p => p.id !== id));
        setRooms(prev => prev.filter(r => r.projectId !== id));
        setInvoices(prev => prev.filter(i => i.projectId !== id));
        setMaintenance(prev => prev.filter(m => m.projectId !== id));
        const remaining = projects.filter(p => p.id !== id);
        if (remaining.length > 0) {
            setCurrentProjectId(remaining[0].id);
        }
    };
    const handleScaleRoomsQuota = (projectId, targetCount) => {
        setRooms(prevRooms => {
            const otherProjectRooms = prevRooms.filter(r => r.projectId !== projectId);
            const targetProjectRooms = prevRooms.filter(r => r.projectId === projectId);
            const currentCount = targetProjectRooms.length;
            if (currentCount === targetCount)
                return prevRooms;
            let newProjectRooms = [...targetProjectRooms];
            if (currentCount < targetCount) {
                for (let i = currentCount + 1; i <= targetCount; i++) {
                    const roomNo = i <= 7 ? `10${i}` : i <= 14 ? `20${i - 7}` : `30${i - 14}`;
                    newProjectRooms.push({
                        id: `${projectId}-dynamic-${Date.now()}-${i}`,
                        projectId,
                        roomNumber: roomNo,
                        status: 'AVAILABLE',
                        monthlyRent: currentProject.basePrice || 3500
                    });
                }
            }
            else {
                newProjectRooms = newProjectRooms.slice(0, targetCount);
            }
            return [...otherProjectRooms, ...newProjectRooms];
        });
    };
    const handleUpdateRoom = (roomId, updates) => {
        setRooms(prev => prev.map(r => r.id === roomId ? { ...r, ...updates } : r));
    };
    const handleAddRoom = (projectId, roomNumber, pricing) => {
        const newRoom = {
            id: `${projectId}-added-${Date.now()}`,
            projectId,
            roomNumber,
            status: 'AVAILABLE',
            monthlyRent: pricing
        };
        setRooms(prev => [...prev, newRoom]);
    };
    const handleDeleteRoom = (roomId) => {
        setRooms(prev => prev.filter(r => r.id !== roomId));
    };
    const handleAddInvoice = (newInv) => {
        const invoiceId = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        setInvoices(prev => [{ ...newInv, id: invoiceId }, ...prev]);
    };
    const handleUpdateInvoiceStatus = (id, newStatus) => {
        setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: newStatus } : inv));
    };
    const handleDeleteInvoice = (id) => {
        setInvoices(prev => prev.filter(i => i.id !== id));
    };
    const handleAddMaintenance = (newM) => {
        const issueId = `REQ-${Date.now()}-${Math.floor(Math.random() * 100)}`;
        setMaintenance(prev => [{ ...newM, id: issueId }, ...prev]);
    };
    const handleUpdateMaintenanceStatus = (id, newStatus) => {
        setMaintenance(prev => prev.map(m => m.id === id ? { ...m, status: newStatus } : m));
    };
    const handleDeleteMaintenance = (id) => {
        setMaintenance(prev => prev.filter(m => m.id !== id));
    };
    const handleQuickSimulate = (type) => {
        const projectRooms = rooms.filter(r => r.projectId === currentProjectId);
        const occupied = projectRooms.filter(r => r.status === 'OCCUPIED');
        const vacant = projectRooms.filter(r => r.status === 'AVAILABLE');
        if (type === 'BILL') {
            if (occupied.length === 0) {
                alert('All rooms are vacant currently. Check in a guest in the "Rooms" tab first to bill them!');
                return;
            }
            occupied.forEach(room => {
                handleAddInvoice({
                    projectId: currentProjectId,
                    roomId: room.id,
                    roomNumber: room.roomNumber,
                    guestName: room.guestName || 'Active Guest',
                    amount: room.monthlyRent,
                    dueDate: '2026-06-05',
                    issuedDate: '2026-05-29',
                    status: 'UNPAID',
                    description: `Automatically generated monthly bill for Room ${room.roomNumber} via Opn Gateway`
                });
            });
            alert(`Successfully generated monthly bills for (${occupied.length}) occupying tenants! Verify inside the "Billing" tab.`);
        }
        else if (type === 'MAINTENANCE_LOG') {
            const targetRoom = projectRooms[Math.floor(Math.random() * projectRooms.length)] || rooms[0];
            const titles = [
                '⚡ Blockage in main sink pipeline',
                '💡 Light fixture loose in vestibule',
                '🚪 Entrance door latch slips',
                '💧 Shower nozzle spraying weird angle'
            ];
            handleAddMaintenance({
                projectId: currentProjectId,
                roomId: targetRoom.id,
                roomNumber: targetRoom.roomNumber,
                title: titles[Math.floor(Math.random() * titles.length)],
                description: 'Auto-logged sandbox report. Set to May 28, 2026 (1 day ago) to trigger critical admin SLA reminders.',
                status: 'PENDING',
                reportedAt: '2026-05-28'
            });
        }
    };
    const handleClearDataAndDefaults = () => {
        localStorage.removeItem('pms_projects');
        localStorage.removeItem('pms_rooms');
        localStorage.removeItem('pms_invoices');
        localStorage.removeItem('pms_maintenance');
        setProjects(INITIAL_PROJECTS);
        setRooms(generateDefaultRooms());
        setInvoices(generateDefaultInvoices());
        setMaintenance(generateDefaultMaintenance());
        setCurrentProjectId('property-a');
        setActiveTab('dashboard');
    };
    const unresolvedMaintenanceCount = maintenance.filter(m => m.status !== 'RESOLVED').length;
    const SIMULATED_TODAY = new Date('2026-05-29');
    const activeSlaAlertCount = maintenance.filter(m => {
        if (m.status === 'RESOLVED')
            return false;
        const rDate = new Date(m.reportedAt);
        const diffTime = Math.abs(SIMULATED_TODAY.getTime() - rDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 2;
    }).length;
    return (<div className="min-h-screen font-sans flex flex-col md:flex-row antialiased selection:bg-indigo-600/30 text-slate-800 transition-all duration-300" style={{ backgroundColor: `${currentProject.backgroundColor}` }} id="pms-application-canvas">
      
      
      <aside className="w-full md:w-72 shrink-0 border-b md:border-b-0 md:border-r flex flex-col justify-between p-6 transition-colors shadow-xs" style={{
            backgroundColor: '#37160A',
            color: '#FDF5F3',
            borderColor: currentProject.secondaryColor
        }} id="pms-left-sidebar">
        <div className="space-y-7">
          
          <div className="flex items-center gap-3" id="brand-logo-panel">
            <div className="w-10 h-10 rounded-xl bg-[#D0643E] flex items-center justify-center font-serif text-lg font-black font-mono tracking-tighter text-white border border-[#EB8E6E]">
              {currentProject.logoEmoji}
            </div>
            <div>
              <h1 className="font-extrabold text-sm uppercase tracking-wider font-sans leading-none text-white flex items-center gap-1">
                <span>PMS Canvas</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/>
              </h1>
              <span className="text-[10px] uppercase font-mono text-[#F3C3B3] font-bold mt-1 tracking-widest block">Thai Baht Edition</span>
            </div>
          </div>

          
          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10 text-xs" id="active-pms-project-metadata">
            <span className="text-[10px] uppercase tracking-wider text-[#F3C3B3] font-mono block">Managing project</span>
            <div className="font-bold text-white text-sm truncate mt-1">{currentProject.name}</div>
            <p className="text-[10px] text-white/70 line-clamp-1 mt-1 flex items-center gap-1 font-sans">
              <lucide_react_1.MapPin className="w-3 h-3 text-[#EB8E6E] shrink-0"/> {currentProject.address}
            </p>
          </div>

          
          <div className="space-y-1.5" id="sidebar-menus-tabs">
            <span className="text-[10px] uppercase text-[#F3C3B3]/60 font-mono tracking-widest font-extrabold block mb-3 pl-2.5">Main Menu</span>
            
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition select-none ${activeTab === 'dashboard'
            ? 'bg-[#D0643E] text-white shadow-xs'
            : 'text-[#F3C3B3] hover:text-white hover:bg-white/5'}`} id="menu-tab-dashboard">
              <div className="flex items-center gap-2.5">
                <lucide_react_1.LayoutDashboard className="w-4 h-4"/>
                <span>Dashboard / Overviews</span>
              </div>
              {activeSlaAlertCount > 0 && (<span className="bg-red-500 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full font-bold animate-ping">
                  {activeSlaAlertCount}
                </span>)}
            </button>

            <button onClick={() => setActiveTab('rooms')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition select-none ${activeTab === 'rooms'
            ? 'bg-[#D0643E] text-white shadow-xs'
            : 'text-[#F3C3B3] hover:text-white hover:bg-white/5'}`} id="menu-tab-rooms">
              <div className="flex items-center gap-2.5">
                <lucide_react_1.Building className="w-4 h-4"/>
                <span>Rooms Matrix Grid</span>
              </div>
              <span className="font-mono text-[10px] font-bold text-[#F3C3B3]/80 bg-white/10 px-2 py-0.5 rounded-md">
                {rooms.filter(r => r.projectId === currentProjectId).length}
              </span>
            </button>

            <button onClick={() => setActiveTab('billing')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition select-none ${activeTab === 'billing'
            ? 'bg-[#D0643E] text-white shadow-xs'
            : 'text-[#F3C3B3] hover:text-white hover:bg-white/5'}`} id="menu-tab-billing">
              <div className="flex items-center gap-2.5">
                <lucide_react_1.CreditCard className="w-4 h-4"/>
                <span>Billing / Notifications</span>
              </div>
              {invoices.filter(i => i.projectId === currentProjectId && i.status !== 'PAID').length > 0 && (<span className="bg-yellow-500 text-slate-900 font-mono text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                  {invoices.filter(i => i.projectId === currentProjectId && i.status !== 'PAID').length}
                </span>)}
            </button>

            <button onClick={() => setActiveTab('maintenance')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition select-none ${activeTab === 'maintenance'
            ? 'bg-[#D0643E] text-white shadow-xs'
            : 'text-[#F3C3B3] hover:text-white hover:bg-white/5'}`} id="menu-tab-maintenance">
              <div className="flex items-center gap-2.5">
                <lucide_react_1.Wrench className="w-4 h-4"/>
                <span>Maintenance Requests</span>
              </div>
              {unresolvedMaintenanceCount > 0 && (<span className={`font-mono text-[9px] px-1.5 py-0.5 rounded-full font-extrabold ${activeSlaAlertCount > 0 ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 text-slate-950'}`}>
                  {unresolvedMaintenanceCount}
                </span>)}
            </button>

            <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition select-none ${activeTab === 'settings'
            ? 'bg-[#D0643E] text-white shadow-xs'
            : 'text-[#F3C3B3] hover:text-white hover:bg-white/5'}`} id="menu-tab-settings">
              <div className="flex items-center gap-2.5">
                <lucide_react_1.Settings className="w-4 h-4"/>
                <span>Project Settings</span>
              </div>
            </button>
          </div>
        </div>

        
        <div className="mt-8 pt-4 border-t border-white/10 text-[10px] text-[#F3C3B3]/60 font-mono leading-normal text-left" id="sidebar-footer">
          <div>Canvas PMS Protocol Standard</div>
          <div className="mt-1 font-sans text-[9px]">Sovereignty over Thai local payments & absolute auto-reconcile triggers active.</div>
        </div>
      </aside>

      
      <div className="flex-1 flex flex-col min-w-0" id="main-application-frame">
        
        
        <header className="bg-white border-b border-slate-200/80 px-6 py-4 flex justify-between items-center whitespace-nowrap" id="content-top-header">
          <div className="flex items-center gap-2">
            <lucide_react_1.Layers className="w-4 h-4 text-slate-400"/>
            <span className="text-xs font-bold text-slate-500 font-sans uppercase tracking-wider">PMS ACTIVE HUB</span>
            <span className="text-xs font-mono font-bold text-slate-400">/</span>
            <span className="text-xs font-bold text-slate-800 capitalize font-mono bg-slate-100 px-2 py-0.5 rounded-full">
              {activeTab} Screen
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs md:gap-4" id="quick-status-pills">
            
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-205 text-[10px]" id="language-toggle-pills">
              <button type="button" onClick={() => setLanguage('th')} className={`px-2 py-1 rounded-md font-extrabold cursor-pointer transition ${language === 'th' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-850'}`} id="btn-lang-th">
                TH
              </button>
              <button type="button" onClick={() => setLanguage('en')} className={`px-2 py-1 rounded-md font-extrabold cursor-pointer transition ${language === 'en' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-855'}`} id="btn-lang-en">
                EN
              </button>
            </div>

            
            <select value={userRole} onChange={(e) => setUserRole(e.target.value)} className="bg-slate-50 border border-slate-205 rounded-lg text-xs p-1 px-1.5 font-extrabold text-slate-700 outline-none cursor-pointer focus:bg-white" id="role-switch-dropdown">
              <option value="OWNER">👑 Owner</option>
              <option value="ADMIN">🛡️ Admin</option>
              <option value="STAFF">📋 Staff</option>
              <option value="TECHNICIAN">🔧 Tech</option>
            </select>

            <span className="hidden lg:inline text-slate-400 font-medium">System SLA Threshold:</span>
            <span className="bg-emerald-50 text-emerald-700 font-bold p-1 px-2.5 rounded-lg border border-emerald-100 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"/>
              <span>≤ 2 Days Alert Normal</span>
            </span>
          </div>
        </header>

        
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full" id="routes-views-wrapper">
          <react_2.AnimatePresence mode="wait">
            <react_2.motion.div key={activeTab + '-' + currentProjectId} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -7 }} transition={{ duration: 0.12 }} className="h-full" id="animated-tab-container-wrapper">
              {activeTab === 'dashboard' && (<DashboardView_1.default projects={projects} rooms={rooms} invoices={invoices} maintenance={maintenance} currentProject={currentProject} setCurrentProject={(p) => setCurrentProjectId(p.id)} onNavigate={(t) => setActiveTab(t)} onQuickSimulate={handleQuickSimulate}/>)}

              {activeTab === 'rooms' && (<RoomsView_1.default currentProject={currentProject} rooms={rooms} invoices={invoices} maintenance={maintenance} language={language} userRole={userRole} onUpdateRoom={handleUpdateRoom} onAddRoom={handleAddRoom} onDeleteRoom={handleDeleteRoom} onAddMaintenance={handleAddMaintenance} onAddInvoice={handleAddInvoice}/>)}

              {activeTab === 'billing' && (<BillingView_1.default currentProject={currentProject} rooms={rooms} invoices={invoices} language={language} userRole={userRole} onAddInvoice={handleAddInvoice} onUpdateInvoiceStatus={handleUpdateInvoiceStatus} onDeleteInvoice={handleDeleteInvoice}/>)}

              {activeTab === 'maintenance' && (<MaintenanceView_1.default currentProject={currentProject} rooms={rooms} maintenance={maintenance} onAddMaintenance={handleAddMaintenance} onUpdateMaintenanceStatus={handleUpdateMaintenanceStatus} onDeleteMaintenance={handleDeleteMaintenance}/>)}

              {activeTab === 'settings' && (<SettingsView_1.default currentProject={currentProject} projects={projects} rooms={rooms} language={language} userRole={userRole} onUpdateProject={handleUpdateProject} onAddProject={handleAddProject} onDeleteProject={handleDeleteProject} onClearData={handleClearDataAndDefaults} onSyncRoomsCount={handleScaleRoomsQuota}/>)}
            </react_2.motion.div>
          </react_2.AnimatePresence>
        </main>
      </div>

    </div>);
}
//# sourceMappingURL=App.js.map