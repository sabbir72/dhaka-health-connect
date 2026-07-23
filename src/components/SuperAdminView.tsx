import React, { useState } from 'react';
import { CMSContent } from './OnboardingModal';
import {
  Pharmacy,
  Nurse,
  MedicineOrder,
  NurseBooking,
  Complaint,
  District,
  AdminUser,
  PermissionMatrixItem,
  SystemSettings,
  PaymentSettings,
  AuditLogEntry,
  CMSItem,
  CommissionRule,
  CommissionLedgerEntry,
  SettlementPayout,
  VendorWallet,
  PolicyDocument,
  PolicyAcceptanceLog
} from '../types';
import {
  ShieldAlert,
  Users,
  Settings,
  CreditCard,
  FileCode2,
  ShieldCheck,
  TrendingUp,
  Database,
  Bell,
  CheckCircle2,
  XCircle,
  Plus,
  Lock,
  RefreshCw,
  Sliders,
  DollarSign,
  AlertTriangle,
  Server,
  Key,
  Percent
} from 'lucide-react';
import { CommissionManagementView } from './CommissionManagementView';

interface SuperAdminViewProps {
  pharmacies: Pharmacy[];
  nurses: Nurse[];
  orders: MedicineOrder[];
  bookings: NurseBooking[];
  complaints: Complaint[];
  selectedDistrict: District;
  adminUsers: AdminUser[];
  permissionMatrix: PermissionMatrixItem[];
  systemSettings: SystemSettings;
  paymentSettings: PaymentSettings;
  auditLogs: AuditLogEntry[];
  cmsItems: CMSItem[];
  commissionRules: CommissionRule[];
  ledgerEntries: CommissionLedgerEntry[];
  settlementPayouts: SettlementPayout[];
  vendorWallets: VendorWallet[];
  cmsContent?: CMSContent;
  policyDocuments?: PolicyDocument[];
  policyAcceptanceLogs?: PolicyAcceptanceLog[];
  onUpdateSystemSettings: (newSettings: SystemSettings) => void;
  onUpdatePaymentSettings: (newSettings: PaymentSettings) => void;
  onAddAdminUser: (newAdmin: Omit<AdminUser, 'id' | 'lastLogin'>) => void;
  onToggleMaintenanceMode: () => void;
  onTriggerBackup: () => void;
  onAddCommissionRule: (rule: Omit<CommissionRule, 'id' | 'createdAt'>) => void;
  onToggleRuleStatus: (ruleId: string) => void;
  onApproveSettlement: (settlementId: string) => void;
  onRejectSettlement: (settlementId: string, reason?: string) => void;
  onProcessRefundReversal: (referenceId: string) => void;
  onResetOnboardingBanner?: () => void;
  onUpdateCMSContent?: (newContent: { welcomeTitle?: string; welcomeSubtitle?: string; supportHotline?: string; supportEmail?: string }) => void;
  onUpdatePolicyDocument?: (updatedPolicy: PolicyDocument) => void;
  onBumpPolicyVersion?: (newVersion: string) => void;
}

