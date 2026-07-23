import React, { useState } from 'react';
import {
  Pharmacy,
  Medicine,
  MedicineOrder,
  MedicineCategory,
  District,
  VendorWallet,
  SettlementPayout,
  BulkUploadLog,
  PrescriptionRequest,
  PrescriptionQuotation
} from '../types';
import {
  Store,
  Pill,
  Plus,
  Package,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Edit2,
  Trash2,
  AlertTriangle,
  Upload,
  Wallet,
  ArrowUpRight,
  FileSpreadsheet,
  FileText,
  History,
  Layers,
  Sparkles
} from 'lucide-react';
import { WithdrawalModal } from './WithdrawalModal';
import { BulkUploadModal } from './BulkUploadModal';
import { PrescriptionQuotationModal } from './PrescriptionQuotationModal';

interface PharmacyViewProps {
  pharmacy: Pharmacy;
  medicines: Medicine[];
  orders: MedicineOrder[];
  selectedDistrict: District;
  vendorWallet?: VendorWallet;
  settlementPayouts?: SettlementPayout[];
  prescriptionRequests?: PrescriptionRequest[];
  bulkUploadLogs?: BulkUploadLog[];
  onAddMedicine: (newMed: Omit<Medicine, 'id'>) => void;
  onUpdateMedicine: (med: Medicine) => void;
  onDeleteMedicine: (medicineId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: MedicineOrder['status']) => void;
  onRequestWithdrawal?: (amount: number, paymentMethod: 'bKash' | 'Nagad' | 'Bank Transfer', accountDetails: string) => void;
  onBulkImportMedicines?: (newMedicines: Omit<Medicine, 'id'>[], log: Omit<BulkUploadLog, 'id'>) => void;
  onSubmitQuotation?: (requestId: string, quotation: Omit<PrescriptionQuotation, 'id' | 'createdAt'>) => void;
}

