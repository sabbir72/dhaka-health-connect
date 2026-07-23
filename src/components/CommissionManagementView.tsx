import React, { useState } from 'react';
import {
  CommissionRule,
  CommissionLedgerEntry,
  SettlementPayout,
  VendorWallet,
  MedicineOrder,
  NurseBooking
} from '../types';
import {
  DollarSign,
  TrendingUp,
  Sliders,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Filter,
  Calendar,
  AlertCircle,
  Building2,
  UserCheck,
  Percent,
  RefreshCw,
  Wallet
} from 'lucide-react';

interface CommissionManagementViewProps {
  commissionRules: CommissionRule[];
  ledgerEntries: CommissionLedgerEntry[];
  settlementPayouts: SettlementPayout[];
  vendorWallets: VendorWallet[];
  orders: MedicineOrder[];
  bookings: NurseBooking[];
  onAddCommissionRule: (rule: Omit<CommissionRule, 'id' | 'createdAt'>) => void;
  onToggleRuleStatus: (ruleId: string) => void;
  onApproveSettlement: (settlementId: string) => void;
  onRejectSettlement: (settlementId: string, reason?: string) => void;
  onProcessRefundReversal: (referenceId: string) => void;
}

export const CommissionManagementView: React.FC<CommissionManagementViewProps> = ({
  commissionRules,
  ledgerEntries,
  settlementPayouts,
  vendorWallets,
  orders,
  bookings,
  onAddCommissionRule,
  onToggleRuleStatus,
  onApproveSettlement,
  onRejectSettlement,
  onProcessRefundReversal,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'rules' | 'ledger' | 'settlements' | 'wallets'>('overview');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'weekly' | 'monthly'>('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<'all' | 'Nurse Service' | 'Pharmacy Order'>('all');

  // Rule Form State
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [newServiceType, setNewServiceType] = useState<CommissionRule['serviceType']>('Nurse Service');
  const [newCommissionType, setNewCommissionType] = useState<'Percentage' | 'Fixed Amount'>('Percentage');
  const [newCommissionRate, setNewCommissionRate] = useState<number>(15);
  const [newPlatformFee, setNewPlatformFee] = useState<number>(30);
  const [newEffectiveDate, setNewEffectiveDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Reject Settlement Modal
  const [rejectingSettlementId, setRejectingSettlementId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Date Filtering logic
  const now = new Date();
  const filteredLedger = ledgerEntries.filter((entry) => {
    if (serviceTypeFilter !== 'all' && entry.transactionType !== serviceTypeFilter) return false;
    if (dateFilter === 'all') return true;

    const entryDate = new Date(entry.createdAt);
    if (dateFilter === 'today') {
      return entryDate.toDateString() === now.toDateString();
    }
    if (dateFilter === 'weekly') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return entryDate >= oneWeekAgo;
    }
    if (dateFilter === 'monthly') {
      return entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear();
    }
    return true;
  });

  // Financial Metrics Calculation
  const totalNurseCommission = filteredLedger
    .filter((e) => e.transactionType === 'Nurse Service' && e.status === 'Completed')
    .reduce((acc, e) => acc + e.platformCommission, 0);

  const totalPharmacyCommission = filteredLedger
    .filter((e) => e.transactionType === 'Pharmacy Order' && e.status === 'Completed')
    .reduce((acc, e) => acc + e.platformCommission, 0);

  const totalPlatformFees = filteredLedger
    .filter((e) => e.status === 'Completed')
    .reduce((acc, e) => acc + (e.platformFee || 0), 0);

  const totalNetRevenue = totalNurseCommission + totalPharmacyCommission + totalPlatformFees;

  const pendingSettlementBalance = settlementPayouts
    .filter((s) => s.status === 'Pending Admin Approval')
    .reduce((acc, s) => acc + s.amount, 0);

  const completedSettlementTotal = settlementPayouts
    .filter((s) => s.status === 'Approved & Paid')
    .reduce((acc, s) => acc + s.amount, 0);

  const handleCreateRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCommissionRule({
      serviceType: newServiceType,
      commissionType: newCommissionType,
      commissionRate: Number(newCommissionRate),
      platformFee: Number(newPlatformFee),
      effectiveDate: newEffectiveDate,
      status: 'Active',
      createdBy: 'Admin',
    });
    setIsAddingRule(false);
  };

  const handleConfirmReject = () => {
    if (rejectingSettlementId) {
      onRejectSettlement(rejectingSettlementId, rejectReason);
      setRejectingSettlementId(null);
      setRejectReason('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-6 rounded-3xl shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              BRD V1.0 Compliant
            </span>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Auto-Calculated
            </span>
          </div>
          <h2 className="text-xl font-black text-white mt-1">Commission & Settlement Management</h2>
          <p className="text-xs text-slate-300 mt-1">
            Dynamic Rate Configuration • Completed Transaction Deduction • Vendor Wallets & Ledger Audit
          </p>
        </div>

        {/* Global Action Button */}
        <button
          onClick={() => setIsAddingRule(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Commission Rule</span>
        </button>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] text-slate-500 font-medium">Nurse Commission</div>
          <div className="text-lg font-black text-blue-600 mt-1">৳{totalNurseCommission.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400 mt-1">Service Deductions</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] text-slate-500 font-medium">Pharmacy Commission</div>
          <div className="text-lg font-black text-indigo-600 mt-1">৳{totalPharmacyCommission.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400 mt-1">Order Deductions</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] text-slate-500 font-medium">Platform Fees</div>
          <div className="text-lg font-black text-emerald-600 mt-1">৳{totalPlatformFees.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400 mt-1">Customer Platform Head</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs bg-gradient-to-br from-blue-50 to-indigo-50/50">
          <div className="text-[11px] text-blue-700 font-bold">Total Platform Revenue</div>
          <div className="text-lg font-black text-blue-900 mt-1">৳{totalNetRevenue.toFixed(2)}</div>
          <div className="text-[10px] text-blue-600 mt-1">Net Platform Earnings</div>
        </div>

        <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-xs bg-amber-50/40">
          <div className="text-[11px] text-amber-800 font-bold">Pending Settlements</div>
          <div className="text-lg font-black text-amber-600 mt-1">৳{pendingSettlementBalance.toFixed(2)}</div>
          <div className="text-[10px] text-amber-700 mt-1">Awaiting Admin Approval</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] text-slate-500 font-medium">Completed Payouts</div>
          <div className="text-lg font-black text-slate-800 mt-1">৳{completedSettlementTotal.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400 mt-1">Settled to Vendors</div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'overview'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Revenue Overview</span>
          </button>

          <button
            onClick={() => setActiveSubTab('rules')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'rules'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-blue-500" />
            <span>Commission Rules ({commissionRules.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('ledger')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'ledger'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
            <span>Transaction Ledger ({ledgerEntries.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('settlements')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'settlements'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-amber-500" />
            <span>
              Settlement Approvals ({settlementPayouts.filter((s) => s.status === 'Pending Admin Approval').length})
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('wallets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'wallets'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-purple-500" />
            <span>Vendor Wallets ({vendorWallets.length})</span>
          </button>
        </div>

        {/* Date Filter Control */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="bg-white border border-slate-200 text-xs font-semibold rounded-xl px-3 py-1.5 text-slate-700 shadow-2xs focus:border-blue-600"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
          </select>
        </div>
      </div>

      {/* SUB-TAB 1: REVENUE OVERVIEW & FORMULAS */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formula Reference Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Percent className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Active Commission Rules & Formulas</h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div className="font-bold text-slate-900 flex justify-between">
                    <span>Nurse Service Commission Rule</span>
                    <span className="text-blue-600">Active</span>
                  </div>
                  <p className="text-slate-600 text-[11px] mt-1">
                    <strong className="text-slate-800">Formula:</strong> Platform Commission = Service Amount × 15% • Nurse Receivable = Service Amount − Commission
                  </p>
                  <p className="text-slate-400 text-[10px] mt-1 font-mono">
                    Trigger: Booking Status = Completed & Payment Status = Paid
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div className="font-bold text-slate-900 flex justify-between">
                    <span>Pharmacy Order Commission Rule</span>
                    <span className="text-blue-600">Active</span>
                  </div>
                  <p className="text-slate-600 text-[11px] mt-1">
                    <strong className="text-slate-800">Formula:</strong> Platform Commission = Order Amount × 5% • Pharmacy Receivable = Order Amount − Commission
                  </p>
                  <p className="text-slate-400 text-[10px] mt-1 font-mono">
                    Trigger: Order Status = Delivered & Payment Status = Paid
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div className="font-bold text-slate-900 flex justify-between">
                    <span>Customer Platform Fee</span>
                    <span className="text-emerald-600">Configured</span>
                  </div>
                  <p className="text-slate-600 text-[11px] mt-1">
                    Customer Payable = Service/Order Amount + Platform Fee (৳30) + Delivery Charge
                  </p>
                  <p className="text-slate-500 text-[10px] mt-1">
                    *Platform Fee is recorded under a separate Revenue Head and is excluded from vendor commission.
                  </p>
                </div>
              </div>
            </div>

            {/* Wallet Calculation Logic */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Wallet className="w-5 h-5 text-purple-600" />
                <h3 className="text-sm font-bold text-slate-900">Wallet Balance Rules (BRD Section 8 & 11)</h3>
              </div>

              <div className="space-y-3 text-xs text-slate-700">
                <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3">
                  <span className="font-bold text-purple-900 block mb-1">Nurse Wallet Balance Formula</span>
                  <code>Available Balance = Total Earnings − Platform Commission − Approved Withdrawals</code>
                </div>

                <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3">
                  <span className="font-bold text-indigo-900 block mb-1">Pharmacy Wallet Balance Formula</span>
                  <code>Available Balance = Total Sales − Platform Commission − Approved Withdrawals</code>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Rule-4:</strong> Historical rate locking — changing commission rate does not modify past transactions.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Rule-5:</strong> Calculations round precisely to 2 decimals.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Rule-6:</strong> Wallet balances never go negative.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Rule-7:</strong> Receivables sit in separate ledger until payout settlement completion.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: COMMISSION RULES CONFIGURATION */}
      {activeSubTab === 'rules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Configured Commission Rates</h3>
            <button
              onClick={() => setIsAddingRule(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Rule</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <th className="p-3">Rule ID</th>
                  <th className="p-3">Service Module</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Commission Rate</th>
                  <th className="p-3">Customer Platform Fee</th>
                  <th className="p-3">Effective Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                {commissionRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono text-slate-500">{rule.id}</td>
                    <td className="p-3 font-bold text-slate-900">{rule.serviceType}</td>
                    <td className="p-3">{rule.commissionType}</td>
                    <td className="p-3 text-blue-700 font-bold">
                      {rule.commissionType === 'Percentage' ? `${rule.commissionRate}%` : `৳${rule.commissionRate}`}
                    </td>
                    <td className="p-3 text-emerald-700 font-bold">৳{rule.platformFee}</td>
                    <td className="p-3 text-slate-500">{rule.effectiveDate}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          rule.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {rule.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onToggleRuleStatus(rule.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                          rule.status === 'Active'
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        {rule.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: TRANSACTION LEDGER */}
      {activeSubTab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-900">Platform Transaction Ledger</h3>

            <div className="flex items-center gap-2">
              <select
                value={serviceTypeFilter}
                onChange={(e) => setServiceTypeFilter(e.target.value as any)}
                className="bg-white border border-slate-200 text-xs font-semibold rounded-xl px-3 py-1.5 text-slate-700 shadow-2xs"
              >
                <option value="all">All Modules</option>
                <option value="Nurse Service">Nurse Services Only</option>
                <option value="Pharmacy Order">Pharmacy Orders Only</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            {filteredLedger.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No ledger transactions found for the selected filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="p-3">Ledger ID</th>
                      <th className="p-3">Ref ID</th>
                      <th className="p-3">Vendor Name</th>
                      <th className="p-3">Module</th>
                      <th className="p-3">Gross (৳)</th>
                      <th className="p-3">Rate Used</th>
                      <th className="p-3 text-blue-700">Platform Comm. (৳)</th>
                      <th className="p-3 text-emerald-700">Platform Fee (৳)</th>
                      <th className="p-3 text-purple-700">Vendor Receivable (৳)</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Date</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                    {filteredLedger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-mono text-[10px] text-slate-500">{entry.id}</td>
                        <td className="p-3 font-bold text-slate-900">{entry.referenceId}</td>
                        <td className="p-3 text-slate-700">{entry.vendorName}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              entry.transactionType === 'Nurse Service'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {entry.transactionType}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-900">৳{entry.grossAmount.toFixed(2)}</td>
                        <td className="p-3 text-slate-500">{entry.commissionRateUsed}%</td>
                        <td className="p-3 font-bold text-blue-600">৳{entry.platformCommission.toFixed(2)}</td>
                        <td className="p-3 font-bold text-emerald-600">৳{entry.platformFee.toFixed(2)}</td>
                        <td className="p-3 font-bold text-purple-700">৳{entry.vendorReceivable.toFixed(2)}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              entry.status === 'Completed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {entry.status}
                          </span>
                        </td>
                        <td className="p-3 text-right text-slate-400 text-[10px]">{entry.createdAt}</td>
                        <td className="p-3 text-right">
                          {entry.status === 'Completed' && (
                            <button
                              onClick={() => onProcessRefundReversal(entry.referenceId)}
                              className="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-2 py-1 rounded-lg border border-rose-200"
                              title="Reverse commission due to order refund"
                            >
                              Reverse Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: SETTLEMENT PAYOUT APPROVALS */}
      {activeSubTab === 'settlements' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Vendor Settlement & Withdrawal Requests</h3>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            {settlementPayouts.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">No payout requests present.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="p-3">Payout ID</th>
                      <th className="p-3">Vendor Name</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Amount (৳)</th>
                      <th className="p-3">Payment Method</th>
                      <th className="p-3">Account Details</th>
                      <th className="p-3">Requested At</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                    {settlementPayouts.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-mono text-[10px] text-slate-500">{s.id}</td>
                        <td className="p-3 font-bold text-slate-900">{s.vendorName}</td>
                        <td className="p-3 text-slate-600">{s.vendorType}</td>
                        <td className="p-3 font-black text-emerald-700">৳{s.amount.toFixed(2)}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                            {s.paymentMethod}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-600">{s.accountDetails}</td>
                        <td className="p-3 text-slate-400 text-[10px]">{s.requestedAt}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              s.status === 'Approved & Paid'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : s.status === 'Pending Admin Approval'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {s.status === 'Pending Admin Approval' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => onApproveSettlement(s.id)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded-xl text-[10px] transition"
                              >
                                Approve & Pay
                              </button>
                              <button
                                onClick={() => setRejectingSettlementId(s.id)}
                                className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-3 py-1 rounded-xl text-[10px] border border-rose-200 transition"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: VENDOR WALLETS */}
      {activeSubTab === 'wallets' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Vendor Wallet Balances</h3>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <th className="p-3">Vendor Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Gross Sales (৳)</th>
                  <th className="p-3 text-rose-600">Comm. Deducted (৳)</th>
                  <th className="p-3 text-slate-600">Withdrawn (৳)</th>
                  <th className="p-3 text-amber-600">Pending Payout (৳)</th>
                  <th className="p-3 text-emerald-700 font-black">Available Balance (৳)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                {vendorWallets.map((w) => (
                  <tr key={w.vendorId} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-900">{w.vendorName}</td>
                    <td className="p-3 text-slate-500">{w.vendorType}</td>
                    <td className="p-3">৳{w.totalGrossSales.toFixed(2)}</td>
                    <td className="p-3 text-rose-600 font-bold">৳{w.totalCommissionDeducted.toFixed(2)}</td>
                    <td className="p-3 text-slate-600">৳{w.totalWithdrawn.toFixed(2)}</td>
                    <td className="p-3 text-amber-600 font-bold">৳{w.pendingWithdrawal.toFixed(2)}</td>
                    <td className="p-3 font-black text-emerald-600 text-sm">৳{w.availableBalance.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE COMMISSION RULE MODAL */}
      {isAddingRule && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Configure New Commission Rule</h3>

            <form onSubmit={handleCreateRuleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Service Module</label>
                <select
                  value={newServiceType}
                  onChange={(e) => setNewServiceType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-900"
                >
                  <option value="Nurse Service">Nurse Service</option>
                  <option value="Pharmacy Order">Pharmacy Order</option>
                  <option value="Doctor">Doctor Consultation</option>
                  <option value="Lab">Lab Test Service</option>
                  <option value="Ambulance">Ambulance Service</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Commission Type</label>
                  <select
                    value={newCommissionType}
                    onChange={(e) => setNewCommissionType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-900"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed Amount">Fixed Amount (৳)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">
                    Rate ({newCommissionType === 'Percentage' ? '%' : '৳'})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newCommissionRate}
                    onChange={(e) => setNewCommissionRate(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Customer Platform Fee (৳)</label>
                  <input
                    type="number"
                    value={newPlatformFee}
                    onChange={(e) => setNewPlatformFee(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Effective Date</label>
                  <input
                    type="date"
                    value={newEffectiveDate}
                    onChange={(e) => setNewEffectiveDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-[11px] text-blue-800">
                <strong>Rule-4:</strong> Active rules apply to transactions completed after creation date. Previous completed transactions retain their recorded commission rate.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingRule(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md"
                >
                  Save & Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECT SETTLEMENT MODAL */}
      {rejectingSettlementId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-5 shadow-xl text-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Reject Settlement Request</h3>
            <p className="text-xs text-slate-600">Provide reason for rejection (e.g. invalid account details):</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. bKash number account name mismatch"
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:bg-white"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectingSettlementId(null)}
                className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
