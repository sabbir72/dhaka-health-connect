import React, { useState } from 'react';
import {
  Medicine,
  Pharmacy,
  Nurse,
  MedicineOrder,
  NurseBooking,
  Review,
  District,
  NurseServiceType,
  MedicineCategory,
  InstantNurseRequest,
  InstantNurseOffer,
  NurseContract,
  PrescriptionRequest
} from '../types';
import {
  Search,
  Filter,
  ShoppingBag,
  UserCheck,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Truck,
  Building2,
  Pill,
  ChevronRight,
  Plus,
  FileText,
  Calendar,
  XCircle,
  Sparkles,
  PhoneCall,
  Zap,
  Repeat,
  Send,
  Mic,
  Award,
  Upload,
  FileCheck
} from 'lucide-react';

interface CustomerViewProps {
  activeTab: 'medicines' | 'nurses' | 'orders' | 'bookings';
  setActiveTab: (tab: 'medicines' | 'nurses' | 'orders' | 'bookings') => void;
  selectedDistrict: District;
  selectedThana: string;
  medicines: Medicine[];
  pharmacies: Pharmacy[];
  nurses: Nurse[];
  orders: MedicineOrder[];
  bookings: NurseBooking[];
  instantRequests: InstantNurseRequest[];
  contracts: NurseContract[];
  reviews: Review[];
  prescriptionRequests?: PrescriptionRequest[];
  onAddToCart: (medicine: Medicine) => void;
  onOpenNurseBooking: (nurse: Nurse) => void;
  onOpenInstantModal: () => void;
  onOpenScheduledModal: (nurse?: Nurse) => void;
  onSelectOffer: (requestId: string, offer: InstantNurseOffer) => void;
  onCancelOrder: (orderId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onCancelInstantRequest: (requestId: string) => void;
  onOpenReviewWriter: (type: 'pharmacy' | 'nurse', id: string, name: string) => void;
  onOpenAIAdvisor: () => void;
  onOpenPrescriptionUploadModal?: () => void;
  onOpenPrescriptionDetailsModal?: (req: PrescriptionRequest) => void;
}

const MEDICINE_CATEGORIES: MedicineCategory[] = [
  'Painkiller',
  'Antibiotic',
  'Gastric / Antacid',
  'Diabetes',
  'Heart & BP',
  'Vitamin & Supplement',
  'Baby Care',
  'First Aid & Surgical',
  'Respiratory & Cold',
];

const NURSE_SERVICES: NurseServiceType[] = [
  'Injection',
  'Saline Push',
  'Blood Pressure',
  'Blood Sugar Test',
  'Dressing',
  'Catheter Care',
  'Elderly Care',
  'Home Visit',
  'Baby Care',
  'Post Operation Care',
  'ICU Support (Home)',
];

export const CustomerView: React.FC<CustomerViewProps> = ({
  activeTab,
  setActiveTab,
  selectedDistrict,
  selectedThana,
  medicines,
  pharmacies,
  nurses,
  orders,
  bookings,
  instantRequests,
  contracts,
  reviews,
  prescriptionRequests,
  onAddToCart,
  onOpenNurseBooking,
  onOpenInstantModal,
  onOpenScheduledModal,
  onSelectOffer,
  onCancelOrder,
  onCancelBooking,
  onCancelInstantRequest,
  onOpenReviewWriter,
  onOpenAIAdvisor,
  onOpenPrescriptionUploadModal,
  onOpenPrescriptionDetailsModal,
}) => {
  const [careSubTab, setCareSubTab] = useState<'instant' | 'scheduled' | 'contracts'>('instant');
  // Medicine Search & Filters
  const [medQuery, setMedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [rxOnlyFilter, setRxOnlyFilter] = useState(false);
  const [inStockOnlyFilter, setInStockOnlyFilter] = useState(false);
  const [selectedPharmacyFilter, setSelectedPharmacyFilter] = useState<string>('All');

  // Nurse Search & Filters
  const [nurseQuery, setNurseQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [selectedServiceFilter, setSelectedServiceFilter] = useState<string>('All');
  const [minExpFilter, setMinExpFilter] = useState<number>(0);

  // Filter approved pharmacies only for marketplace
  const approvedPharmacies = pharmacies.filter((p) => p.status === 'approved' && p.district === selectedDistrict);
  const approvedPharmacyIds = new Set(approvedPharmacies.map((p) => p.id));

  // Filter medicines from approved pharmacies
  const filteredMedicines = medicines.filter((med) => {
    if (!approvedPharmacyIds.has(med.pharmacyId)) return false;
    if (selectedPharmacyFilter !== 'All' && med.pharmacyId !== selectedPharmacyFilter) return false;
    if (selectedCategory !== 'All' && med.category !== selectedCategory) return false;
    if (rxOnlyFilter && !med.requiresPrescription) return false;
    if (inStockOnlyFilter && med.stock <= 0) return false;

    const q = medQuery.toLowerCase();
    return (
      med.name.toLowerCase().includes(q) ||
      med.genericName.toLowerCase().includes(q) ||
      med.company.toLowerCase().includes(q) ||
      med.pharmacyName.toLowerCase().includes(q)
    );
  });

  // Filter approved nurses for marketplace
  const approvedNurses = nurses.filter(
    (n) => n.status === 'approved' && n.district === selectedDistrict
  );

  const filteredNurses = approvedNurses.filter((nurse) => {
    if (selectedGender !== 'All' && nurse.gender !== selectedGender) return false;
    if (selectedServiceFilter !== 'All' && !nurse.services.includes(selectedServiceFilter as any)) return false;
    if (nurse.experienceYears < minExpFilter) return false;

    const q = nurseQuery.toLowerCase();
    return (
      nurse.name.toLowerCase().includes(q) ||
      nurse.specialization.toLowerCase().includes(q) ||
      nurse.thana.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Hero Banner with District Overview */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 border border-blue-800/40 p-6 shadow-xs text-white">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>{selectedDistrict} District Healthcare Network Active</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Online Medicine & Certified Home Nurse Booking
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
              Serving <strong className="text-white">{selectedThana}, {selectedDistrict}</strong>. Order authentic medicines with live pharmacy stock or book licensed nurses for home care visits.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-700/80 text-xs">
            <div className="text-center px-3 border-r border-slate-700">
              <div className="text-lg font-bold text-blue-400">{approvedPharmacies.length}</div>
              <div className="text-[10px] text-slate-400">Pharmacies</div>
            </div>
            <div className="text-center px-3 border-r border-slate-700">
              <div className="text-lg font-bold text-blue-400">{approvedNurses.length}</div>
              <div className="text-[10px] text-slate-400">Nurses</div>
            </div>
            <div className="text-center px-3">
              <div className="text-lg font-bold text-emerald-400">25 Min</div>
              <div className="text-[10px] text-slate-400">Avg Delivery</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('medicines')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'medicines'
              ? 'bg-blue-600 text-white shadow-xs font-bold'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Medicine Store & Live Stock ({filteredMedicines.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('nurses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'nurses'
              ? 'bg-blue-600 text-white shadow-xs font-bold'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Book Home Care Nurse ({filteredNurses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-blue-600 text-white shadow-xs font-bold'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>My Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'bg-blue-600 text-white shadow-xs font-bold'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Nurse Bookings ({bookings.length})</span>
        </button>
      </div>

      {/* TAB 1: MEDICINES & PHARMACY LIVE STOCK */}
      {activeTab === 'medicines' && (
        <div className="space-y-5">
          
          {/* BRD Feature 2: Prescription Upload Callout Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2">
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
                  BRD Feature 2 • Prescription Ordering
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Max 30 Days Validity Rule Enforced
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Have a Doctor's Prescription?</h3>
              <p className="text-xs text-slate-300">
                Upload your doctor's prescription (JPEG/PNG/PDF). Partner pharmacies in <strong className="text-white">{selectedDistrict} ({selectedThana})</strong> will check stock & send custom quotations directly to your account.
              </p>
            </div>

            <button
              onClick={() => onOpenPrescriptionUploadModal && onOpenPrescriptionUploadModal()}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition shadow-lg shrink-0 flex items-center gap-2 border border-blue-400/30"
            >
              <Upload className="w-4 h-4 text-white" />
              <span>Upload Prescription Now</span>
            </button>
          </div>

          {/* Active Prescription Requests Status Cards */}
          {prescriptionRequests && prescriptionRequests.length > 0 && (
            <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-blue-950 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-700" />
                  <span>My Prescription Requests & Quotations ({prescriptionRequests.length})</span>
                </h4>
                <span className="text-[10px] text-blue-700 font-medium">Click to review quotation & pay</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {prescriptionRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white border border-blue-200 rounded-xl p-3 flex items-center justify-between shadow-2xs hover:border-blue-400 transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-900 text-xs">Doctor: {req.doctorName || 'Rx Document'}</strong>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                          req.status === 'Quoted'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 animate-pulse'
                            : req.status === 'Accepted'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}>
                          {req.status === 'Quoted' ? '⚡ Quote Received!' : req.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Date: {req.prescriptionDate} • {req.selectedPharmacyName || 'All Local Pharmacies'}
                      </p>
                    </div>

                    <button
                      onClick={() => onOpenPrescriptionDetailsModal && onOpenPrescriptionDetailsModal(req)}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg transition shrink-0"
                    >
                      {req.quotation ? `View Quote (৳${req.quotation.totalPrice})` : 'View Details'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search & Filter Controls */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={medQuery}
                  onChange={(e) => setMedQuery(e.target.value)}
                  placeholder="Search by Medicine Name, Generic Name (e.g. Paracetamol, Omeprazole), Brand, or Pharmacy..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
                <button
                  onClick={() => setRxOnlyFilter(!rxOnlyFilter)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition border whitespace-nowrap ${
                    rxOnlyFilter
                      ? 'bg-red-50 text-red-700 border-red-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                  }`}
                >
                  Rx Prescription Only
                </button>

                <button
                  onClick={() => setInStockOnlyFilter(!inStockOnlyFilter)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition border whitespace-nowrap ${
                    inStockOnlyFilter
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                  }`}
                >
                  In Stock Only
                </button>
              </div>
            </div>

            {/* Category Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === 'All'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                All Categories
              </button>
              {MEDICINE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Medicines Grid */}
          {filteredMedicines.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
              <Pill className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">No medicines found in {selectedDistrict}</p>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your generic search term or category filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMedicines.map((med) => {
                const isOutOfStock = med.stock <= 0;
                return (
                  <div
                    key={med.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:border-blue-300 transition shadow-xs group"
                  >
                    <div>
                      {/* Image & Stock Badge */}
                      <div className="relative h-36 bg-slate-50 rounded-xl overflow-hidden mb-3 border border-slate-200">
                        {med.image ? (
                          <img src={med.image} alt={med.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <Pill className="w-10 h-10" />
                          </div>
                        )}

                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          {med.requiresPrescription && (
                            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                              Rx Required
                            </span>
                          )}
                          {med.discountPercent > 0 && (
                            <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                              {med.discountPercent}% OFF
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-2 right-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-xs flex items-center gap-1 ${
                              isOutOfStock
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isOutOfStock ? 'bg-red-500' : 'bg-emerald-500'}`} />
                            {isOutOfStock ? 'Out of Stock' : `Stock: ${med.stock}`}
                          </span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition">
                            {med.name}
                          </h3>
                          <span className="text-[11px] font-mono text-slate-500">{med.strength}</span>
                        </div>

                        <div className="text-[11px] text-slate-500">
                          Generic: <strong className="text-slate-800">{med.genericName}</strong>
                        </div>

                        <div className="text-[11px] text-slate-500">
                          Company: {med.company}
                        </div>

                        <div className="text-[11px] text-blue-600 flex items-center gap-1 mt-1 font-medium">
                          <Building2 className="w-3 h-3 text-blue-600" />
                          <span className="truncate">{med.pharmacyName}</span>
                        </div>
                      </div>
                    </div>

                    {/* Price & Cart Action */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-base font-bold text-slate-900">
                          ৳{med.price}{' '}
                          <span className="text-[10px] text-slate-500 font-normal">/ strip</span>
                        </div>
                        <div className="text-[10px] text-slate-400">Exp: {med.expiryDate}</div>
                      </div>

                      <button
                        onClick={() => onAddToCart(med)}
                        disabled={isOutOfStock}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-3 py-1.5 rounded-xl font-bold text-xs transition shadow-xs flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BOOK LICENSED NURSES */}
      {activeTab === 'nurses' && (
        <div className="space-y-5">
          {/* BRD V1.0 - Two Primary Nurse Service Models Hero Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Service Type 01: Instant Nurse Request */}
            <div className="bg-gradient-to-br from-amber-600 via-orange-600 to-red-600 rounded-3xl p-6 text-white shadow-lg border border-orange-700 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 text-amber-100 px-2.5 py-0.5 rounded-full">
                    BRD Service Type 01
                  </span>
                  <span className="text-xs font-bold text-amber-200 bg-black/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 animate-pulse text-amber-300" />
                    <span>On-Demand Nearby</span>
                  </span>
                </div>

                <h3 className="text-lg font-black mt-3 text-white">Instant On-Demand Nurse Request</h3>
                <p className="text-xs text-amber-100 mt-1 leading-relaxed">
                  Urgent home medical emergency or saline push needed right now? Broadcast your GPS location to all nearby online BNMC verified nurses in {selectedDistrict}. Receive live offers and select your preferred nurse in minutes.
                </p>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-amber-100 font-medium">Uber/Pathao style live bidding</span>
                <button
                  onClick={onOpenInstantModal}
                  className="bg-white hover:bg-amber-50 text-slate-950 font-black px-4 py-2 rounded-2xl shadow-md text-xs flex items-center gap-1.5 transition"
                >
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span>Request Instant Nurse Now</span>
                </button>
              </div>
            </div>

            {/* Service Type 02: Scheduled Nurse Booking & Contract */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-lg border border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-0.5 rounded-full">
                    BRD Service Type 02
                  </span>
                  <span className="text-xs font-bold text-blue-400 bg-slate-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Repeat className="w-3.5 h-3.5 text-blue-400" />
                    <span>Advance & Contract</span>
                  </span>
                </div>

                <h3 className="text-lg font-black mt-3 text-white">Scheduled Care & 30-Day Contracts</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Planning ahead or need daily elderly/ICU home care? Reserve advance single visit time slots or set up a 30-day long-term care contract with daily automated nurse schedule locking.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">Daily / Weekly / Monthly packages</span>
                <button
                  onClick={() => onOpenScheduledModal(null)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-2xl shadow-md text-xs flex items-center gap-1.5 transition"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Advance / Contract</span>
                </button>
              </div>
            </div>

          </div>

          {/* Nurse Search & Filters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={nurseQuery}
                  onChange={(e) => setNurseQuery(e.target.value)}
                  placeholder="Search Nurse by Name, Specialization, or Thana in Dhaka..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-xl px-3 py-2.5"
                >
                  <option value="All">All Genders</option>
                  <option value="Female">Female Nurse</option>
                  <option value="Male">Male Nurse</option>
                </select>

                <select
                  value={selectedServiceFilter}
                  onChange={(e) => setSelectedServiceFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-xl px-3 py-2.5"
                >
                  <option value="All">All Service Types</option>
                  {NURSE_SERVICES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Nurses Grid */}
          {filteredNurses.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
              <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">No available nurses match your filter in {selectedDistrict}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNurses.map((nurse) => (
                <div
                  key={nurse.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-300 transition shadow-xs"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start gap-4">
                      <img
                        src={nurse.photo}
                        alt={nurse.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-bold text-slate-900">{nurse.name}</h3>
                          <span className="text-xs font-bold text-slate-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span>{nurse.rating} ({nurse.totalReviews})</span>
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 font-medium mt-0.5">{nurse.specialization}</div>

                        <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-slate-500">
                          <span className="bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-blue-700 font-semibold">
                            {nurse.experienceYears} Years Exp.
                          </span>
                          <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-700">
                            License: {nurse.licenseNo}
                          </span>
                          <span className="flex items-center gap-1 text-slate-600">
                            <MapPin className="w-3 h-3 text-blue-600" />
                            {nurse.thana}, {nurse.district} ({nurse.distanceKm} km away)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Services Chips */}
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Provided Nurse Services:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {nurse.services.map((srv) => (
                          <span key={srv} className="bg-slate-100 text-slate-700 text-[11px] px-2.5 py-0.5 rounded-lg border border-slate-200 font-medium">
                            ✓ {srv}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Booking */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-base font-bold text-slate-900">
                        ৳{nurse.hourlyRate} <span className="text-xs text-slate-500 font-normal">/ Hour</span>
                      </div>
                      <div className="text-[10px] text-emerald-600 font-medium">Available Today for Home Visit</div>
                    </div>

                    <button
                      onClick={() => onOpenNurseBooking(nurse)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-xs flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Book Home Care</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY MEDICINE ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-blue-600" />
            <span>Medicine Delivery Order History</span>
          </h3>

          {orders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">No active medicine orders</p>
              <p className="text-xs text-slate-500 mt-1">Place an order from the medicine store to track real-time delivery.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => {
                const canCancel = ord.status === 'Pending' || ord.status === 'Accepted';
                const isDelivered = ord.status === 'Delivered';

                return (
                  <div key={ord.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <span>Order ID: #{ord.id}</span>
                          <span className="text-xs text-slate-500">({ord.createdAt})</span>
                        </div>
                        <div className="text-xs text-blue-600 font-semibold">{ord.pharmacyName}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full border ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : ord.status === 'Cancelled'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          Status: {ord.status}
                        </span>

                        {canCancel && (
                          <button
                            onClick={() => onCancelOrder(ord.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-bold transition"
                          >
                            Cancel Order
                          </button>
                        )}

                        {isDelivered && (
                          <button
                            onClick={() => onOpenReviewWriter('pharmacy', ord.pharmacyId, ord.pharmacyName)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full text-xs font-bold transition shadow-xs"
                          >
                            ⭐ Review Pharmacy
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Order Progress Tracker */}
                    <div className="grid grid-cols-5 gap-1 text-center text-[10px] font-bold">
                      {['Pending', 'Accepted', 'Packed', 'Out for Delivery', 'Delivered'].map((st, idx) => {
                        const statusOrder = ['Pending', 'Accepted', 'Packed', 'Out for Delivery', 'Delivered'];
                        const currentIdx = statusOrder.indexOf(ord.status);
                        const isDone = currentIdx >= idx && ord.status !== 'Cancelled';

                        return (
                          <div
                            key={st}
                            className={`p-1.5 rounded-lg border transition ${
                              isDone
                                ? 'bg-blue-50 border-blue-200 text-blue-700'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            <div>{st}</div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Items List */}
                    <div className="bg-slate-50 rounded-xl p-3 space-y-2 text-xs border border-slate-100">
                      {ord.items.map((it) => (
                        <div key={it.medicine.id} className="flex justify-between items-center text-slate-700">
                          <span>{it.medicine.name} ({it.medicine.strength}) × {it.quantity}</span>
                          <span className="font-bold text-slate-900">৳{it.medicine.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Address & Payment Info */}
                    <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-1">
                      <div>
                        📍 Address: <strong className="text-slate-800">{ord.deliveryAddress}</strong>
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        Paid via {ord.paymentMethod}: <span className="text-blue-600">৳{ord.totalPrice}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MY NURSE BOOKINGS & CARE SERVICES */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-blue-600" />
              <span>Nurse Care Services Dashboard</span>
            </h3>

            {/* Subtabs for Care Services */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl text-xs font-bold">
              <button
                onClick={() => setCareSubTab('instant')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  careSubTab === 'instant'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Instant On-Demand ({instantRequests.length})</span>
              </button>

              <button
                onClick={() => setCareSubTab('scheduled')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  careSubTab === 'scheduled'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Advance Scheduled ({bookings.length})</span>
              </button>

              <button
                onClick={() => setCareSubTab('contracts')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  careSubTab === 'contracts'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Long-Term Contracts ({contracts.length})</span>
              </button>
            </div>
          </div>

          {/* SUBTAB 1: INSTANT ON-DEMAND REQUESTS */}
          {careSubTab === 'instant' && (
            <div className="space-y-4">
              {instantRequests.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
                  <Zap className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800">No instant nurse requests submitted yet</p>
                  <button
                    onClick={onOpenInstantModal}
                    className="mt-3 bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs"
                  >
                    Broadcast Instant Nurse Request Now
                  </button>
                </div>
              ) : (
                instantRequests.map((req) => (
                  <div key={req.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-300">
                            ⚡ {req.serviceCategory}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">#{req.id}</span>
                          <span className="text-xs text-slate-500">({req.createdAt})</span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 mt-1">
                          Patient: {req.patientName} ({req.patientAge} Yrs, {req.patientGender})
                        </div>
                        <div className="text-xs text-slate-500">📍 {req.fullAddress}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
                          Status: {req.status}
                        </span>

                        {req.status !== 'Service Completed' && req.status !== 'Cancelled' && (
                          <button
                            onClick={() => onCancelInstantRequest(req.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-bold transition"
                          >
                            Cancel Request
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Problem Description */}
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-700">
                      <strong>Condition:</strong> {req.problemDescription}
                    </div>

                    {/* Status Flow Tracker */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center text-[10px] font-bold">
                      {[
                        'Searching Nurse',
                        'Offers Received',
                        'Booking Confirmed',
                        'Nurse On The Way',
                        'Service Completed'
                      ].map((st, idx) => {
                        const flow = [
                          'Searching Nurse',
                          'Offers Received',
                          'Booking Confirmed',
                          'Nurse On The Way',
                          'Service Started',
                          'Service Completed'
                        ];
                        const currentIdx = flow.indexOf(req.status);
                        const isDone = currentIdx >= idx && req.status !== 'Cancelled';

                        return (
                          <div
                            key={st}
                            className={`p-2 rounded-xl border transition ${
                              isDone
                                ? 'bg-amber-500 text-slate-950 font-black border-amber-600'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            {st}
                          </div>
                        );
                      })}
                    </div>

                    {/* OFFERS LISTING FOR PATIENT TO CHOOSE */}
                    {req.status === 'Searching Nurse' && (
                      <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-900 flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
                        <span>Broadcasting request to nearby active nurses in {req.district}... Nurses will submit custom arrival times and charges shortly.</span>
                      </div>
                    )}

                    {req.status === 'Offers Received' && req.offers.length > 0 && (
                      <div className="space-y-3 bg-slate-900 text-white p-5 rounded-2xl border border-slate-800">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                            <Zap className="w-4 h-4" />
                            <span>Received Nurse Bids & Offers ({req.offers.length})</span>
                          </h4>
                          <span className="text-[11px] text-slate-400">Select nurse to lock booking</span>
                        </div>

                        <div className="space-y-3">
                          {req.offers.map((off) => (
                            <div
                              key={off.id}
                              className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={off.nursePhoto}
                                  alt={off.nurseName}
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-600"
                                />
                                <div>
                                  <div className="text-sm font-bold text-white flex items-center gap-2">
                                    <span>{off.nurseName}</span>
                                    <span className="text-amber-400 text-xs">⭐ {off.nurseRating}</span>
                                  </div>
                                  <div className="text-xs text-slate-300 mt-0.5">
                                    📍 {off.distanceKm} km away • {off.nurseExperience} yrs experience
                                  </div>
                                  <p className="text-xs text-slate-400 italic mt-1 font-sans">"{off.message}"</p>
                                </div>
                              </div>

                              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 border-t sm:border-t-0 border-slate-700 pt-3 sm:pt-0">
                                <div className="text-left sm:text-right">
                                  <div className="text-base font-black text-amber-400">৳{off.serviceCharge}</div>
                                  <div className="text-[11px] text-emerald-400 font-bold">ETA: {off.estimatedArrivalTime}</div>
                                </div>

                                <button
                                  onClick={() => onSelectOffer(req.id, off)}
                                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs shadow-md transition"
                                >
                                  Accept & Book Nurse
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* CONFIRMED NURSE OFFER SUMMARY */}
                    {req.selectedOffer && (
                      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs text-emerald-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={req.selectedOffer.nursePhoto}
                            alt={req.selectedOffer.nurseName}
                            className="w-12 h-12 rounded-xl object-cover border border-emerald-300"
                          />
                          <div>
                            <div className="font-bold text-slate-900 text-sm">Selected Nurse: {req.selectedOffer.nurseName}</div>
                            <div className="text-emerald-700">Estimated Arrival: <strong>{req.selectedOffer.estimatedArrivalTime}</strong></div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-bold text-emerald-800">Fee: ৳{req.selectedOffer.serviceCharge}</div>
                          <div className="text-[11px] text-emerald-600">Payment on Nurse Arrival</div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* SUBTAB 2: ADVANCE SCHEDULED VISITS */}
          {careSubTab === 'scheduled' && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
                  <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800">No active scheduled nurse bookings</p>
                  <p className="text-xs text-slate-500 mt-1">Book a certified home nurse for catheter care, saline, or elderly care.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((bk) => {
                    const canCancel = bk.status === 'Pending' || bk.status === 'Accepted';
                    const isCompleted = bk.status === 'Completed';

                    return (
                      <div key={bk.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                        {/* Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                          <div className="flex items-center gap-3">
                            <img src={bk.nursePhoto} alt={bk.nurseName} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                            <div>
                              <div className="text-sm font-bold text-slate-900">{bk.nurseName}</div>
                              <div className="text-xs text-blue-600 font-medium">Service: {bk.serviceType}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                                bk.status === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : bk.status === 'Cancelled'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              Status: {bk.status}
                            </span>

                            {canCancel && (
                              <button
                                onClick={() => onCancelBooking(bk.id)}
                                className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-bold transition"
                              >
                                Cancel Booking
                              </button>
                            )}

                            {isCompleted && (
                              <button
                                onClick={() => onOpenReviewWriter('nurse', bk.nurseId, bk.nurseName)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full text-xs font-bold transition shadow-xs"
                              >
                                ⭐ Review Nurse
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Booking Progress Tracker */}
                        <div className="grid grid-cols-5 gap-1 text-center text-[10px] font-bold">
                          {['Pending', 'Accepted', 'On the Way', 'In Service', 'Completed'].map((st, idx) => {
                            const statusOrder = ['Pending', 'Accepted', 'On the Way', 'In Service', 'Completed'];
                            const currentIdx = statusOrder.indexOf(bk.status);
                            const isDone = currentIdx >= idx && bk.status !== 'Cancelled';

                            return (
                              <div
                                key={st}
                                className={`p-1.5 rounded-lg border transition ${
                                  isDone
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                }`}
                              >
                                <div>{st}</div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Visit Details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <div>
                            📅 Date: <strong className="text-slate-900">{bk.date}</strong>
                          </div>
                          <div>
                            ⏰ Slot: <strong className="text-slate-900">{bk.timeSlot}</strong> ({bk.durationHours} hrs)
                          </div>
                          <div className="sm:col-span-2">
                            📍 Patient Address: <strong className="text-slate-800">{bk.patientAddress}</strong>
                          </div>
                          {bk.notes && (
                            <div className="sm:col-span-2 text-slate-500">
                              📝 Notes: {bk.notes}
                            </div>
                          )}
                        </div>

                        {/* Total */}
                        <div className="flex justify-between items-center text-xs pt-1">
                          <span className="text-slate-500">Paid via {bk.paymentMethod}</span>
                          <span className="text-sm font-bold text-blue-600">৳{bk.totalAmount}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUBTAB 3: LONG-TERM HOME CARE CONTRACTS */}
          {careSubTab === 'contracts' && (
            <div className="space-y-4">
              {contracts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
                  <Repeat className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800">No long-term care contracts active</p>
                  <button
                    onClick={() => onOpenScheduledModal(null)}
                    className="mt-3 bg-purple-600 hover:bg-purple-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs"
                  >
                    Setup 30-Day Long-Term Home Care Contract
                  </button>
                </div>
              ) : (
                contracts.map((ctr) => {
                  const progress = Math.round((ctr.completedVisits / ctr.totalVisits) * 100);

                  return (
                    <div key={ctr.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <span>Contract #{ctr.id}</span>
                            <span className="text-xs bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full font-bold border border-purple-200">
                              {ctr.serviceType}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">Assigned Nurse: <strong className="text-slate-900">{ctr.nurseName}</strong></div>
                        </div>

                        <span className="text-xs font-bold px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full">
                          Status: {ctr.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-purple-50/50 p-3 rounded-xl border border-purple-100">
                        <div>Daily Visit Slot: <strong className="text-slate-900">{ctr.dailyVisitTime} ({ctr.visitFrequency})</strong></div>
                        <div>Contract Dates: <strong className="text-slate-900">{ctr.startDate} to {ctr.endDate}</strong></div>
                        <div>Total Visits: <strong className="text-slate-900">{ctr.totalVisits} Days</strong></div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-600 font-bold">
                          <span>Progress: {ctr.completedVisits} / {ctr.totalVisits} Visits Logged</span>
                          <span>{progress}% Completed</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-purple-600 h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-xs text-slate-500">Paid via Bkash/Nagad: <strong className="text-slate-900">৳{ctr.totalCost}</strong></span>
                        <button
                          onClick={() => onOpenScheduledModal(null)}
                          className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-xl text-xs font-bold transition"
                        >
                          Request Contract Renewal
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
