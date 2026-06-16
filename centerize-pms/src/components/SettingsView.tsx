/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PropertyProject, PropertyRoom, UserRole } from '../types';
import { 
  Save, 
  Settings, 
  Trash2, 
  Phone, 
  MapPin, 
  CreditCard, 
  Palette, 
  Sliders,
  Check,
  Upload,
  Plus,
  Compass,
  Database,
  Calendar,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';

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

export default function SettingsView({
  currentProject,
  projects,
  rooms,
  language,
  userRole,
  onUpdateProject,
  onAddProject,
  onDeleteProject,
  onClearData,
  onSyncRoomsCount
}: SettingsViewProps) {
  // Navigation tabs within Settings
  const [activeSettingsTab, setActiveSettingsTab] = useState<'brand' | 'schema' | 'roadmap'>('brand');

  // Input fields state for CURRENT project
  const [projName, setProjName] = useState(currentProject.name);
  const [address, setAddress] = useState(currentProject.address);
  const [phone, setPhone] = useState(currentProject.phone);
  const [logoEmoji, setLogoEmoji] = useState(currentProject.logoEmoji);
  
  // Recipient info for CURRENT project
  const [recName, setRecName] = useState(currentProject.recipient.name);
  const [recBank, setRecBank] = useState(currentProject.recipient.bankName);
  const [recAccount, setRecAccount] = useState(currentProject.recipient.accountNumber);
  const [recPromptPay, setRecPromptPay] = useState(currentProject.recipient.promptpayId);

  // Dynamic Room size slider base
  const projectRoomsCount = rooms.filter(r => r.projectId === currentProject.id).length;
  const [targetRoomsSlider, setTargetRoomsSlider] = useState(projectRoomsCount || currentProject.roomsCount);

  // Brand colors state for CURRENT project
  const [primaryColor, setPrimaryColor] = useState(currentProject.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(currentProject.secondaryColor);
  const [backgroundColor, setBackgroundColor] = useState(currentProject.backgroundColor);
  const [textColor, setTextColor] = useState(currentProject.textColor);

  // Form states for ADDING a new project
  const [showAddProjectForm, setShowAddProjectForm] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjPhone, setNewProjPhone] = useState('');
  const [newProjAddress, setNewProjAddress] = useState('');
  const [newProjEmoji, setNewProjEmoji] = useState('🏢');
  const [newProjRecName, setNewProjRecName] = useState('');
  const [newProjRecBank, setNewProjRecBank] = useState('Kasikorn Bank (KBank)');
  const [newProjRecAccount, setNewProjRecAccount] = useState('');
  const [newProjRecPromptPay, setNewProjRecPromptPay] = useState('');
  const [newProjBasePrice, setNewProjBasePrice] = useState(4500);

  // UI feedback states
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [addMsg, setAddMsg] = useState('');
  const [logoMockUrl, setLogoMockUrl] = useState<string | null>(currentProject.logoUrl || null);

  // Sync state if active project changed
  React.useEffect(() => {
    setProjName(currentProject.name);
    setAddress(currentProject.address);
    setPhone(currentProject.phone);
    setLogoEmoji(currentProject.logoEmoji);
    setRecName(currentProject.recipient.name);
    setRecBank(currentProject.recipient.bankName);
    setRecAccount(currentProject.recipient.accountNumber);
    setRecPromptPay(currentProject.recipient.promptpayId);
    setPrimaryColor(currentProject.primaryColor);
    setSecondaryColor(currentProject.secondaryColor);
    setBackgroundColor(currentProject.backgroundColor);
    setTextColor(currentProject.textColor);
    setTargetRoomsSlider(projectRoomsCount);
    setLogoMockUrl(currentProject.logoUrl || null);
  }, [currentProject, projectRoomsCount]);

  // Palettes Preset Lists
  const CANVAS_PALETTES_PRESETS = [
    {
      name: "Canvas Terra Cotta",
      primary: "#D0643E",
      secondary: "#EB8E6E",
      text: "#37160A",
      bg: "#FDF5F3"
    },
    {
      name: "Deep Ochre Brown",
      primary: "#9C492C",
      secondary: "#F3C3B3",
      text: "#672E1A",
      bg: "#FDF5F3"
    },
    {
      name: "Vintage Rust Rose",
      primary: "#EB8E6E",
      secondary: "#F3C3B3",
      text: "#37160A",
      bg: "#FCF6F4"
    }
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();

    onUpdateProject(currentProject.id, {
      name: projName,
      address,
      phone,
      logoEmoji,
      logoUrl: logoMockUrl || undefined,
      roomsCount: targetRoomsSlider,
      primaryColor,
      secondaryColor,
      textColor,
      backgroundColor,
      recipient: {
        name: recName,
        bankName: recBank,
        accountNumber: recAccount,
        promptpayId: recPromptPay
      }
    });

    // Handle batch rooms synchronization if count changes
    if (targetRoomsSlider !== projectRoomsCount) {
      onSyncRoomsCount(currentProject.id, targetRoomsSlider);
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) {
      alert('Please provide a property name.');
      return;
    }

    const uniqueId = `prop-proj-${Date.now()}`;
    const newProj: PropertyProject = {
      id: uniqueId,
      name: newProjName,
      address: newProjAddress || 'No Address Provided',
      phone: newProjPhone || '081-111-2222',
      logoEmoji: newProjEmoji,
      roomsCount: 8, // starting default capacity
      basePrice: newProjBasePrice,
      primaryColor: '#9C492C',
      secondaryColor: '#F3C3B3',
      textColor: '#37160A',
      backgroundColor: '#FDF5F3',
      recipient: {
        name: newProjRecName || 'Default Proprietor',
        bankName: newProjRecBank,
        accountNumber: newProjRecAccount || '123-4-5678-9',
        promptpayId: newProjRecPromptPay || '081-111-2222'
      }
    };

    onAddProject(newProj);
    
    // Auto populate default rooms for this project
    onSyncRoomsCount(uniqueId, 8);

    setAddMsg(`✓ Project "${newProjName}" initialized with 8 rooms.`);
    setNewProjName('');
    setNewProjPhone('');
    setNewProjAddress('');
    setNewProjRecName('');
    setNewProjRecAccount('');
    setNewProjRecPromptPay('');
    setShowAddProjectForm(false);
    setTimeout(() => setAddMsg(''), 4000);
  };

  const handleUploadLogoMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setLogoMockUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const applyPresetPalette = (p: typeof CANVAS_PALETTES_PRESETS[0]) => {
    setPrimaryColor(p.primary);
    setSecondaryColor(p.secondary);
    setTextColor(p.text);
    setBackgroundColor(p.bg);
  };

  const LANG_DICT = {
    th: {
      headerTitle: 'ตั้งค่าโครงการและสัญลักษณ์ตราสินค้า',
      headerDesc: 'จัดการข้อมูลโครงการ จัดการหน่วยจุจำนวนห้องพัก ย้ายระบบและตรวจสอบผังโครงสร้างฐานข้อมูล',
      tabBranding: '🎨 ตราสินค้าและข้อมูล (Branding & Info)',
      tabSchema: '🗄️ โครงสร้างฟิลด์ (Database Schema)',
      tabRoadmap: '📅 แผนงาน 6 เดือน (Engineering Roadmap)',
      propInfo: 'ข้อมูลหลักและช่องทางติอต่อ (Property Info)',
      nameLabel: 'ชื่อโครงการอาคารที่พักอาศัย',
      phoneLabel: 'เบอร์ติดต่อสำนักงานหลัก',
      addrLabel: 'ที่อยู่พิกัดโครงการ',
      quotaHeader: 'กำหนดโควตาจำนวนห้องเช่าพักอาศัย',
      quotaDesc: 'ขยายหรือตัดทอนจำนวนห้องตามพิกัดเป้าหมาย:',
      quotaIndicator: 'จำนวนโควตาห้องสูงสุด:',
      quotaRules: 'ขั้นต่ำ: 4 ห้องพัก | สูงสุด: 30 ห้องพัก',
      paymentHeader: 'ข้อมูลผู้รับชำระเงินและพร้อมเพย์',
      promptpayDesc: 'รหัสพร้อมเพย์สำหรับสร้าง QR EMVCo อัตโนมัติสิ้นเดือน:',
      logoHeader: 'โลโก้สัญลักษณ์และรูปสัญรูปแทนโครงการ',
      presetsHeader: 'จานสีกำหนดบรรยากาศแบรนด์ (Palette Presets)',
      customColors: 'สีตกแต่งแบรนด์แบบแมนนวล',
      saveBtn: 'บันทึกค่าปรับแต่งแบรนด์และประชากร',
      addProjHeader: '🔔 ลงทะเบียนตั้งโครงการใหม่เข้าสู้พอร์ตฟอลิโอ',
      btnCreate: 'สร้างโครงการใหม่และสอดคล้องห้องพัก',
      btnDelete: '⚠️ ลบข้อมูลโครงการนี้'
    },
    en: {
      headerTitle: 'Project settings and Brand configurations',
      headerDesc: 'Configure dynamic tenant databases, check schema field nodes, and timeline roadmap guides.',
      tabBranding: '🎨 Brand & Core (Branding & Info)',
      tabSchema: '🗄️ Database Schemas (Firestore Nodes)',
      tabRoadmap: '📅 Core Roadmap (6-Month Timelines)',
      propInfo: 'Primary Project Identifiers & Contact Phone',
      nameLabel: 'Property Project Display Name',
      phoneLabel: 'Primary Contact Mobile',
      addrLabel: 'Property Postal Location',
      quotaHeader: 'Allocated Room capacity bounds',
      quotaDesc: 'Increment or truncate rooms with automated list-synced index arrays:',
      quotaIndicator: 'Assigned maximum bounds:',
      quotaRules: 'Min bounds: 4 Rooms | Max bounds: 30 Rooms',
      paymentHeader: 'Recipient PromptPay Ledger credentials',
      promptpayDesc: 'PromptPay Identifier (embeds into QR payments):',
      logoHeader: 'Logo Glyph emoji & imagery uploads',
      presetsHeader: 'Canvas Atmospheric Color palettes',
      customColors: 'Dynamic branding color pickers',
      saveBtn: 'Save configurations & Synchronize data',
      addProjHeader: '🔔 Enroll New Property Project into Portfolio',
      btnCreate: 'Deploy Project & Instantiate standard rooms',
      btnDelete: '⚠️ Permanently Delete This Project'
    }
  };

  const t = language === 'th' ? LANG_DICT.th : LANG_DICT.en;

  return (
    <div className="space-y-6" id="settings-view-main">
      
      {/* Brand Heading Title */}
      <div 
        className="border rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left border-slate-200"
        style={{ backgroundColor: backgroundColor || '#FDF5F3', color: textColor || '#37160A' }}
        id="settings-theme-header"
      >
        <div>
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Settings className="w-5 h-5 animate-spin-slow text-[#D0643E]" />
            <span>{t.headerTitle}</span>
          </h3>
          <p className="text-xs opacity-90 mt-1 max-w-2xl">
            {t.headerDesc}
          </p>
        </div>

        <div className="flex bg-white/70 p-1.5 rounded-xl gap-1 border border-slate-200">
          {[
            { id: 'brand', label: t.tabBranding, icon: Sliders },
            { id: 'schema', label: t.tabSchema, icon: Database },
            { id: 'roadmap', label: t.tabRoadmap, icon: Calendar }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSettingsTab(tab.id as any)}
              className={`py-1.5 px-3.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeSettingsTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
              id={`settings-tab-btn-${tab.id}`}
            >
              <tab.icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {addMsg && (
        <div className="bg-emerald-50 text-emerald-800 border-emerald-150 border font-bold p-3.5 rounded-xl text-xs text-left" id="add-project-success-banner">
          {addMsg}
        </div>
      )}

      {/* VIEW PANEL 1: PRIMARY BRANDING CONFIGURATION */}
      {activeSettingsTab === 'brand' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left" id="settings-brand-panel">
          
          <div className="lg:col-span-2 space-y-6">
            
            <form onSubmit={handleSaveSettings} className="space-y-6">
              
              {/* Box 1: Address and general */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <h4 className="font-bold text-slate-800 text-sm border-b pb-3 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#D0643E]" />
                  <span>{t.propInfo}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">{t.nameLabel}</label>
                    <input
                      type="text"
                      value={projName}
                      onChange={(e) => setProjName(e.target.value)}
                      className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">{t.phoneLabel}</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 mb-1">{t.addrLabel}</label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      rows={2}
                      className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Box 2: Quota scale range sliders */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <h4 className="font-bold text-slate-800 text-sm border-b pb-3 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-600" />
                  <span>{t.quotaHeader}</span>
                </h4>

                <div className="space-y-3">
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {t.quotaDesc}
                  </p>

                  <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border">
                    <span className="text-xs font-bold text-slate-600">{t.quotaIndicator}</span>
                    <span className="text-lg font-extrabold font-mono text-slate-900 bg-white border px-3 py-1 rounded-xl">
                      {targetRoomsSlider} {language === 'th' ? 'ห้องสูงสุด' : 'Max Rooms'}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="4"
                    max="24"
                    step="1"
                    value={targetRoomsSlider}
                    onChange={(e) => setTargetRoomsSlider(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
                  />

                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>{t.quotaRules}</span>
                    <span>{projectRoomsCount} rooms occupied/vacant active</span>
                  </div>
                </div>
              </div>

              {/* Box 3: Recipient details and promptpay */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <h4 className="font-bold text-slate-800 text-sm border-b pb-3 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  <span>{t.paymentHeader}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">RECIPIENT ACCOUNT HOLDER NAME</label>
                    <input
                      type="text"
                      value={recName}
                      onChange={(e) => setRecName(e.target.value)}
                      placeholder="e.g. Somchai Jaidee"
                      className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">{t.promptpayDesc}</label>
                    <input
                      type="text"
                      value={recPromptPay}
                      onChange={(e) => setRecPromptPay(e.target.value)}
                      placeholder="0812345678"
                      className="w-full text-xs p-2.5 border rounded-lg font-mono focus:ring-1 focus:ring-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">LOCAL BANK INSTS</label>
                    <input
                      type="text"
                      value={recBank}
                      onChange={(e) => setRecBank(e.target.value)}
                      className="w-full text-xs p-2.5 border rounded-lg focus:ring-1 focus:ring-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">BANK ACCOUNT DIGITS IDENTIFIERS</label>
                    <input
                      type="text"
                      value={recAccount}
                      onChange={(e) => setRecAccount(e.target.value)}
                      className="w-full text-xs p-2.5 border rounded-lg font-mono focus:ring-1 focus:ring-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Operations triggers */}
              <div className="space-y-3">
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-slate-50 font-black py-3 rounded-xl text-xs transition duration-150 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{t.saveBtn}</span>
                </button>

                {saveSuccess && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-150 text-center font-bold rounded-xl text-[11px]" id="settings-brand-toast">
                    ✓ Synced canvas settings & colors, and regenerated active lists successfully!
                  </div>
                )}
              </div>

            </form>

            <div className="border-t pt-4 flex gap-4">
              <button
                type="button"
                onClick={() => {
                  if (confirm(language === 'th' ? 'คุณแน่ใจหรือไม่ที่จะรีเซ็ตข้อมูลแซนด์บ็อกซ์กลับสู่ค่าเริ่มต้นเริ่มต้น?' : 'Are you sure you want to flush and restore database sandbox presets?')) {
                    onClearData();
                  }
                }}
                className="text-xs border text-slate-400 font-bold p-2.5 px-4 rounded-xl hover:bg-slate-50 hover:text-slate-800 transition"
              >
                Restore Base Sandbox Presets
              </button>

              {projects.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`⚠️ CRITICAL DATA ERASURE: Are you absolutely confident you want to delete and wipe "${currentProject.name}" and all of its associated rooms & repair sequences? This action is irreversible.`)) {
                      onDeleteProject(currentProject.id);
                    }
                  }}
                  className="text-xs bg-rose-50 text-rose-600 font-bold p-2.5 px-4 rounded-xl hover:bg-rose-100 hover:text-rose-800 transition"
                >
                  {t.btnDelete}
                </button>
              )}
            </div>

          </div>

          <div className="space-y-6">
            
            {/* Visual Logo Builder */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">{t.logoHeader}</h4>
              
              <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border gap-3 border-dashed">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm border"
                  style={{ backgroundColor: backgroundColor, color: textColor }}
                >
                  {logoMockUrl ? (
                    <img src={logoMockUrl} alt="Logo" className="w-full h-full object-cover rounded-2xl" referrerPolicy="no-referrer" />
                  ) : (
                    logoEmoji || '🏢'
                  )}
                </div>

                <div className="text-center text-[11px] text-slate-500 font-semibold space-y-0.5">
                  <p className="text-slate-800 font-bold">Dynamic CSS Badge</p>
                  <p>Adapts brand accent colors dynamically.</p>
                </div>

                {/* Emoji choices */}
                <div className="flex gap-1.5 flex-wrap justify-center">
                  {['🏢', '🏠', '🏨', '🏰', '🌴', '🌸', '⚓', '🏕️'].map(emo => (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => {
                        setLogoEmoji(emo);
                        setLogoMockUrl(null);
                      }}
                      className={`p-1.5 text-sm rounded-lg border transition ${logoEmoji === emo && !logoMockUrl ? 'bg-slate-200 border-slate-400' : 'bg-white hover:bg-slate-50'}`}
                    >
                      {emo}
                    </button>
                  ))}
                </div>

                <label className="w-full text-center py-2 border hover:border-slate-400 bg-white text-[11px] font-bold text-slate-700 rounded-lg cursor-pointer flex items-center justify-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 inline text-slate-500" />
                  <span>Upload Logo PNG</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadLogoMock}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Presets color palette */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">{t.presetsHeader}</h4>
              
              <div className="space-y-2">
                {CANVAS_PALETTES_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPresetPalette(preset)}
                    className="w-full flex justify-between items-center p-2.5 border bg-slate-50 hover:bg-white text-xs font-semibold rounded-xl transition"
                  >
                    <span>{preset.name}</span>
                    <div className="flex gap-1">
                      <span className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: preset.primary }} />
                      <span className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: preset.secondary }} />
                      <span className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: preset.bg }} />
                    </div>
                  </button>
                ))}
              </div>

              {/* Custom manual pickers */}
              <div className="pt-2 border-t space-y-2.5 text-xs font-medium text-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">{t.customColors}</span>
                
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border">
                  <span>Primary Accent</span>
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>

                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border">
                  <span>Secondary Trim</span>
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>

                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border">
                  <span>Canvas Background</span>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Quick multi project adder Form trigger panel */}
            <div className="bg-slate-900 border border-slate-950 text-white p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="font-extrabold text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#EB8E6E]" />
                <span>{t.addProjHeader}</span>
              </h4>

              {showAddProjectForm ? (
                <form onSubmit={handleCreateProjectSubmit} className="space-y-3.5 text-slate-800 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">New Property Name</label>
                    <input
                      type="text"
                      required
                      value={newProjName}
                      onChange={(e) => setNewProjName(e.target.value)}
                      placeholder="e.g. Grand Residency"
                      className="w-full p-2.5 rounded-lg bg-white border"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Office Contact Phone</label>
                    <input
                      type="text"
                      value={newProjPhone}
                      onChange={(e) => setNewProjPhone(e.target.value)}
                      placeholder="e.g. 037-112-2233"
                      className="w-full p-2.5 rounded-lg bg-white border"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Recipient PromptPay ID</label>
                    <input
                      type="text"
                      value={newProjRecPromptPay}
                      onChange={(e) => setNewProjRecPromptPay(e.target.value)}
                      placeholder="081XXXXXXX"
                      className="w-full p-2.5 rounded-lg bg-white border font-mono"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="w-full bg-[#EB8E6E] hover:bg-[#D0643E] text-white font-black py-2 rounded-lg"
                    >
                      {t.btnCreate}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddProjectForm(false)}
                      className="bg-white hover:bg-slate-100 py-2 px-3 rounded-lg font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAddProjectForm(true)}
                  className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs border rounded-xl flex items-center justify-center gap-2 tracking-wide"
                >
                  <Plus className="w-4 h-4 text-[#EB8E6E]" />
                  <span>Enroll New Location</span>
                </button>
              )}
            </div>

          </div>

        </div>
      )}

      {/* VIEW PANEL 2: INTERACTIVE DATABASE SCHEMA CORE BLUEPRINT */}
      {activeSettingsTab === 'schema' && (
        <div className="bg-white border rounded-2xl p-6 shadow-xs text-left text-slate-800 space-y-6" id="settings-schema-panel">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h4 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-600 shrink-0" />
                <span>Cloud Firestore Schemas Node Tree Blueprint (NoSQL Models)</span>
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                A highly decoupled schema optimized for multi-location property management and real-time payment reconciliation.
              </p>
            </div>
            
            <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold p-1.5 px-3 rounded-lg border">
              SCHEMA VER: V1.0 - PRODUCTION SECURED
            </span>
          </div>

          {/* Database Decoupling Spec Warning */}
          <div className="bg-indigo-50 border border-indigo-150 p-4 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-950 font-medium">
              <span className="font-bold text-sm block mb-1">🔌 High technical Agility & Payment Decoupling Architecture</span>
              Our schema separates core ledger data from provider metrics. The <code className="bg-white p-0.5 rounded font-bold">gatewayMetadata</code> fields within invoices isolate third-party trackers. This enables landowners to hot-swap out gateway systems (Omise/Opn/Stripe) or scale realtime message pub/subs flawlessly without any breaking alterations to room matrix structures.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="schema-nodes-cards-grid">
            
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-150 p-1 px-2 rounded-md">
                PROJECT DOCS : collection("projects")
              </span>
              <p className="text-[11px] text-slate-500 leading-normal">
                Holds primary location descriptions, telephone contacts, dynamic branding, and customized EMVCo PromptPay identifier registries.
              </p>

              <pre className="p-3 bg-slate-900 text-amber-400 rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed max-h-[190px] overflow-y-auto">
{`{
  "id": "property-a",
  "name": "Grand Residency Hub",
  "phone": "081-345-6712",
  "roomsCount": 14,
  "recipient": {
    "name": "Mr. Somchai Somboon",
    "bankName": "Kasikorn Bank (KBank)",
    "promptpayId": "081-303-1244"
  },
  "branding": {
    "primaryColor": "#D0643E",
    "secondaryColor": "#EB8E6E"
  }
}`}
              </pre>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-150 p-1 px-2 rounded-md">
                ROOM DOCS : collection("rooms")
              </span>
              <p className="text-[11px] text-slate-500 leading-normal">
                Maintains specific occupancy listings, checked-in statuses (Available, Occupied, Reserved, Repairing), and historical utility parameters.
              </p>

              <pre className="p-3 bg-slate-900 text-teal-400 rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed max-h-[190px] overflow-y-auto">
{`{
  "id": "prop-a-101",
  "projectId": "property-a",
  "roomNumber": "101",
  "status": "OCCUPIED" | "AVAILABLE" | "PENDING_PAYMENT",
  "guestName": "Somsak Jaidee",
  "monthlyRent": 4200,
  "utilities": {
    "electricityRate": 7.00,
    "waterRate": 18.00
  }
}`}
              </pre>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-150 p-1 px-2 rounded-md">
                INVOICE DOCS : collection("invoices")
              </span>
              <p className="text-[11px] text-slate-500 leading-normal">
                Uniquely maps monthly billing logs embedded with strict utility calculations and decoupled Omise/Opn transaction records.
              </p>

              <pre className="p-3 bg-slate-900 text-[#EB8E6E] rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed max-h-[190px] overflow-y-auto">
{`{
  "id": "INV-202605-103",
  "roomId": "prop-a-3",
  "roomNumber": "103",
  "amount": 4465,
  "status": "UNPAID" | "PAID" | "OVERDUE",
  "gatewayMetadata": {
    "provider": "Opn Webhook Gateway",
    "chargeId": "chg_test_5z9xk",
    "resolvedAt": "2026-05-29T10:45:00Z"
  }
}`}
              </pre>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-150 p-1 px-2 rounded-md">
                REPAIR DOCS : collection("maintenance")
              </span>
              <p className="text-[11px] text-slate-500 leading-normal">
                Binds repair logs with strict reportedAt dates tracking 48H SLA alert thresholds for dispatching Technicians.
              </p>

              <pre className="p-3 bg-slate-900 text-rose-400 rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed max-h-[190px] overflow-y-auto">
{`{
  "id": "REQ-0129",
  "roomId": "prop-b-4",
  "title": "Air Conditioner Dripping",
  "status": "PENDING" | "IN_PROGRESS" | "RESOLVED",
  "reportedAt": "2026-05-28",
  "resolvedAt": null
}`}
              </pre>
            </div>

          </div>
        </div>
      )}

      {/* VIEW PANEL 3: MASTER ROADMAP (6 MONTHS) */}
      {activeSettingsTab === 'roadmap' && (
        <div className="bg-white border rounded-2xl p-6 shadow-xs text-left text-slate-800 space-y-6" id="settings-roadmap-panel">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h4 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
                <span>6-Month Multi-Tenant Scaling & Gateway Automation Roadmap</span>
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                A strategic outline detailing the transformation of multi-dormitory workflows into a fully automated enterprise platform.
              </p>
            </div>
          </div>

          <div className="space-y-6" id="roadmap-timeline-steps">
            
            {/* Stage 1 */}
            <div className="relative pl-8 border-l-2 border-indigo-600 pb-2">
              <span className="absolute -left-[9px] top-0.5 bg-indigo-600 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px]">1</span>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-150 py-0.5 px-2 rounded">
                    MONTHS 1 & 2: MVP core & responsive grid layouts
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase bg-emerald-50 border p-0.5 px-1.5 rounded">Completed V1.0</span>
                </div>

                <p className="text-xs text-slate-650 mt-2 font-medium leading-normal">
                  Define structural NoSQL database structures on Firestore. Introduce the multi-layout room matrix displays supporting 5-column auto-scrolling row limits and custom district configurations. Setup responsive visual indicators (wrench indicators, billing tickers) alongside direct touch actions.
                </p>
              </div>
            </div>

            {/* Stage 2 */}
            <div className="relative pl-8 border-l-2 border-indigo-600 pb-2">
              <span className="absolute -left-[9px] top-0.5 bg-indigo-600 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px]">2</span>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-150 py-0.5 px-2 rounded">
                    MONTHS 3 & 4: Payment gateway webhook handlers & 48H SLA alerts
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-700 uppercase bg-amber-50 border p-0.5 px-1.5 rounded">In Progress (M3)</span>
                </div>

                <p className="text-xs text-slate-650 mt-2 font-medium leading-normal">
                  Connect the EMVCo standard payload compiler generating PromptPay payment barcodes dynamically containing exact calculated bills. Embed the payment reconciliation model via webhook proxy endpoints to auto-sync transactions instantly. Deploy chronic 2-day repair warnings triggers highlighting tickets reported recently.
                </p>
              </div>
            </div>

            {/* Stage 3 */}
            <div className="relative pl-8 border-l-2 border-slate-200">
              <span className="absolute -left-[9px] top-0.5 bg-slate-200 text-slate-500 w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px]">3</span>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <span className="text-xs font-extrabold text-slate-600 bg-slate-100 py-0.5 px-2 rounded">
                    MONTHS 5 & 6: LINE Notify push integrations & enterprise cloud scaling
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase bg-white border p-0.5 px-1.5 rounded">Phase 3</span>
                </div>

                <p className="text-xs text-slate-650 mt-2 font-medium leading-normal">
                  Implement LINE Notify token authentications. Push billing receipts directly to resident devices automatically. Build modular CSV data export and digital pdf report generating channels. Migrate lightweight WebSocket signals onto managed Cloud Pub/Sub wrappers for scaling across thousands of properties.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
