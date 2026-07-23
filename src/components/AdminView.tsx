import React, { useState } from 'react';
import { Pharmacy, Nurse, MedicineOrder, NurseBooking, Complaint, District, CommissionRule, CommissionLedgerEntry, SettlementPayout, VendorWallet } from '../types';
import {
  ShieldCheck,
  Building2,
  UserCheck,
  CheckCircle2,
  XCircle,
  TrendingUp,
  AlertTriangle,
  FileText,
  Search,
  Check,
  X,
  Package,
  Calendar,
  Percent
} from 'lucide-react';
import { CommissionManagementView } from './CommissionManagementView';

interface AdminViewProps {
  pharmacies: Pharmacy[];
  nurses: Nurse[];
  orders: MedicineOrder[];
  bookings: NurseBooking[];
  complaints: Complaint[];
  selectedDistrict: District;
  commissionRules?: CommissionRule[];
  ledgerEntries?: CommissionLedgerEntry[];
  settlementPayouts?: SettlementPayout[];
  vendorWallets?: VendorWallet[];
  onApprovePharmacy: (pharmacyId: string) => void;
  onRejectPharmacy: (pharmacyId: string) => void;
  onApproveNurse: (nurseId: string) => void;
  onRejectNurse: (nurseId: string) => void;
  onResolveComplaint: (complaintId: string) => void;
  onAddCommissionRule?: (rule: Omit<CommissionRule, 'id' | 'createdAt'>) => void;
  onToggleRuleStatus?: (ruleId: string) => void;
  onApproveSettlement?: (settlementId: string) => void;
  onRejectSettlement?: (settlementId: string, reason?: string) => void;
  onProcessRefundReversal?: (referenceId: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  pharmacies,
  nurses,
  orders,
  bookings,
  complaints,
  selectedDistrict,
  commissionRules = [],
  ledgerEntries = [],
  settlementPayouts = [],
  vendorWallets = [],
  onApprovePharmacy,
  onRejectPharmacy,
  onApproveNurse,
  onRejectNurse,
  onResolveComplaint,
  onAddCommissionRule = () => {},
  onToggleRuleStatus = () => {},
  onApproveSettlement = () => {},
  onRejectSettlement = () => {},
  onProcessRefundReversal = () => {},
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'commission' | 'approvals' | 'monitoring' | 'complaints'>('dashboard');

  const pendingPharmacies = pharmacies.filter((p) => p.status === 'pending');
  const pendingNurses = nurses.filter((n) => n.status === 'pending');

  const totalOrderRevenue = orders
    .filter((o) => o.status === 'Delivered')
    .reduce((acc, o) => acc + o.totalPrice, 0);

  const totalNurseRevenue = bookings
    .filter((b) => b.status === 'Completed')
    .reduce((acc, b) => acc + b.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Admin Executive Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{selectedDistrict} District Super Admin Portal</h2>
            <p className="text-xs text-slate-500">DGDA Pharmacy License Oversight, BNMC Nurse Approvals & Audit Log</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full font-bold">
            {pendingPharmacies.length + pendingNurses.length} Approvals Pending
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>District Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('commission')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'commission' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>Commission & Settlement</span>
        </button>

        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'approvals' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>License Approvals Hub ({pendingPharmacies.length + pendingNurses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('monitoring')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'monitoring' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Master Order & Booking Monitor</span>
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'complaints' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Complaints & Audit ({complaints.length})</span>
        </button>
      </div>

      {/* TAB 1: DASHBOARD STATS */}
      {activeTab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Total Approved Pharmacies</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {pharmacies.filter((p) => p.status === 'approved').length}
              </div>
              <div className="text-[11px] text-blue-600 font-medium mt-2">Verified DGDA Licenses</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Total Approved Nurses</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {nurses.filter((n) => n.status === 'approved').length}
              </div>
              <div className="text-[11px] text-blue-600 font-medium mt-2">BNMC Registered RNs</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Medicine Order Volume</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">৳{totalOrderRevenue.toFixed(0)}</div>
              <div className="text-[11px] text-slate-400 mt-2">{orders.length} total orders</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Nurse Care Volume</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">৳{totalNurseRevenue.toFixed(0)}</div>
              <div className="text-[11px] text-slate-400 mt-2">{bookings.length} total visits</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1.5: COMMISSION & SETTLEMENT */}
      {activeTab === 'commission' && (
        <CommissionManagementView
          commissionRules={commissionRules}
          ledgerEntries={ledgerEntries}
          settlementPayouts={settlementPayouts}
          vendorWallets={vendorWallets}
          orders={orders}
          bookings={bookings}
          onAddCommissionRule={onAddCommissionRule}
          onToggleRuleStatus={onToggleRuleStatus}
          onApproveSettlement={onApproveSettlement}
          onRejectSettlement={onRejectSettlement}
          onProcessRefundReversal={onProcessRefundReversal}
        />
      )}

      {/* TAB 2: APPROVALS HUB */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          {/* Pharmacy Verification Sub-section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Pending Pharmacy License Submissions ({pendingPharmacies.length})</span>
            </h3>

            {pendingPharmacies.length === 0 ? (
              <div className="text-xs text-slate-500 p-4 text-center bg-slate-50 border border-slate-100 rounded-xl">
                ✓ All pharmacy registrations in {selectedDistrict} are verified.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingPharmacies.map((ph) => (
                  <div key={ph.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{ph.name}</div>
                      <div className="text-xs text-slate-500">📍 {ph.address} • Phone: {ph.contact}</div>
                      <div className="text-xs text-amber-700 font-mono mt-1 font-semibold">License No: {ph.licenseNo}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onApprovePharmacy(ph.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow-xs"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve License</span>
                      </button>

                      <button
                        onClick={() => onRejectPharmacy(ph.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200 px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Nurse Verification Sub-section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Pending Nurse BNMC License Submissions ({pendingNurses.length})</span>
            </h3>

            {pendingNurses.length === 0 ? (
              <div className="text-xs text-slate-500 p-4 text-center bg-slate-50 border border-slate-100 rounded-xl">
                ✓ All nurse registrations in {selectedDistrict} are verified.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingNurses.map((nr) => (
                  <div key={nr.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={nr.photo} alt={nr.name} className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
                      <div>
                        <div className="text-sm font-bold text-slate-900">{nr.name}</div>
                        <div className="text-xs text-slate-500">{nr.specialization} • {nr.experienceYears} Yrs Exp</div>
                        <div className="text-xs text-amber-700 font-mono mt-0.5 font-semibold">BNMC License: {nr.licenseNo} | NID: {nr.nidNo}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onApproveNurse(nr.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow-xs"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve RN</span>
                      </button>

                      <button
                        onClick={() => onRejectNurse(nr.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200 px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MASTER MONITORING */}
      {activeTab === 'monitoring' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Live District Operations Feed</h3>
            <p className="text-xs text-slate-500">Real-time oversight of all medicine orders & nurse visits in {selectedDistrict}.</p>

            <div className="space-y-2">
              {orders.map((o) => (
                <div key={o.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs text-slate-700">
                  <div>
                    <span className="font-bold text-blue-600">[Medicine Order]</span> #{o.id} • {o.pharmacyName} → {o.customerName}
                  </div>
                  <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-900 font-mono">{o.status}</span>
                </div>
              ))}

              {bookings.map((b) => (
                <div key={b.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs text-slate-700">
                  <div>
                    <span className="font-bold text-emerald-600">[Nurse Visit]</span> #{b.id} • {b.nurseName} ({b.serviceType}) → {b.customerName}
                  </div>
                  <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-900 font-mono">{b.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMPLAINTS */}
      {activeTab === 'complaints' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">District Customer Disputes & Complaints</h3>

          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-slate-900">{c.userName} ({c.userType}) • {c.phone}</div>
                  <div className="text-slate-700 mt-1">{c.issue}</div>
                  <div className="text-slate-400 text-[10px] mt-1">{c.date}</div>
                </div>

                <div>
                  {c.status === 'Resolved' ? (
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-bold">
                      Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => onResolveComplaint(c.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1 rounded-xl"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