export const SuperAdminView: React.FC<SuperAdminViewProps> = ({
  pharmacies,
  nurses,
  orders,
  bookings,
  complaints,
  selectedDistrict,
  adminUsers,
  permissionMatrix,
  systemSettings,
  paymentSettings,
  auditLogs,
  cmsItems,
  commissionRules,
  ledgerEntries,
  settlementPayouts,
  vendorWallets,
  cmsContent = {} as CMSContent,
  policyDocuments = [],
  policyAcceptanceLogs = [],
  onUpdateSystemSettings,
  onUpdatePaymentSettings,
  onAddAdminUser,
  onToggleMaintenanceMode,
  onTriggerBackup,
  onAddCommissionRule,
  onToggleRuleStatus,
  onApproveSettlement,
  onRejectSettlement,
  onProcessRefundReversal,
  onResetOnboardingBanner = () => {},
  onUpdateCMSContent = (_newContent: any) => {},
  onUpdatePolicyDocument = (_updatedPolicy: PolicyDocument) => {},
  onBumpPolicyVersion = (_newVersion: string) => {},
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'commission' | 'cms' | 'admins' | 'matrix' | 'system' | 'payments' | 'audit' | 'backup'
  >('overview');

  // CMS Form States
  const [welcomeTitle, setWelcomeTitle] = useState(cmsContent.welcomeTitle || `Welcome to ${selectedDistrict} Health Connect`);
  const [welcomeSubtitle, setWelcomeSubtitle] = useState(
    cmsContent.welcomeSubtitle ||
      'একটি নিরাপদ, নির্ভরযোগ্য এবং স্মার্ট Healthcare Platform, যেখানে রোগী, নার্স এবং ফার্মেসি একই প্ল্যাটফর্মে যুক্ত হয়ে সহজে স্বাস্থ্যসেবা গ্রহণ ও প্রদান করতে পারবেন।'
  );
  const [supportHotline, setSupportHotline] = useState(cmsContent.supportHotline || '16263 / 10655');
  const [supportEmail, setSupportEmail] = useState(cmsContent.supportEmail || 'support@healthconnect.gov.bd');
  const [cmsSavedToast, setCmsSavedToast] = useState(false);

  // Policy Management States
  const [editingPolicy, setEditingPolicy] = useState<PolicyDocument | null>(null);
  const [newVersionInput, setNewVersionInput] = useState('V2.1');
  const [policyFilterCategory, setPolicyFilterCategory] = useState<string>('All');
  const [auditSearchQuery, setAuditSearchQuery] = useState('');

  // Form states for creating admin
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'superadmin'>('admin');
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);

  // Backup toast message
  const [backupToast, setBackupToast] = useState<string | null>(null);

  const totalRevenue = orders
    .filter((o) => o.status === 'Delivered')
    .reduce((acc, o) => acc + o.totalPrice, 0) +
    bookings
    .filter((b) => b.status === 'Completed')
    .reduce((acc, b) => acc + b.totalAmount, 0);

  const platformCommission = totalRevenue * (systemSettings.commissionRatePercent / 100);

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName || !newAdminEmail) return;

    onAddAdminUser({
      name: newAdminName,
      email: newAdminEmail,
      role: newAdminRole,
      permissions: newAdminRole === 'superadmin' ? ['FULL_ACCESS'] : ['District Approvals', 'Dispute Resolution'],
      status: 'active',
    });

    setNewAdminName('');
    setNewAdminEmail('');
    setIsAddingAdmin(false);
  };

  const handleRunBackup = () => {
    onTriggerBackup();
    setBackupToast(`✓ System database snapshot successfully created at ${new Date().toLocaleTimeString()}!`);
    setTimeout(() => setBackupToast(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Super Admin Executive Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight text-white">Super Admin Command Center</h2>
              <span className="bg-red-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Full System Governance
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Directorate General of Health Services (DGHS) Master Oversight • 64 Districts • Role Matrix Control
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onToggleMaintenanceMode}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
              systemSettings.maintenanceMode
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Maintenance Mode: {systemSettings.maintenanceMode ? 'ACTIVE (LOCKED)' : 'Normal'}</span>
          </button>

          <button
            onClick={handleRunBackup}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-xs transition"
          >
            <Database className="w-4 h-4" />
            <span>Backup DB Snapshot</span>
          </button>
        </div>
      </div>

      {backupToast && (
        <div className="bg-emerald-600 text-white p-3 rounded-2xl text-xs font-bold flex items-center justify-between animate-in fade-in">
          <span>{backupToast}</span>
          <button onClick={() => setBackupToast(null)} className="hover:opacity-80">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'overview' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-blue-500" />
          <span>Executive Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('commission')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'commission' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Percent className="w-4 h-4 text-emerald-500" />
          <span>Commission & Settlement</span>
        </button>

        <button
          onClick={() => setActiveTab('cms')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'cms' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Bell className="w-4 h-4 text-blue-400" />
          <span>CMS & Info Center</span>
        </button>

        <button
          onClick={() => setActiveTab('admins')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'admins' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Users className="w-4 h-4 text-purple-500" />
          <span>Admin Users ({adminUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'matrix' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileCode2 className="w-4 h-4 text-amber-500" />
          <span>Role & Permission Matrix ({permissionMatrix.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'system' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4 text-emerald-500" />
          <span>District & System Config</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'payments' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4 text-sky-500" />
          <span>Payment Gateways</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'audit' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Lock className="w-4 h-4 text-red-500" />
          <span>Audit & Security Logs</span>
        </button>
      </div>

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Gross Platform GMV</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">৳{totalRevenue.toFixed(0)}</div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-2">Combined Medicine & Nurse Volume</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Platform Revenue ({systemSettings.commissionRatePercent}%)</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">৳{platformCommission.toFixed(0)}</div>
              <div className="text-[11px] text-slate-400 mt-2">Calculated net commission</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Registered Pharmacies</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{pharmacies.length}</div>
              <div className="text-[11px] text-amber-600 font-semibold mt-2">
                {pharmacies.filter((p) => p.status === 'pending').length} Pending Approval
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500">Registered BNMC Nurses</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{nurses.length}</div>
              <div className="text-[11px] text-amber-600 font-semibold mt-2">
                {nurses.filter((n) => n.status === 'pending').length} Pending Approval
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">National Service Health Status</h3>
              <div className="space-y-2 text-xs text-slate-700">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span>Coverage Region</span>
                  <span className="font-bold text-blue-700">{systemSettings.serviceArea}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span>System Timezone</span>
                  <span className="font-mono font-bold text-slate-900">{systemSettings.timeZone}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span>Platform Currency</span>
                  <span className="font-bold text-emerald-700">{systemSettings.currency}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Live Infrastructure Health</h3>
              <div className="space-y-2 text-xs">
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <span className="font-semibold">Cloud Database Status</span>
                  <span className="font-bold uppercase text-[10px] bg-emerald-200 px-2 py-0.5 rounded">Operational</span>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <span className="font-semibold">bKash / Nagad API Gateway</span>
                  <span className="font-bold uppercase text-[10px] bg-emerald-200 px-2 py-0.5 rounded">Healthy</span>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <span className="font-semibold">DGDA / BNMC Verification API</span>
                  <span className="font-bold uppercase text-[10px] bg-emerald-200 px-2 py-0.5 rounded">Healthy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1.5: COMMISSION & SETTLEMENT MANAGEMENT */}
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

      {/* TAB 1.8: CMS & ONBOARDING INFORMATION CENTER MANAGEMENT */}
      {activeTab === 'cms' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <span>Onboarding Welcome Banner & Information Center CMS</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  BRD V1.0 - Update welcome messages, role manuals, guidelines, FAQs & trigger onboarding popups for users.
                </p>
              </div>

              <button
                onClick={() => {
                  onResetOnboardingBanner();
                  setCmsSavedToast(true);
                  setTimeout(() => setCmsSavedToast(false), 4000);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Re-trigger Welcome Banner for All Users</span>
              </button>
            </div>

            {cmsSavedToast && (
              <div className="bg-emerald-600 text-white p-3 rounded-xl text-xs font-bold flex items-center justify-between animate-in fade-in">
                <span>✓ Changes saved! Welcome banner has been re-triggered for all users on next login/refresh.</span>
                <button onClick={() => setCmsSavedToast(false)}>✕</button>
              </div>
            )}

            {/* CMS Form Settings */}
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Welcome Banner Title</label>
                <input
                  type="text"
                  value={welcomeTitle}
                  onChange={(e) => setWelcomeTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Welcome Subtitle & Platform Description (Bangla)</label>
                <textarea
                  rows={2}
                  value={welcomeSubtitle}
                  onChange={(e) => setWelcomeSubtitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">National Support Hotline</label>
                  <input
                    type="text"
                    value={supportHotline}
                    onChange={(e) => setSupportHotline(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Support Email Address</label>
                  <input
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    onUpdateCMSContent({
                      welcomeTitle,
                      welcomeSubtitle,
                      supportHotline,
                      supportEmail,
                    });
                    setCmsSavedToast(true);
                    setTimeout(() => setCmsSavedToast(false), 4000);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Publish CMS Content Changes</span>
                </button>
              </div>
            </div>
          </div>

          {/* POLICY DOCUMENTS CMS & VERSION MANAGEMENT (BRD SECTION 5, 6, 7) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-indigo-600" />
                  <span>Policy Document CMS & Version Management</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  নিচের ডকুমেন্টসসমূহ সিস্টেম অ্যাডমিন সরাসরি এডিট ও নতুন সংস্করণ প্রকাশ করতে পারবেন।
                </p>
              </div>

              {/* Version Bump Action */}
              <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 p-2 rounded-xl text-xs">
                <span className="font-bold text-indigo-900">Publish New Version:</span>
                <input
                  type="text"
                  value={newVersionInput}
                  onChange={(e) => setNewVersionInput(e.target.value)}
                  className="w-16 bg-white border border-indigo-300 rounded-lg px-2 py-1 font-mono font-bold text-slate-900 text-center"
                />
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to trigger Re-acceptance for all users with Version ${newVersionInput}?`)) {
                      onBumpPolicyVersion(newVersionInput);
                      alert(`Policy Version ${newVersionInput} published! All users will be prompted to re-accept terms on next login.`);
                    }
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1 rounded-lg transition"
                >
                  Re-trigger Acceptance
                </button>
              </div>
            </div>

            {/* Policy Category Filters */}
            <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1">
              {['All', 'General', 'Patient', 'Nurse', 'Pharmacy', 'Legal'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPolicyFilterCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition ${
                    policyFilterCategory === cat
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Policy Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {policyDocuments
                .filter((p) => policyFilterCategory === 'All' || p.category === policyFilterCategory)
                .map((pol) => (
                  <div
                    key={pol.id}
                    className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3 hover:border-slate-300 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-slate-900 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase">
                        {pol.category}
                      </span>
                      <span className="bg-blue-100 text-blue-800 font-mono font-bold text-[10px] px-2 py-0.5 rounded">
                        {pol.version}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{pol.title}</h4>
                      <p className="text-slate-500 text-[11px] mt-0.5">Updated: {pol.updatedAt} | By {pol.publishedBy}</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3 text-slate-700 max-h-24 overflow-y-auto leading-relaxed text-[11px] whitespace-pre-line">
                      {pol.contentBangla}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500 font-medium">
                        {pol.isMandatoryForLogin ? ' Mandatory Agreement' : ' Optional Reference'}
                      </span>
                      <button
                        onClick={() => setEditingPolicy(pol)}
                        className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition"
                      >
                        Edit Policy Content
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* POLICY ACCEPTANCE AUDIT LOG TABLE (BRD SECTION 8) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>Policy Acceptance Audit Trail (আইনি অডিট লগ)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  সিস্টেমে ব্যবহারকারীদের পলিসি সম্মতির সময়, আইপি এড্রেস এবং ডিভাইস তথ্য রেকর্ডকৃত রয়েছে।
                </p>
              </div>

              <input
                type="text"
                placeholder="Search audit log by name, IP, version..."
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                className="w-full sm:w-64 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 rounded-l-xl">User Name</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Policy Version</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">IP Address</th>
                    <th className="p-3 rounded-r-xl">Device Info</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {policyAcceptanceLogs
                    .filter((log) =>
                      log.userName.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                      log.ipAddress.includes(auditSearchQuery) ||
                      log.policyVersion.toLowerCase().includes(auditSearchQuery.toLowerCase())
                    )
                    .map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/80 transition">
                        <td className="p-3 font-bold text-slate-900">{log.userName}</td>
                        <td className="p-3 uppercase text-[10px] font-extrabold text-blue-600">{log.role}</td>
                        <td className="p-3 font-mono font-bold text-emerald-700">{log.policyVersion}</td>
                        <td className="p-3 text-slate-600">{log.timestamp}</td>
                        <td className="p-3 font-mono text-slate-700">{log.ipAddress}</td>
                        <td className="p-3 text-slate-500 text-[11px]">{log.deviceInfo}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* EDIT POLICY MODAL */}
          {editingPolicy && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-2xl shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-slate-900 text-lg">
                    Edit Policy: {editingPolicy.title}
                  </h3>
                  <button onClick={() => setEditingPolicy(null)} className="text-slate-400 hover:text-slate-600">
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Title (বাংলা/ইংরেজি)</label>
                    <input
                      type="text"
                      value={editingPolicy.title}
                      onChange={(e) => setEditingPolicy({ ...editingPolicy, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Version</label>
                      <input
                        type="text"
                        value={editingPolicy.version}
                        onChange={(e) => setEditingPolicy({ ...editingPolicy, version: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-slate-900 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category</label>
                      <select
                        value={editingPolicy.category}
                        onChange={(e) =>
                          setEditingPolicy({ ...editingPolicy, category: e.target.value as any })
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                      >
                        <option value="General">General</option>
                        <option value="Patient">Patient</option>
                        <option value="Nurse">Nurse</option>
                        <option value="Pharmacy">Pharmacy</option>
                        <option value="Legal">Legal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Policy Content (Bangla Document Text)</label>
                    <textarea
                      rows={6}
                      value={editingPolicy.contentBangla}
                      onChange={(e) => setEditingPolicy({ ...editingPolicy, contentBangla: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 leading-relaxed font-normal"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => setEditingPolicy(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onUpdatePolicyDocument(editingPolicy);
                      setEditingPolicy(null);
                      alert('Policy document updated successfully!');
                    }}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ADMIN MANAGEMENT */}
      {activeTab === 'admins' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">District & Directorate Admin Accounts</h3>
                <p className="text-xs text-slate-500">Manage administrator privileges across all 8 divisional health offices.</p>
              </div>

              <button
                onClick={() => setIsAddingAdmin(!isAddingAdmin)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Admin</span>
              </button>
            </div>

            {isAddingAdmin && (
              <form onSubmit={handleCreateAdmin} className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Admin Full Name</label>
                    <input
                      type="text"
                      required
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="e.g. Chittagong District Admin"
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Official Email Address</label>
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="e.g. ctg.admin@health.gov.bd"
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Role Level</label>
                    <select
                      value={newAdminRole}
                      onChange={(e) => setNewAdminRole(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    >
                      <option value="admin">District Admin (Level 4)</option>
                      <option value="superadmin">Super Admin (Level 5 DGHS)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingAdmin(false)}
                    className="bg-white border border-slate-200 px-4 py-2 rounded-xl font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold"
                  >
                    Confirm & Provision Admin
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {adminUsers.map((adm) => (
                <div key={adm.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{adm.name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        adm.role === 'superadmin' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {adm.role}
                      </span>
                    </div>
                    <div className="text-slate-500 mt-1">{adm.email} • Last login: {adm.lastLogin}</div>
                  </div>

                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-bold">
                    Active Status
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROLE & PERMISSION MATRIX */}
      {activeTab === 'matrix' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Enforced SRS/BRD Role & Permission Matrix</h3>
              <p className="text-xs text-slate-500">Live permission map across Patient, Pharmacy, Nurse, Admin, and Super Admin.</p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-900 text-white font-bold uppercase text-[10px]">
                  <th className="p-3">Module Name</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Pharmacy</th>
                  <th className="p-3">Nurse</th>
                  <th className="p-3">District Admin</th>
                  <th className="p-3">Super Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permissionMatrix.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{item.module}</td>
                    <td className="p-3 text-slate-700">{item.patient}</td>
                    <td className="p-3 text-slate-700">{item.pharmacy}</td>
                    <td className="p-3 text-slate-700">{item.nurse}</td>
                    <td className="p-3 text-slate-700">{item.admin}</td>
                    <td className="p-3 font-bold text-red-700">{item.superAdmin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM CONFIG */}
      {activeTab === 'system' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">System Parameters & Tax/Commission Rules</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <label className="block font-bold text-slate-800">Platform Commission Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={systemSettings.commissionRatePercent}
                onChange={(e) =>
                  onUpdateSystemSettings({ ...systemSettings, commissionRatePercent: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-bold text-blue-700"
              />
              <p className="text-[11px] text-slate-500">Applied automatically to pharmacy orders & nurse visits.</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <label className="block font-bold text-slate-800">Advance Income Tax / AIT (%)</label>
              <input
                type="number"
                step="0.1"
                value={systemSettings.taxPercent}
                onChange={(e) =>
                  onUpdateSystemSettings({ ...systemSettings, taxPercent: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
              />
              <p className="text-[11px] text-slate-500">Deducted for government healthcare tax Compliance.</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">National Payment Gateway Integrations</h3>

          <div className="space-y-3 text-xs">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">bKash Merchant Direct Checkout</div>
                <div className="text-slate-500">Supports instant MFS payment for orders & nurse bookings.</div>
              </div>
              <input
                type="checkbox"
                checked={paymentSettings.bKashEnabled}
                onChange={(e) =>
                  onUpdatePaymentSettings({ ...paymentSettings, bKashEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-blue-600 rounded"
              />
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">Nagad Merchant Payment Gateway</div>
                <div className="text-slate-500">Postal department MFS integration.</div>
              </div>
              <input
                type="checkbox"
                checked={paymentSettings.nagadEnabled}
                onChange={(e) =>
                  onUpdatePaymentSettings({ ...paymentSettings, nagadEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-blue-600 rounded"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Real-time Security & Audit Log Stream</h3>

          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-start justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">
                    [{log.action}] • <span className="text-blue-600">{log.actor}</span> ({log.role})
                  </div>
                  <div className="text-slate-600 mt-1">{log.details}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{log.timestamp} • Module: {log.module}</div>
                </div>

                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${
                  log.status === 'Success'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