const CATEGORIES: MedicineCategory[] = [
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

export const PharmacyView: React.FC<PharmacyViewProps> = ({
  pharmacy,
  medicines,
  orders,
  selectedDistrict,
  vendorWallet,
  settlementPayouts = [],
  prescriptionRequests = [],
  bulkUploadLogs = [],
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
  onUpdateOrderStatus,
  onRequestWithdrawal,
  onBulkImportMedicines,
  onSubmitQuotation,
}) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'prescriptions' | 'orders' | 'earnings' | 'bulk_history'>('inventory');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [selectedRequestForQuotation, setSelectedRequestForQuotation] = useState<PrescriptionRequest | null>(null);

  // New Medicine Form State
  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [company, setCompany] = useState('');
  const [strength, setStrength] = useState('');
  const [category, setCategory] = useState<MedicineCategory>('Painkiller');
  const [price, setPrice] = useState<number>(50);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [stock, setStock] = useState<number>(100);
  const [expiryDate, setExpiryDate] = useState('2028-06-30');
  const [requiresPrescription, setRequiresPrescription] = useState(false);

  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);

  const pharmacyMedicines = medicines.filter((m) => m.pharmacyId === pharmacy.id);
  const pharmacyOrders = orders.filter((o) => o.pharmacyId === pharmacy.id);

  // Filter prescription requests relevant for this pharmacy
  const pharmacyPrescriptionRequests = prescriptionRequests.filter(
    (pr) => pr.selectedPharmacyId === 'all' || pr.selectedPharmacyId === pharmacy.id
  );

  const lowStockMedicines = pharmacyMedicines.filter((m) => m.stock < 15);
  const todayStr = new Date().toISOString().split('T')[0];
  const expiredMedicines = pharmacyMedicines.filter((m) => m.expiryDate < todayStr);

  const totalEarnings = pharmacyOrders
    .filter((o) => o.status === 'Delivered')
    .reduce((acc, o) => acc + o.totalPrice, 0);

  const pendingOrders = pharmacyOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled');

  const handleAddMedicineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !genericName) return;

    onAddMedicine({
      pharmacyId: pharmacy.id,
      pharmacyName: pharmacy.name,
      name,
      genericName,
      company,
      strength,
      category,
      price: Number(price),
      discountPercent: Number(discountPercent),
      stock: Number(stock),
      expiryDate,
      requiresPrescription,
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=300',
    });

    setIsAddModalOpen(false);
    // Reset
    setName('');
    setGenericName('');
    setCompany('');
  };

  return (
    <div className="space-y-6">
      {/* Pharmacy Header Profile */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img src={pharmacy.logo} alt={pharmacy.name} className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{pharmacy.name}</h2>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                  pharmacy.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {pharmacy.status === 'approved' ? '✓ DGDA Approved' : '⏳ License Verification Pending'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              📍 {pharmacy.address} • License: <strong className="text-slate-800">{pharmacy.licenseNo}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* BRD Feature 1: Bulk Upload Trigger Button */}
          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-xs flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Bulk Upload Stock (CSV/Excel)</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Single Medicine</span>
          </button>
        </div>
      </div>

      {/* Pharmacy Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-slate-500 text-[11px] font-semibold block uppercase">Total Catalog Items</span>
          <span className="text-lg font-bold text-slate-900">{pharmacyMedicines.length} Medicines</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-amber-700 text-[11px] font-semibold block uppercase">Low Stock Alert (&lt;15)</span>
          <span className="text-lg font-bold text-amber-800">{lowStockMedicines.length} Items</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-rose-700 text-[11px] font-semibold block uppercase">Expired Items</span>
          <span className="text-lg font-bold text-rose-800">{expiredMedicines.length} Items</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-blue-700 text-[11px] font-semibold block uppercase">Prescription Quotes</span>
          <span className="text-lg font-bold text-blue-800">{pharmacyPrescriptionRequests.length} Pending</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'inventory' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Live Medicine Inventory ({pharmacyMedicines.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'prescriptions' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Prescription Requests ({pharmacyPrescriptionRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'orders' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Orders Queue ({pendingOrders.length} Pending)</span>
        </button>

        <button
          onClick={() => setActiveTab('bulk_history')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'bulk_history' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Bulk Upload History ({bulkUploadLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'earnings' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Sales & Revenue Report</span>
        </button>
      </div>

      {/* TAB 1: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">Stock & Price Control Table</h3>
            <span className="text-xs text-slate-500">Total Listed: {pharmacyMedicines.length} Medicines</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Medicine Name</th>
                  <th className="p-3.5">Generic & Company</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Unit Price</th>
                  <th className="p-3.5">Live Stock</th>
                  <th className="p-3.5">Rx Policy</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pharmacyMedicines.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50 transition">
                    <td className="p-3.5 font-bold text-slate-900">
                      {med.name} <span className="text-[10px] text-slate-500">({med.strength})</span>
                    </td>
                    <td className="p-3.5 text-slate-600">
                      <div>{med.genericName}</div>
                      <div className="text-[10px] text-slate-400">{med.company}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-[11px] text-blue-700 font-medium">
                        {med.category}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">৳{med.price}</td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${med.stock > 10 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {med.stock} pcs
                        </span>
                        <button
                          onClick={() => onUpdateMedicine({ ...med, stock: med.stock + 50 })}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-medium"
                        >
                          +50 Stock
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5">
                      {med.requiresPrescription ? (
                        <span className="text-red-700 font-bold text-[10px] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                          Rx Required
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[10px]">OTC Free</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => onDeleteMedicine(med.id)}
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PRESCRIPTION REQUESTS & QUOTATIONS */}
      {activeTab === 'prescriptions' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs space-y-4">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900">BRD Feature 2: Patient Prescription Quotations</h3>
              <p className="text-xs text-slate-500">
                Review patient uploaded prescriptions, match medicines, suggest generic alternatives, & prepare price quotations
              </p>
            </div>
          </div>

          <div className="p-4">
            {pharmacyPrescriptionRequests.length === 0 ? (
              <div className="p-12 text-center text-slate-500 space-y-2">
                <FileText className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-700">No Pending Prescription Requests</p>
                <p className="text-xs">When patients upload a prescription for {pharmacy.name}, they will appear here for quotation.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pharmacyPrescriptionRequests.map((req) => (
                  <div key={req.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 hover:bg-white transition space-y-3 shadow-2xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{req.patientName}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">📍 {req.deliveryAddress}</p>
                        <p className="text-xs text-slate-500">👨‍⚕️ Doctor: <strong className="text-slate-800">{req.doctorName || 'General'}</strong> • Date: {req.prescriptionDate}</p>
                      </div>

                      <img src={req.prescriptionUrl} alt="Prescription" className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-2xs" />
                    </div>

                    {req.specialInstructions && (
                      <div className="p-2 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900">
                        <strong>Patient Note:</strong> {req.specialInstructions}
                      </div>
                    )}

                    <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-medium">Uploaded: {req.createdAt}</span>

                      <button
                        onClick={() => setSelectedRequestForQuotation(req)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow-xs flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Prepare Quotation</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BULK UPLOAD HISTORY LOGS */}
      {activeTab === 'bulk_history' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Bulk Upload History & Audit Logs</h3>
              <p className="text-xs text-slate-500">List of past bulk catalog updates and validation error reports</p>
            </div>

            <button
              onClick={() => setIsBulkModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>New Bulk Import</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            {bulkUploadLogs.length === 0 ? (
              <div className="p-12 text-center text-slate-500 space-y-2">
                <History className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-700">No Bulk Upload History Recorded Yet</p>
                <p className="text-xs">Perform a bulk CSV / Excel import to view audit logs and error history.</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Upload Date</th>
                    <th className="p-3.5">File Name</th>
                    <th className="p-3.5">Format</th>
                    <th className="p-3.5">Total Rows</th>
                    <th className="p-3.5">Imported</th>
                    <th className="p-3.5">Errors</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {bulkUploadLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3.5 text-slate-900 font-bold">{log.uploadDate}</td>
                      <td className="p-3.5 text-slate-800 font-semibold">{log.fileName}</td>
                      <td className="p-3.5 text-slate-500">{log.fileType}</td>
                      <td className="p-3.5 font-bold text-slate-900">{log.totalRows}</td>
                      <td className="p-3.5 font-bold text-emerald-700">{log.successCount}</td>
                      <td className="p-3.5 font-bold text-rose-600">{log.errorCount}</td>
                      <td className="p-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          log.status === 'Completed' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS QUEUE */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">Incoming Prescription Orders</h3>
            <span className="text-xs text-slate-500">{pharmacyOrders.length} Total Orders</span>
          </div>

          <div className="divide-y divide-slate-100">
            {pharmacyOrders.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">No orders received yet.</div>
            ) : (
              pharmacyOrders.map((ord) => (
                <div key={ord.id} className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">Order #{ord.id}</span>
                      <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-bold px-2 py-0.5 rounded-full">
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      👤 {ord.customerName} ({ord.customerPhone}) • 📍 {ord.deliveryAddress}
                    </p>
                    <p className="text-xs text-slate-500">
                      Medicines: {ord.items.map((i) => `${i.medicine.name} (x${i.quantity})`).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-bold text-slate-900 text-sm">৳{ord.totalPrice}</span>

                    <select
                      value={ord.status}
                      onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as MedicineOrder['status'])}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Packed">Packed</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: EARNINGS & REVENUE */}
      {activeTab === 'earnings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-slate-500 text-[11px] font-semibold uppercase block">Total Sales</span>
              <span className="text-xl font-extrabold text-slate-900">৳{totalEarnings}</span>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
              <span className="text-emerald-700 text-[11px] font-semibold uppercase block">Available for Withdrawal</span>
              <span className="text-xl font-extrabold text-emerald-800">৳{vendorWallet?.availableBalance || totalEarnings * 0.85}</span>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 flex items-center justify-between">
              <div>
                <span className="text-blue-700 text-[11px] font-semibold uppercase block">Payout Status</span>
                <span className="text-xs font-bold text-blue-900">Instant bKash/Bank Transfer</span>
              </div>
              <button
                onClick={() => setIsWithdrawalModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition"
              >
                Withdraw
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK UPLOAD MODAL */}
      {onBulkImportMedicines && (
        <BulkUploadModal
          isOpen={isBulkModalOpen}
          onClose={() => setIsBulkModalOpen(false)}
          pharmacyId={pharmacy.id}
          pharmacyName={pharmacy.name}
          existingMedicines={pharmacyMedicines}
          onImportMedicines={(newMeds, log) => {
            onBulkImportMedicines(newMeds, log);
          }}
        />
      )}

      {/* PRESCRIPTION QUOTATION MODAL */}
      {onSubmitQuotation && (
        <PrescriptionQuotationModal
          isOpen={!!selectedRequestForQuotation}
          onClose={() => setSelectedRequestForQuotation(null)}
          request={selectedRequestForQuotation}
          pharmacy={pharmacy}
          pharmacyMedicines={pharmacyMedicines}
          onSubmitQuotation={(reqId, quote) => {
            onSubmitQuotation(reqId, quote);
            setSelectedRequestForQuotation(null);
          }}
        />
      )}

      {/* WITHDRAWAL MODAL */}
      {onRequestWithdrawal && (
        <WithdrawalModal
          isOpen={isWithdrawalModalOpen}
          onClose={() => setIsWithdrawalModalOpen(false)}
          availableBalance={vendorWallet?.availableBalance || totalEarnings * 0.85}
          onSubmitWithdrawal={(amt, pm, acc) => {
            onRequestWithdrawal(amt, pm, acc);
          }}
        />
      )}

      {/* SINGLE MEDICINE ADD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-slate-900">Add New Medicine</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedicineSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Medicine Brand Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Napa Extend"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Generic Name</label>
                  <input
                    type="text"
                    value={genericName}
                    onChange={(e) => setGenericName(e.target.value)}
                    required
                    placeholder="e.g. Paracetamol"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Manufacturer / Company</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    required
                    placeholder="e.g. Square Pharma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Strength</label>
                  <input
                    type="text"
                    value={strength}
                    onChange={(e) => setStrength(e.target.value)}
                    placeholder="e.g. 665 mg"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Unit Price (৳)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Initial Stock</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="rx"
                  checked={requiresPrescription}
                  onChange={(e) => setRequiresPrescription(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <label htmlFor="rx" className="text-xs text-slate-700 font-medium">
                  Requires Doctor Prescription (Rx Restricted)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700"
                >
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
