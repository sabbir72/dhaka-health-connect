import React, { useState } from 'react';
import { UserRole, District } from '../types';
import {
  HeartPulse,
  ShoppingBag,
  User,
  Store,
  UserCheck,
  ShieldCheck,
  MapPin,
  PhoneCall,
  Bot,
  CalendarCheck,
  PackageCheck,
  HelpCircle,
  BookOpen,
  Bell,
  ChevronDown,
  Sparkles,
  Hospital,
  Ambulance,
  Heart,
  X
} from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  selectedDivision?: string;
  selectedDistrict: District;
  selectedThana: string;
  onOpenDistrictModal: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAIAdvisor: () => void;
  onOpenEmergencySOS: () => void;
  onOpenRoleMatrix: () => void;
  onOpenHelpCenter: () => void;
  onOpenPolicyCenter?: () => void;
  activeCustomerTab: 'medicines' | 'nurses' | 'orders' | 'bookings';
  setActiveCustomerTab: (tab: 'medicines' | 'nurses' | 'orders' | 'bookings') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  selectedDivision = 'Dhaka',
  selectedDistrict,
  selectedThana,
  onOpenDistrictModal,
  cartCount,
  onOpenCart,
  onOpenAIAdvisor,
  onOpenEmergencySOS,
  onOpenRoleMatrix,
  onOpenHelpCenter,
  onOpenPolicyCenter,
  activeCustomerTab,
  setActiveCustomerTab,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  const isGazipur = selectedDistrict === 'Gazipur';

  // Dynamic Live Stats per district
  const stats = isGazipur
    ? { nurses: 102, pharmacies: 43, hospitals: 8, ambulances: 5, campaigns: 4 }
    : { nurses: 451, pharmacies: 122, hospitals: 24, ambulances: 18, campaigns: 12 };

  const NOTIFICATIONS = [
    { id: 1, title: 'Vaccination Campaign', desc: `Free Polio & COVID booster camp in ${selectedThana}`, time: '10 mins ago', type: 'campaign' },
    { id: 2, title: 'Emergency Blood Request', desc: `O+ Blood required at ${selectedDistrict} Hospital`, time: '30 mins ago', type: 'blood' },
    { id: 3, title: 'New Nurse Availability', desc: `3 Certified ICU Nurses online in ${selectedThana}`, time: '1 hour ago', type: 'nurse' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white text-slate-900 shadow-sm border-b border-slate-200">
      
      {/* ROW 1: Service Area & Notifications Bar */}
      <div className="bg-slate-950 text-slate-100 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        
        {/* Service Area Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-300 font-semibold bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-slate-400">📍 Service Area:</span>
            <span className="text-slate-200 font-bold">Division: {selectedDivision} ▼</span>
            <span className="text-slate-500">|</span>
            <span className="text-emerald-400 font-bold">District: {selectedDistrict} ▼</span>
            <span className="text-slate-500">|</span>
            <span className="text-amber-300 font-bold">Area: {selectedThana} ▼</span>
            <button
              onClick={onOpenDistrictModal}
              className="ml-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full transition cursor-pointer"
            >
              Change
            </button>
          </div>
        </div>

        {/* Notifications Dropdown Button */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold px-3 py-1 rounded-full border border-slate-700 transition"
          >
            <Bell className="w-3.5 h-3.5 text-amber-400" />
            <span>3 Notifications</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          </button>

          {/* Notifications Popup */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl p-3 text-slate-900 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                <span className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-blue-600" />
                  <span>Smart Location Alerts ({selectedDistrict})</span>
                </span>
                <button onClick={() => setShowNotifications(false)} className="p-1 rounded text-slate-400 hover:text-slate-700">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {NOTIFICATIONS.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:bg-blue-50/50 transition text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{n.title}</span>
                      <span className="text-[10px] font-normal text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-tight">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ROW 2: Navigation Buttons (Policy Center, Help Center, Matrix, AI, Emergency) */}
      <div className="bg-slate-900 text-slate-200 px-4 py-2 text-xs flex flex-wrap items-center justify-center sm:justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none py-0.5 justify-center sm:justify-start">
          
          {/* Policy Center */}
          {onOpenPolicyCenter && (
            <button
              onClick={() => onOpenPolicyCenter()}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-3 py-1 rounded-full shadow-2xs transition shrink-0 cursor-pointer"
              title="Open Central Policy & Legal Center"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
              <span>🟢 Policy Center</span>
            </button>
          )}

          {/* Help Center */}
          <button
            onClick={onOpenHelpCenter}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-3 py-1 rounded-full shadow-2xs transition shrink-0 cursor-pointer"
            title="Open Help & User Information Center"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-200" />
            <span>📚 Help Center</span>
          </button>

          {/* SRS Permission Matrix */}
          <button
            onClick={onOpenRoleMatrix}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-extrabold px-3 py-1 rounded-full border border-amber-500/40 transition shrink-0 cursor-pointer"
            title="Inspect System Role Permission Matrix"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>🛡 Permission Matrix</span>
          </button>

          {/* Smart Health AI Assistant */}
          <button
            onClick={onOpenAIAdvisor}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-3 py-1 rounded-full transition shrink-0 cursor-pointer"
            title="Open Location-Aware Smart Health AI Assistant"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-200" />
            <span>🤖 Smart Health AI</span>
          </button>

          {/* Emergency Center */}
          <button
            onClick={onOpenEmergencySOS}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-black px-3.5 py-1 rounded-full transition shadow-md animate-pulse shrink-0 cursor-pointer"
            title="24/7 Emergency Ambulance, Hospital & SOS Center"
          >
            <PhoneCall className="w-3.5 h-3.5 text-white" />
            <span>🚨 Emergency Center</span>
          </button>

        </div>
      </div>

      {/* ROW 3: Live Statistics Bar */}
      <div className="bg-slate-100 border-b border-slate-200 px-4 py-1.5 text-[11px] font-bold text-slate-700 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between sm:justify-center gap-4 sm:gap-8 whitespace-nowrap">
          <div className="flex items-center gap-1 text-emerald-800">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>📊 <strong>{stats.nurses}</strong> Nurses</span>
          </div>

          <span className="text-slate-300">|</span>

          <div className="flex items-center gap-1 text-amber-800">
            <Store className="w-3.5 h-3.5 text-amber-600" />
            <span>💊 <strong>{stats.pharmacies}</strong> Pharmacies</span>
          </div>

          <span className="text-slate-300">|</span>

          <div className="flex items-center gap-1 text-blue-800">
            <Hospital className="w-3.5 h-3.5 text-blue-600" />
            <span>🏥 <strong>{stats.hospitals}</strong> Hospitals</span>
          </div>

          <span className="text-slate-300">|</span>

          <div className="flex items-center gap-1 text-red-800">
            <Ambulance className="w-3.5 h-3.5 text-red-600" />
            <span>🚑 <strong>{stats.ambulances}</strong> Ambulances</span>
          </div>

          <span className="text-slate-300">|</span>

          <div className="flex items-center gap-1 text-purple-800">
            <Heart className="w-3.5 h-3.5 text-purple-600 fill-purple-600/30" />
            <span>❤️ <strong>{stats.campaigns}</strong> Health Campaigns</span>
          </div>
        </div>
      </div>

      {/* ROW 4: Main Brand Logo & Portal Switcher Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        
        {/* Enterprise Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shrink-0">
            <HeartPulse className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 flex items-center gap-2">
              <span>HealthConnect Bangladesh</span>
              <span className="text-[10px] font-extrabold tracking-wider text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 uppercase">
                {selectedDistrict} Hub
              </span>
            </h1>
            <p className="text-xs text-slate-500 hidden sm:block font-medium">
              Enterprise Digital Healthcare Platform • Medicine Delivery • Certified Nurses • 24/7 SOS
            </p>
          </div>
        </div>

        {/* Customer Quick Navigation Tabs */}
        {currentRole === 'customer' && (
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveCustomerTab('medicines')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeCustomerTab === 'medicines'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Medicine & Stock</span>
            </button>
            <button
              onClick={() => setActiveCustomerTab('nurses')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeCustomerTab === 'nurses'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Book Licensed Nurse</span>
            </button>
            <button
              onClick={() => setActiveCustomerTab('orders')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeCustomerTab === 'orders'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <PackageCheck className="w-3.5 h-3.5" />
              <span>My Orders</span>
            </button>
            <button
              onClick={() => setActiveCustomerTab('bookings')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeCustomerTab === 'bookings'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Nurse Bookings</span>
            </button>
          </nav>
        )}

        {/* Right Action Controls: Cart & Role Switcher */}
        <div className="flex items-center gap-3">
          {currentRole === 'customer' && (
            <button
              onClick={onOpenCart}
              className="relative bg-slate-100 hover:bg-slate-200 text-slate-800 p-2.5 rounded-xl border border-slate-200 transition flex items-center justify-center cursor-pointer"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* User Role Selector Dropdown */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 px-2 hidden sm:inline-block">Portal:</span>
            <button
              onClick={() => onRoleChange('customer')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                currentRole === 'customer'
                  ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Patient</span>
            </button>
            <button
              onClick={() => onRoleChange('pharmacy')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                currentRole === 'pharmacy'
                  ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pharmacy</span>
            </button>
            <button
              onClick={() => onRoleChange('nurse')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                currentRole === 'nurse'
                  ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nurse</span>
            </button>
            <button
              onClick={() => onRoleChange('admin')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                currentRole === 'admin'
                  ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
            <button
              onClick={() => onRoleChange('superadmin')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                currentRole === 'superadmin'
                  ? 'bg-slate-900 text-amber-400 shadow-xs border border-slate-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Super Admin</span>
            </button>
          </div>
        </div>

      </div>
    </header>
  );
};
