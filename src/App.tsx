import React, { useState } from 'react';
import {
  UserRole,
  District,
  Medicine,
  Pharmacy,
  Nurse,
  MedicineOrder,
  NurseBooking,
  Review,
  Complaint,
  CartItem,
  AdminUser,
  PermissionMatrixItem,
  SystemSettings,
  PaymentSettings,
  AuditLogEntry,
  CMSItem,
  InstantNurseRequest,
  InstantNurseOffer,
  NurseContract,
  NurseAvailabilityConfig,
  CommissionRule,
  CommissionLedgerEntry,
  SettlementPayout,
  VendorWallet,
  PrescriptionRequest,
  PrescriptionQuotation,
  BulkUploadLog
} from './types';
import {
  INITIAL_PHARMACIES,
  INITIAL_MEDICINES,
  INITIAL_NURSES,
  INITIAL_ORDERS,
  INITIAL_BOOKINGS,
  INITIAL_REVIEWS,
  INITIAL_COMPLAINTS,
  INITIAL_CUSTOMER_PROFILE,
  INITIAL_ADMIN_USERS,
  INITIAL_PERMISSION_MATRIX,
  INITIAL_SYSTEM_SETTINGS,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CMS,
  INITIAL_INSTANT_REQUESTS,
  INITIAL_NURSE_CONTRACTS,
  INITIAL_COMMISSION_RULES,
  INITIAL_COMMISSION_LEDGER,
  INITIAL_SETTLEMENT_PAYOUTS,
  INITIAL_VENDOR_WALLETS,
  INITIAL_POLICY_DOCUMENTS,
  INITIAL_POLICY_ACCEPTANCE_LOGS
} from './data/mockData';
import { processNurseBookingCommission, processPharmacyOrderCommission } from './utils/commissionEngine';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PolicyCenterModal } from './components/PolicyCenterModal';
import { DistrictSelectorModal } from './components/DistrictSelectorModal';
import { AIAdvisorModal } from './components/AIAdvisorModal';
import { EmergencySOSModal } from './components/EmergencySOSModal';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import { NurseBookingModal } from './components/NurseBookingModal';
import { ReviewWriterModal } from './components/ReviewWriterModal';
import { RoleMatrixModal } from './components/RoleMatrixModal';
import { InstantNurseRequestModal } from './components/InstantNurseRequestModal';
import { ScheduledContractModal } from './components/ScheduledContractModal';
import { OnboardingModal } from './components/OnboardingModal';
import { HelpCenterModal } from './components/HelpCenterModal';
import { PrescriptionUploadModal } from './components/PrescriptionUploadModal';
import { PrescriptionOrderDetailsModal } from './components/PrescriptionOrderDetailsModal';

import { CustomerView } from './components/CustomerView';
import { PharmacyView } from './components/PharmacyView';
import { NurseView } from './components/NurseView';
import { AdminView } from './components/AdminView';
import { SuperAdminView } from './components/SuperAdminView';

export default function App() {
  // Navigation & Location state (BRD V2.0 Multi-level Service Area)
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [selectedDivision, setSelectedDivision] = useState<string>('Dhaka');
  const [selectedDistrict, setSelectedDistrict] = useState<District>('Dhaka');
  const [selectedThana, setSelectedThana] = useState<string>('Dhanmondi');
  const [activeCustomerTab, setActiveCustomerTab] = useState<'medicines' | 'nurses' | 'orders' | 'bookings'>('medicines');

  // Main Datasets State
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(INITIAL_PHARMACIES);
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [nurses, setNurses] = useState<Nurse[]>(INITIAL_NURSES);
  const [orders, setOrders] = useState<MedicineOrder[]>(INITIAL_ORDERS);
  const [bookings, setBookings] = useState<NurseBooking[]>(INITIAL_BOOKINGS);
  const [instantRequests, setInstantRequests] = useState<InstantNurseRequest[]>(INITIAL_INSTANT_REQUESTS);
  const [nurseContracts, setNurseContracts] = useState<NurseContract[]>(INITIAL_NURSE_CONTRACTS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);

  // Super Admin & Governance State
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);
  const [permissionMatrix, setPermissionMatrix] = useState<PermissionMatrixItem[]>(INITIAL_PERMISSION_MATRIX);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(INITIAL_SYSTEM_SETTINGS);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(INITIAL_PAYMENT_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [cmsItems, setCmsItems] = useState<CMSItem[]>(INITIAL_CMS);

  // Commission & Settlement Management State (BRD V1.0)
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>(INITIAL_COMMISSION_RULES);
  const [ledgerEntries, setLedgerEntries] = useState<CommissionLedgerEntry[]>(INITIAL_COMMISSION_LEDGER);
  const [settlementPayouts, setSettlementPayouts] = useState<SettlementPayout[]>(INITIAL_SETTLEMENT_PAYOUTS);
  const [vendorWallets, setVendorWallets] = useState<VendorWallet[]>(INITIAL_VENDOR_WALLETS);

  // Medicine Catalog Bulk Upload & Prescription Management State (BRD V1.0)
  const [prescriptionRequests, setPrescriptionRequests] = useState<PrescriptionRequest[]>([
    {
      id: 'PR-20281',
      patientName: 'Kazi Tanvir',
      patientPhone: '+8801711223344',
      deliveryAddress: 'House 42, Road 7A, Dhanmondi, Dhaka',
      selectedPharmacyId: 'p1',
      selectedPharmacyName: 'Lazz Pharma (Dhanmondi)',
      prescriptionUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=300',
      prescriptionDate: '2025-05-10',
      isValidated30Days: true,
      doctorName: 'Dr. Rafiqul Islam, FCPS',
      specialInstructions: 'Please check for Napa Extend and Seclo 20 mg availability.',
      status: 'Pending',
      createdAt: '10 May 2025, 02:30 PM',
    }
  ]);

  const [bulkUploadLogs, setBulkUploadLogs] = useState<BulkUploadLog[]>([
    {
      id: 'BULK-101',
      uploadDate: '2025-05-08 11:20 AM',
      fileName: 'lazz_pharma_may_stock.xlsx',
      fileType: 'Excel',
      totalRows: 150,
      successCount: 148,
      errorCount: 2,
      status: 'Completed',
      errorDetails: ['Row #12: Price cannot be negative', 'Row #88: Expiry date in the past'],
    }
  ]);

  const [isPrescriptionUploadOpen, setIsPrescriptionUploadOpen] = useState(false);
  const [selectedPrescriptionForDetails, setSelectedPrescriptionForDetails] = useState<PrescriptionRequest | null>(null);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

  // Modals state
  const [isDistrictModalOpen, setIsDistrictModalOpen] = useState(false);
  const [isAIAdvisorOpen, setIsAIAdvisorOpen] = useState(false);
  const [isEmergencySOSOpen, setIsEmergencySOSOpen] = useState(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isRoleMatrixOpen, setIsRoleMatrixOpen] = useState(false);
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);

  // Policy & Legal Information Module State (BRD V1.0)
  const [policyDocuments, setPolicyDocuments] = useState(INITIAL_POLICY_DOCUMENTS);
  const [policyAcceptanceLogs, setPolicyAcceptanceLogs] = useState(INITIAL_POLICY_ACCEPTANCE_LOGS);
  const [isPolicyCenterOpen, setIsPolicyCenterOpen] = useState(false);
  const [selectedPolicySlug, setSelectedPolicySlug] = useState<string>('');

  // User Onboarding & Information Center State (BRD V1.0)
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(true);
  const [cmsContent, setCmsContent] = useState<{
    welcomeTitle?: string;
    welcomeSubtitle?: string;
    supportHotline?: string;
    supportEmail?: string;
  }>({
    welcomeTitle: 'Welcome to HealthConnect Bangladesh',
    welcomeSubtitle: 'একটি নিরাপদ, নির্ভরযোগ্য এবং স্মার্ট Healthcare Platform, যেখানে রোগী, নার্স এবং ফার্মেসি একই প্ল্যাটফর্মে যুক্ত হয়ে সহজে স্বাস্থ্যসেবা গ্রহণ ও প্রদান করতে পারবেন।',
    supportHotline: '16263 / 10655',
    supportEmail: 'support@healthconnect.gov.bd',
  });

  const handleOpenPolicyCenter = (slug?: string) => {
    if (slug) setSelectedPolicySlug(slug);
    setIsPolicyCenterOpen(true);
  };

  const handleAcceptTerms = (_dontShowAgain?: boolean) => {
    setHasAcceptedTerms(true);
    setIsOnboardingModalOpen(false);

    // Audit Log Entry for Policy Acceptance (BRD Section 8)
    const newLog = {
      id: `pal_${Date.now()}`,
      userId: `usr_${currentRole}_${Math.floor(Math.random() * 1000)}`,
      userName:
        currentRole === 'customer'
          ? INITIAL_CUSTOMER_PROFILE.name
          : currentRole === 'nurse'
          ? nurses[0]?.name || 'Nurse Rahima'
          : currentRole === 'pharmacy'
          ? pharmacies[0]?.name || 'Lazz Pharma Manager'
          : 'System Administrator',
      role: currentRole,
      policyVersion: policyDocuments[0]?.version || 'V2.0',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ipAddress: '103.114.22.' + Math.floor(Math.random() * 200 + 10),
      deviceInfo: 'Web Browser (Windows / Android Applet)',
    };

    setPolicyAcceptanceLogs((prev) => [newLog, ...prev]);
  };

  const handleResetOnboardingBanner = () => {
    setHasAcceptedTerms(false);
    setIsOnboardingModalOpen(true);
  };

  const handleUpdateCMSContent = (newContent: {
    welcomeTitle?: string;
    welcomeSubtitle?: string;
    supportHotline?: string;
    supportEmail?: string;
  }) => {
    setCmsContent((prev) => ({ ...prev, ...newContent }));
  };

  const handleUpdatePolicyDocument = (updatedPolicy: any) => {
    setPolicyDocuments((prev) =>
      prev.map((p) => (p.id === updatedPolicy.id ? updatedPolicy : p))
    );
  };

  const handleBumpPolicyVersion = (newVersion: string) => {
    setPolicyDocuments((prev) =>
      prev.map((p) => ({ ...p, version: newVersion, updatedAt: new Date().toISOString().split('T')[0] }))
    );
    setHasAcceptedTerms(false);
    setIsOnboardingModalOpen(true);
  };

  // Nurse booking modals state (BRD V1.0)
  const [selectedNurseForBooking, setSelectedNurseForBooking] = useState<Nurse | null>(null);
  const [isNurseBookingModalOpen, setIsNurseBookingModalOpen] = useState(false);
  const [isInstantRequestModalOpen, setIsInstantRequestModalOpen] = useState(false);
  const [isScheduledContractModalOpen, setIsScheduledContractModalOpen] = useState(false);

  // Review Writer state
  const [reviewTarget, setReviewTarget] = useState<{ type: 'pharmacy' | 'nurse'; id: string; name: string } | null>(null);
  const [isReviewWriterOpen, setIsReviewWriterOpen] = useState(false);

  // Handlers - Location (BRD V2.0 Multi-level Area)
  const handleSelectDistrict = (district: District, thana: string, division?: string) => {
    setSelectedDistrict(district);
    setSelectedThana(thana);
    if (division) setSelectedDivision(division);
  };

  // Handlers - Cart
  const handleAddToCart = (medicine: Medicine) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.medicine.id === medicine.id);
      if (existing) {
        return prevCart.map((item) =>
          item.medicine.id === medicine.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { medicine, quantity: 1 }];
    });
    setIsCartModalOpen(true);
  };

  const handleUpdateCartQuantity = (medicineId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(medicineId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.medicine.id === medicineId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveCartItem = (medicineId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.medicine.id !== medicineId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Handlers - Orders
  const handlePlaceOrder = (orderData: Partial<MedicineOrder>) => {
    const newOrder: MedicineOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: orderData.customerName || 'Tanvir Ahmed',
      customerPhone: orderData.customerPhone || '01711223344',
      deliveryAddress: orderData.deliveryAddress || 'Dhanmondi, Dhaka',
      thana: selectedThana,
      district: selectedDistrict,
      pharmacyId: orderData.pharmacyId || 'ph_1',
      pharmacyName: orderData.pharmacyName || 'Lazz Pharma',
      items: orderData.items || [],
      subtotal: orderData.subtotal || 0,
      discountTotal: orderData.discountTotal || 0,
      deliveryFee: orderData.deliveryFee || 40,
      totalPrice: orderData.totalPrice || 0,
      paymentMethod: orderData.paymentMethod || 'bKash',
      paymentStatus: orderData.paymentStatus || 'Paid',
      prescriptionUrl: orderData.prescriptionUrl,
      prescriptionFileName: orderData.prescriptionFileName,
      status: 'Pending',
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      estimatedDeliveryMinutes: 25,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Reduce stock counts in live medicine list
    newOrder.items.forEach((item) => {
      setMedicines((prevMeds) =>
        prevMeds.map((m) =>
          m.id === item.medicine.id
            ? { ...m, stock: Math.max(0, m.stock - item.quantity) }
            : m
        )
      );
    });

    setActiveCustomerTab('orders');
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' as const } : o))
    );
  };

  // Handlers - Nurse Booking
  const handleOpenNurseBooking = (nurse: Nurse) => {
    setSelectedNurseForBooking(nurse);
    setIsNurseBookingModalOpen(true);
  };

  const handleConfirmNurseBooking = (bookingData: Partial<NurseBooking>) => {
    const newBooking: NurseBooking = {
      id: `NBK-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: bookingData.customerName || 'Tanvir Ahmed',
      customerPhone: bookingData.customerPhone || '01711223344',
      patientAddress: bookingData.patientAddress || 'Dhanmondi, Dhaka',
      thana: selectedThana,
      district: selectedDistrict,
      nurseId: bookingData.nurseId || '',
      nurseName: bookingData.nurseName || '',
      nursePhoto: bookingData.nursePhoto || '',
      nursePhone: bookingData.nursePhone || '01700-000000',
      serviceType: bookingData.serviceType || 'Injection',
      date: bookingData.date || new Date().toISOString().split('T')[0],
      timeSlot: bookingData.timeSlot || '08:00 AM - 12:00 PM',
      durationHours: bookingData.durationHours || 2,
      totalAmount: bookingData.totalAmount || 1000,
      paymentMethod: bookingData.paymentMethod || 'bKash',
      paymentStatus: 'Paid',
      status: 'Pending',
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      notes: bookingData.notes,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setActiveCustomerTab('bookings');
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' as const } : b))
    );
  };

  // Handlers - Pharmacy Partner Actions
  const handleAddMedicine = (newMedData: Omit<Medicine, 'id'>) => {
    const newMed: Medicine = {
      ...newMedData,
      id: `med_${Date.now()}`,
    };
    setMedicines((prev) => [newMed, ...prev]);
  };

  const handleUpdateMedicine = (updatedMed: Medicine) => {
    setMedicines((prev) => prev.map((m) => (m.id === updatedMed.id ? updatedMed : m)));
  };

  const handleDeleteMedicine = (medicineId: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== medicineId));
  };

  const handleUpdateOrderStatus = (orderId: string, status: MedicineOrder['status']) => {
    setOrders((prev) => {
      const updated = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
      const targetOrder = updated.find((o) => o.id === orderId);

      // BRD Rule-1: Commission calculation for Completed/Delivered transactions
      if (targetOrder && status === 'Delivered') {
        const ph = pharmacies.find((p) => p.id === targetOrder.pharmacyId);
        const ledgerEntry = processPharmacyOrderCommission(
          targetOrder,
          commissionRules
        );

        if (ledgerEntry) {
          setLedgerEntries((l) => [ledgerEntry, ...l]);

          // Update Vendor Wallet
          setVendorWallets((w) => {
            const existing = w.find((item) => item.vendorId === targetOrder.pharmacyId);
            const gross = targetOrder.totalPrice;
            const comm = ledgerEntry.platformCommission;
            const net = ledgerEntry.vendorReceivable;

            if (existing) {
              return w.map((item) =>
                item.vendorId === targetOrder.pharmacyId
                  ? {
                      ...item,
                      totalGrossSales: item.totalGrossSales + gross,
                      totalCommissionDeducted: item.totalCommissionDeducted + comm,
                      availableBalance: Math.max(0, item.availableBalance + net),
                    }
                  : item
              );
            } else {
              return [
                ...w,
                {
                  vendorId: targetOrder.pharmacyId,
                  vendorName: ph?.name || 'Pharmacy Vendor',
                  vendorType: 'Pharmacy' as const,
                  totalGrossSales: gross,
                  totalCommissionDeducted: comm,
                  totalWithdrawn: 0,
                  pendingWithdrawal: 0,
                  availableBalance: net,
                },
              ];
            }
          });

          // Audit log
          const log: AuditLogEntry = {
            id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
            timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            actor: 'System Commission Engine',
            role: 'superadmin',
            action: 'COMMISSION_APPLIED',
            module: 'Commission Management',
            details: `Applied ৳${ledgerEntry.platformCommission.toFixed(2)} commission for Pharmacy Order #${targetOrder.id}`,
            status: 'Success',
          };
          setAuditLogs((a) => [log, ...a]);
        }
      }

      return updated;
    });
  };

  // Handlers - Nurse Partner Actions
  const handleUpdateBookingStatus = (bookingId: string, status: NurseBooking['status']) => {
    setBookings((prev) => {
      const updated = prev.map((b) => (b.id === bookingId ? { ...b, status } : b));
      const targetBooking = updated.find((b) => b.id === bookingId);

      // BRD Rule-1: Commission calculation for Completed visits
      if (targetBooking && status === 'Completed') {
        const nr = nurses.find((n) => n.id === targetBooking.nurseId);
        const ledgerEntry = processNurseBookingCommission(
          targetBooking,
          commissionRules
        );

        if (ledgerEntry) {
          setLedgerEntries((l) => [ledgerEntry, ...l]);

          // Update Vendor Wallet
          setVendorWallets((w) => {
            const existing = w.find((item) => item.vendorId === targetBooking.nurseId);
            const gross = targetBooking.totalAmount;
            const comm = ledgerEntry.platformCommission;
            const net = ledgerEntry.vendorReceivable;

            if (existing) {
              return w.map((item) =>
                item.vendorId === targetBooking.nurseId
                  ? {
                      ...item,
                      totalGrossSales: item.totalGrossSales + gross,
                      totalCommissionDeducted: item.totalCommissionDeducted + comm,
                      availableBalance: Math.max(0, item.availableBalance + net),
                    }
                  : item
              );
            } else {
              return [
                ...w,
                {
                  vendorId: targetBooking.nurseId,
                  vendorName: nr?.name || 'Nurse Vendor',
                  vendorType: 'Nurse' as const,
                  totalGrossSales: gross,
                  totalCommissionDeducted: comm,
                  totalWithdrawn: 0,
                  pendingWithdrawal: 0,
                  availableBalance: net,
                },
              ];
            }
          });

          // Audit log
          const log: AuditLogEntry = {
            id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
            timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            actor: 'System Commission Engine',
            role: 'superadmin',
            action: 'COMMISSION_APPLIED',
            module: 'Commission Management',
            details: `Applied ৳${ledgerEntry.platformCommission.toFixed(2)} commission for Nurse Booking #${targetBooking.id}`,
            status: 'Success',
          };
          setAuditLogs((a) => [log, ...a]);
        }
      }

      return updated;
    });
  };

  // BRD Commission & Settlement Handlers
  const handleAddCommissionRule = (ruleData: Omit<CommissionRule, 'id' | 'createdAt'>) => {
    const newRule: CommissionRule = {
      ...ruleData,
      id: `CR-${Date.now()}`,
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    };
    setCommissionRules((prev) => [newRule, ...prev]);

    const log: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: 'Super Admin DGHS',
      role: 'superadmin',
      action: 'COMMISSION_RULE_CREATED',
      module: 'Commission Management',
      details: `Created rule (${newRule.commissionRate}${newRule.commissionType === 'Percentage' ? '%' : ' BDT'}) for ${newRule.serviceType}`,
      status: 'Success',
    };
    setAuditLogs((p) => [log, ...p]);
  };

  const handleToggleRuleStatus = (ruleId: string) => {
    setCommissionRules((prev) =>
      prev.map((r) =>
        r.id === ruleId ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r
      )
    );
  };

  const handleApproveSettlement = (settlementId: string) => {
    setSettlementPayouts((prev) =>
      prev.map((s) => {
        if (s.id === settlementId) {
          const updated: SettlementPayout = {
            ...s,
            status: 'Approved & Paid',
            processedAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            processedBy: 'Super Admin DGHS',
          };

          // Update vendor wallet withdrawn & available balance
          setVendorWallets((wallets) =>
            wallets.map((w) =>
              w.vendorId === s.vendorId
                ? {
                    ...w,
                    totalWithdrawn: w.totalWithdrawn + s.amount,
                    availableBalance: Math.max(0, w.availableBalance - s.amount),
                  }
                : w
            )
          );

          return updated;
        }
        return s;
      })
    );

    const log: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: 'Super Admin DGHS',
      role: 'superadmin',
      action: 'SETTLEMENT_APPROVED',
      module: 'Commission Management',
      details: `Approved payout settlement #${settlementId}`,
      status: 'Success',
    };
    setAuditLogs((p) => [log, ...p]);
  };

  const handleRejectSettlement = (settlementId: string, reason?: string) => {
    setSettlementPayouts((prev) =>
      prev.map((s) =>
        s.id === settlementId
          ? {
              ...s,
              status: 'Rejected',
              processedAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
              processedBy: 'Super Admin DGHS',
              notes: reason || 'Audit check failed',
            }
          : s
      )
    );
  };

  const handleProcessRefundReversal = (referenceId: string) => {
    // BRD Section 9 Rule-3: Refund Reversal Logic
    setLedgerEntries((prev) =>
      prev.map((l) =>
        l.referenceId === referenceId || l.id === referenceId
          ? { ...l, status: 'Refund Reversed' }
          : l
      )
    );

    const target = ledgerEntries.find((l) => l.referenceId === referenceId || l.id === referenceId);
    if (target) {
      // Restore vendor wallet balance if commission was reversed
      setVendorWallets((wallets) =>
        wallets.map((w) =>
          w.vendorId === target.vendorId
            ? {
                ...w,
                totalGrossSales: Math.max(0, w.totalGrossSales - target.grossAmount),
                totalCommissionDeducted: Math.max(0, w.totalCommissionDeducted - target.commissionDeducted),
                availableBalance: Math.max(0, w.availableBalance - target.netVendorReceivable),
              }
            : w
        )
      );
    }
  };

  const handleRequestWithdrawal = (
    vendorId: string,
    vendorName: string,
    vendorType: 'Nurse' | 'Pharmacy',
    amount: number,
    paymentMethod: 'bKash' | 'Nagad' | 'Bank Transfer',
    accountDetails: string
  ) => {
    const newPayout: SettlementPayout = {
      id: `SETTLE-${Math.floor(100 + Math.random() * 900)}`,
      vendorId,
      vendorName,
      vendorType,
      amount,
      paymentMethod,
      accountDetails,
      status: 'Pending Admin Approval',
      requestedAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    };

    setSettlementPayouts((prev) => [newPayout, ...prev]);

    const log: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: vendorName,
      role: vendorType === 'Nurse' ? 'nurse' : 'pharmacy',
      action: 'SETTLEMENT_REQUESTED',
      module: 'Commission Management',
      details: `Requested ৳${amount.toFixed(2)} settlement payout via ${paymentMethod}`,
      status: 'Success',
    };
    setAuditLogs((p) => [log, ...p]);
  };

  // BRD Feature 1: Medicine Catalog Bulk Import Handler
  const handleBulkImportMedicines = (newMeds: Omit<Medicine, 'id'>[], log: Omit<BulkUploadLog, 'id'>) => {
    const createdMeds: Medicine[] = newMeds.map((m, idx) => ({
      ...m,
      id: `m_bulk_${Date.now()}_${idx}`,
    }));

    setMedicines((prev) => [...createdMeds, ...prev]);

    const newLog: BulkUploadLog = {
      ...log,
      id: `BULK-${Math.floor(100 + Math.random() * 900)}`,
    };
    setBulkUploadLogs((prev) => [newLog, ...prev]);

    const audit: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: log.fileName,
      role: 'pharmacy',
      action: 'BULK_MEDICINE_IMPORT',
      module: 'Medicine Catalog',
      details: `Bulk imported ${newMeds.length} medicines. Total rows: ${log.totalRows}, Errors: ${log.errorCount}`,
      status: 'Success',
    };
    setAuditLogs((p) => [audit, ...p]);
  };

  // BRD Feature 2: Prescription Request Submission Handler
  const handleSubmitPrescriptionRequest = (req: Omit<PrescriptionRequest, 'id' | 'status' | 'createdAt'>) => {
    const newReq: PrescriptionRequest = {
      ...req,
      id: `PR-${Math.floor(10000 + Math.random() * 90000)}`,
      status: 'Pending',
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    };

    setPrescriptionRequests((prev) => [newReq, ...prev]);

    const audit: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: req.patientName,
      role: 'customer',
      action: 'PRESCRIPTION_UPLOADED',
      module: 'Prescription Management',
      details: `Uploaded prescription. Doctor: ${req.doctorName || 'N/A'}, Target Pharmacy: ${req.selectedPharmacyName || 'All'}`,
      status: 'Success',
    };
    setAuditLogs((p) => [audit, ...p]);
  };

  // BRD Feature 2: Pharmacy Quotation Handler
  const handleSubmitPrescriptionQuotation = (requestId: string, quotation: Omit<PrescriptionQuotation, 'id' | 'createdAt'>) => {
    const fullQuotation: PrescriptionQuotation = {
      ...quotation,
      id: `QUOTE-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    };

    setPrescriptionRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'Quoted', quotation: fullQuotation }
          : r
      )
    );

    const audit: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: quotation.pharmacyName,
      role: 'pharmacy',
      action: 'PRESCRIPTION_QUOTATION_SENT',
      module: 'Prescription Management',
      details: `Sent quotation #${fullQuotation.id} total BDT ${fullQuotation.totalPrice}`,
      status: 'Success',
    };
    setAuditLogs((p) => [audit, ...p]);
  };

  // BRD Feature 2: Patient Quotation Acceptance & Checkout Handler
  const handleAcceptPrescriptionQuotation = (requestId: string, paymentMethod: 'bKash' | 'Nagad' | 'COD' | 'Card') => {
    const targetReq = prescriptionRequests.find((r) => r.id === requestId);
    if (!targetReq || !targetReq.quotation) return;

    const quote = targetReq.quotation;

    // Convert quotation into an active MedicineOrder
    const newOrder: MedicineOrder = {
      id: `ORD-RX-${Math.floor(1000 + Math.random() * 9000)}`,
      pharmacyId: quote.pharmacyId,
      pharmacyName: quote.pharmacyName,
      customerName: targetReq.patientName,
      customerPhone: targetReq.patientPhone,
      deliveryAddress: targetReq.deliveryAddress,
      district: selectedDistrict,
      thana: selectedThana,
      items: quote.items.map((it) => ({
        medicine: {
          id: it.medicineId || `m_${Math.random()}`,
          pharmacyId: quote.pharmacyId,
          pharmacyName: quote.pharmacyName,
          name: it.medicineName,
          genericName: it.genericName,
          company: 'Square / Beximco',
          strength: it.strength,
          category: 'Painkiller',
          price: it.unitPrice,
          discountPercent: 0,
          stock: 50,
          expiryDate: '2028-12-31',
          requiresPrescription: true,
        },
        quantity: it.quantity,
      })),
      subtotal: quote.subtotal,
      discountTotal: 0,
      deliveryFee: quote.deliveryFee,
      totalPrice: quote.totalPrice,
      paymentMethod,
      paymentStatus: 'Paid',
      estimatedDeliveryMinutes: quote.estimatedDeliveryMinutes || 30,
      status: 'Accepted',
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      prescriptionUrl: targetReq.prescriptionUrl,
    };

    setOrders((prev) => [newOrder, ...prev]);

    setPrescriptionRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Accepted' } : r))
    );

    // Trigger Commission Ledger calculations for this order
    const entry = processPharmacyOrderCommission(newOrder, commissionRules);
    if (entry) {
      setLedgerEntries((prev) => [entry, ...prev]);
    }
  };

  const handleRejectPrescriptionQuotation = (requestId: string) => {
    setPrescriptionRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Rejected' } : r))
    );
  };

  const handleUpdateSchedule = (
    nurseId: string,
    newSchedule: Nurse['schedule'],
    config?: NurseAvailabilityConfig
  ) => {
    setNurses((prev) =>
      prev.map((n) =>
        n.id === nurseId
          ? { ...n, schedule: newSchedule, availabilityConfig: config || n.availabilityConfig }
          : n
      )
    );
  };

  const handleToggleNurseOnline = (nurseId: string) => {
    setNurses((prev) =>
      prev.map((n) => (n.id === nurseId ? { ...n, isOnline: !n.isOnline } : n))
    );
  };

  // BRD V1.0 - Instant Nurse Request Handlers
  const handleCreateInstantRequest = (
    reqData: Omit<InstantNurseRequest, 'id' | 'createdAt' | 'offers' | 'status'>
  ) => {
    const newRequest: InstantNurseRequest = {
      ...reqData,
      id: `INR-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      offers: [],
      status: 'Searching Nurse',
    };

    setInstantRequests((prev) => [newRequest, ...prev]);

    // Simulate auto-receiving offers from nearby nurses after 2 seconds
    setTimeout(() => {
      const mockOffer1: InstantNurseOffer = {
        id: `off_${Date.now()}_1`,
        requestId: newRequest.id,
        nurseId: 'nr_1',
        nurseName: 'Nurse Salma Akter, B.Sc RN',
        nursePhoto: 'https://images.unsplash.com/photo-1594824813571-24a69810d93a?auto=format&fit=crop&q=80&w=300',
        nurseRating: 4.9,
        nurseExperience: 7,
        distanceKm: 1.2,
        serviceCharge: 600,
        estimatedArrivalTime: '12-15 Mins',
        message: 'Available in Dhanmondi. I am equipped for IV & Saline push.',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setInstantRequests((prev) =>
        prev.map((r) =>
          r.id === newRequest.id
            ? { ...r, status: 'Offers Received', offers: [mockOffer1] }
            : r
        )
      );
    }, 2500);
  };

  const handleSendNurseOffer = (
    requestId: string,
    offerData: Omit<InstantNurseOffer, 'id' | 'createdAt'>
  ) => {
    const newOffer: InstantNurseOffer = {
      ...offerData,
      id: `off_${Date.now()}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setInstantRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updatedOffers = [...r.offers, newOffer];
          return {
            ...r,
            status: 'Offers Received',
            offers: updatedOffers,
          };
        }
        return r;
      })
    );
  };

  const handleSelectNurseOffer = (requestId: string, offer: InstantNurseOffer) => {
    setInstantRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          return {
            ...r,
            selectedNurseId: offer.nurseId,
            selectedOffer: offer,
            status: 'Booking Confirmed',
          };
        }
        return r;
      })
    );
  };

  const handleUpdateInstantRequestStatus = (
    requestId: string,
    status: InstantNurseRequest['status']
  ) => {
    setInstantRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
  };

  // BRD V1.0 - Scheduled & Contract Booking Handlers
  const handleCreateNurseBooking = (
    bookingData: Omit<NurseBooking, 'id' | 'createdAt' | 'status'>
  ) => {
    const newBooking: NurseBooking = {
      ...bookingData,
      id: `NBK-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      status: 'Accepted',
    };
    setBookings((prev) => [newBooking, ...prev]);
  };

  const handleCreateNurseContract = (
    contractData: Omit<NurseContract, 'id' | 'createdAt' | 'status' | 'completedVisits' | 'missedVisits'>
  ) => {
    const newContract: NurseContract = {
      ...contractData,
      id: `CTR-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      completedVisits: 0,
      missedVisits: 0,
      status: 'Active',
    };
    setNurseContracts((prev) => [newContract, ...prev]);
  };

  const handleLogContractVisit = (contractId: string) => {
    setNurseContracts((prev) =>
      prev.map((c) => {
        if (c.id === contractId) {
          const nextCompleted = c.completedVisits + 1;
          const isFinished = nextCompleted >= c.totalVisits;
          return {
            ...c,
            completedVisits: nextCompleted,
            status: isFinished ? 'Completed' : 'Active',
          };
        }
        return c;
      })
    );
  };

  // Handlers - Super Admin Actions
  const handleApprovePharmacy = (pharmacyId: string) => {
    setPharmacies((prev) =>
      prev.map((p) => (p.id === pharmacyId ? { ...p, status: 'approved' as const } : p))
    );
  };

  const handleRejectPharmacy = (pharmacyId: string) => {
    setPharmacies((prev) =>
      prev.map((p) => (p.id === pharmacyId ? { ...p, status: 'rejected' as const } : p))
    );
  };

  const handleApproveNurse = (nurseId: string) => {
    setNurses((prev) =>
      prev.map((n) => (n.id === nurseId ? { ...n, status: 'approved' as const } : n))
    );
  };

  const handleRejectNurse = (nurseId: string) => {
    setNurses((prev) =>
      prev.map((n) => (n.id === nurseId ? { ...n, status: 'rejected' as const } : n))
    );
  };

  const handleResolveComplaint = (complaintId: string) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === complaintId ? { ...c, status: 'Resolved' as const } : c))
    );
  };

  // Super Admin Handlers
  const handleUpdateSystemSettings = (newSettings: SystemSettings) => {
    setSystemSettings(newSettings);
    const log: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: 'Super Admin DGHS',
      role: 'superadmin',
      action: 'SYSTEM_SETTINGS_UPDATE',
      module: 'System Configuration',
      details: `Updated commission rate to ${newSettings.commissionRatePercent}% and tax to ${newSettings.taxPercent}%.`,
      status: 'Success',
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  const handleUpdatePaymentSettings = (newSettings: PaymentSettings) => {
    setPaymentSettings(newSettings);
  };

  const handleAddAdminUser = (newAdminData: Omit<AdminUser, 'id' | 'lastLogin'>) => {
    const newAdmin: AdminUser = {
      ...newAdminData,
      id: `adm_${Date.now()}`,
      lastLogin: 'Never (New Provision)',
    };
    setAdminUsers((prev) => [...prev, newAdmin]);

    const log: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: 'Super Admin DGHS',
      role: 'superadmin',
      action: 'ADMIN_PROVISION',
      module: 'Admin Management',
      details: `Provisioned new ${newAdmin.role} account for ${newAdmin.name} (${newAdmin.email}).`,
      status: 'Success',
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  const handleToggleMaintenanceMode = () => {
    setSystemSettings((prev) => {
      const next = !prev.maintenanceMode;
      const log: AuditLogEntry = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        actor: 'Super Admin DGHS',
        role: 'superadmin',
        action: 'MAINTENANCE_TOGGLE',
        module: 'System Security Barrier',
        details: `Maintenance mode changed to ${next ? 'ACTIVE' : 'INACTIVE'}.`,
        status: 'Warning',
      };
      setAuditLogs((p) => [log, ...p]);
      return { ...prev, maintenanceMode: next };
    });
  };

  const handleTriggerBackup = () => {
    const log: AuditLogEntry = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      actor: 'Super Admin DGHS',
      role: 'superadmin',
      action: 'DATABASE_BACKUP',
      module: 'Infrastructure',
      details: 'Triggered manual database snapshot export.',
      status: 'Success',
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  // Reviews
  const handleOpenReviewWriter = (type: 'pharmacy' | 'nurse', id: string, name: string) => {
    setReviewTarget({ type, id, name });
    setIsReviewWriterOpen(true);
  };

  const handleAddReview = (newReview: Review) => {
    setReviews((prev) => [newReview, ...prev]);
  };

  const activePharmacyForRole = pharmacies[0]; // e.g. Lazz Pharma
  const activeNurseForRole = nurses[0]; // e.g. Nurse Salma Akter

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-500 selection:text-white">
      {/* Top Navbar Header (BRD V2.0 Enterprise SaaS Layout) */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        selectedDivision={selectedDivision}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        onOpenDistrictModal={() => setIsDistrictModalOpen(true)}
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
        onOpenCart={() => setIsCartModalOpen(true)}
        onOpenAIAdvisor={() => setIsAIAdvisorOpen(true)}
        onOpenEmergencySOS={() => setIsEmergencySOSOpen(true)}
        onOpenRoleMatrix={() => setIsRoleMatrixOpen(true)}
        onOpenHelpCenter={() => setIsHelpCenterOpen(true)}
        onOpenPolicyCenter={handleOpenPolicyCenter}
        activeCustomerTab={activeCustomerTab}
        setActiveCustomerTab={setActiveCustomerTab}
      />

      {/* Main View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentRole === 'customer' && (
          <CustomerView
            activeTab={activeCustomerTab}
            setActiveTab={setActiveCustomerTab}
            selectedDistrict={selectedDistrict}
            selectedThana={selectedThana}
            medicines={medicines}
            pharmacies={pharmacies}
            nurses={nurses}
            orders={orders}
            bookings={bookings}
            instantRequests={instantRequests}
            contracts={nurseContracts}
            reviews={reviews}
            prescriptionRequests={prescriptionRequests}
            onAddToCart={handleAddToCart}
            onOpenNurseBooking={handleOpenNurseBooking}
            onOpenInstantModal={() => setIsInstantRequestModalOpen(true)}
            onOpenScheduledModal={(nurse) => {
              setSelectedNurseForBooking(nurse || null);
              setIsScheduledContractModalOpen(true);
            }}
            onSelectOffer={handleSelectNurseOffer}
            onCancelOrder={handleCancelOrder}
            onCancelBooking={handleCancelBooking}
            onCancelInstantRequest={(id) => handleUpdateInstantRequestStatus(id, 'Cancelled')}
            onOpenReviewWriter={handleOpenReviewWriter}
            onOpenAIAdvisor={() => setIsAIAdvisorOpen(true)}
            onOpenPrescriptionUploadModal={() => setIsPrescriptionUploadOpen(true)}
            onOpenPrescriptionDetailsModal={(req) => setSelectedPrescriptionForDetails(req)}
          />
        )}

        {currentRole === 'pharmacy' && (
          <PharmacyView
            pharmacy={activePharmacyForRole}
            medicines={medicines}
            orders={orders}
            selectedDistrict={selectedDistrict}
            prescriptionRequests={prescriptionRequests}
            bulkUploadLogs={bulkUploadLogs}
            onBulkImportMedicines={handleBulkImportMedicines}
            onSubmitQuotation={handleSubmitPrescriptionQuotation}
            vendorWallet={
              vendorWallets.find((w) => w.vendorId === activePharmacyForRole.id) || {
                vendorId: activePharmacyForRole.id,
                vendorName: activePharmacyForRole.name,
                vendorType: 'Pharmacy',
                totalGrossSales: 0,
                totalCommissionDeducted: 0,
                totalWithdrawn: 0,
                availableBalance: 0,
              }
            }
            settlementPayouts={settlementPayouts}
            onAddMedicine={handleAddMedicine}
            onUpdateMedicine={handleUpdateMedicine}
            onDeleteMedicine={handleDeleteMedicine}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onRequestWithdrawal={(amount, method, account) =>
              handleRequestWithdrawal(
                activePharmacyForRole.id,
                activePharmacyForRole.name,
                'Pharmacy',
                amount,
                method,
                account
              )
            }
          />
        )}

        {currentRole === 'nurse' && (
          <NurseView
            nurse={activeNurseForRole}
            bookings={bookings}
            instantRequests={instantRequests}
            contracts={nurseContracts}
            selectedDistrict={selectedDistrict}
            vendorWallet={
              vendorWallets.find((w) => w.vendorId === activeNurseForRole.id) || {
                vendorId: activeNurseForRole.id,
                vendorName: activeNurseForRole.name,
                vendorType: 'Nurse',
                totalGrossSales: 0,
                totalCommissionDeducted: 0,
                totalWithdrawn: 0,
                availableBalance: 0,
              }
            }
            settlementPayouts={settlementPayouts}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onUpdateSchedule={handleUpdateSchedule}
            onSendOffer={handleSendNurseOffer}
            onUpdateInstantStatus={handleUpdateInstantRequestStatus}
            onToggleNurseOnline={handleToggleNurseOnline}
            onLogContractVisit={handleLogContractVisit}
            onRequestWithdrawal={(amount, method, account) =>
              handleRequestWithdrawal(
                activeNurseForRole.id,
                activeNurseForRole.name,
                'Nurse',
                amount,
                method,
                account
              )
            }
          />
        )}

        {currentRole === 'admin' && (
          <AdminView
            pharmacies={pharmacies}
            nurses={nurses}
            orders={orders}
            bookings={bookings}
            complaints={complaints}
            selectedDistrict={selectedDistrict}
            commissionRules={commissionRules}
            ledgerEntries={ledgerEntries}
            settlementPayouts={settlementPayouts}
            vendorWallets={vendorWallets}
            onApprovePharmacy={handleApprovePharmacy}
            onRejectPharmacy={handleRejectPharmacy}
            onApproveNurse={handleApproveNurse}
            onRejectNurse={handleRejectNurse}
            onResolveComplaint={handleResolveComplaint}
            onAddCommissionRule={handleAddCommissionRule}
            onToggleRuleStatus={handleToggleRuleStatus}
            onApproveSettlement={handleApproveSettlement}
            onRejectSettlement={handleRejectSettlement}
            onProcessRefundReversal={handleProcessRefundReversal}
          />
        )}

        {currentRole === 'superadmin' && (
          <SuperAdminView
            pharmacies={pharmacies}
            nurses={nurses}
            orders={orders}
            bookings={bookings}
            complaints={complaints}
            selectedDistrict={selectedDistrict}
            adminUsers={adminUsers}
            permissionMatrix={permissionMatrix}
            systemSettings={systemSettings}
            paymentSettings={paymentSettings}
            auditLogs={auditLogs}
            cmsItems={cmsItems}
            commissionRules={commissionRules}
            ledgerEntries={ledgerEntries}
            settlementPayouts={settlementPayouts}
            vendorWallets={vendorWallets}
            cmsContent={cmsContent}
            policyDocuments={policyDocuments}
            policyAcceptanceLogs={policyAcceptanceLogs}
            onUpdateSystemSettings={handleUpdateSystemSettings}
            onUpdatePaymentSettings={handleUpdatePaymentSettings}
            onAddAdminUser={handleAddAdminUser}
            onToggleMaintenanceMode={handleToggleMaintenanceMode}
            onTriggerBackup={handleTriggerBackup}
            onAddCommissionRule={handleAddCommissionRule}
            onToggleRuleStatus={handleToggleRuleStatus}
            onApproveSettlement={handleApproveSettlement}
            onRejectSettlement={handleRejectSettlement}
            onProcessRefundReversal={handleProcessRefundReversal}
            onResetOnboardingBanner={handleResetOnboardingBanner}
            onUpdateCMSContent={handleUpdateCMSContent}
            onUpdatePolicyDocument={handleUpdatePolicyDocument}
            onBumpPolicyVersion={handleBumpPolicyVersion}
          />
        )}
      </main>

      {/* Website & App Footer (BRD V1.0 Option 2) */}
      <Footer
        selectedDistrict={selectedDistrict}
        currentRole={currentRole}
        onOpenPolicyCenter={handleOpenPolicyCenter}
        onOpenOnboardingModal={() => setIsOnboardingModalOpen(true)}
        supportHotline={cmsContent.supportHotline}
        supportEmail={cmsContent.supportEmail}
      />

      {/* Global Policy, Legal & Help Center Modal (BRD V1.0 Option 1 & 3) */}
      <PolicyCenterModal
        isOpen={isPolicyCenterOpen}
        onClose={() => setIsPolicyCenterOpen(false)}
        policyDocuments={policyDocuments}
        currentRole={currentRole}
        initialSelectedSlug={selectedPolicySlug}
        onAcceptPolicy={() => {
          handleAcceptTerms(true);
          setIsPolicyCenterOpen(false);
        }}
        hasAcceptedTerms={hasAcceptedTerms}
      />

      {/* Global Modals */}
      <OnboardingModal
        isOpen={isOnboardingModalOpen}
        onClose={() => setIsOnboardingModalOpen(false)}
        currentRole={currentRole}
        selectedDistrict={selectedDistrict}
        hasAcceptedTerms={hasAcceptedTerms}
        onAcceptTerms={handleAcceptTerms}
        cmsContent={cmsContent}
        onOpenPolicyCenter={() => setIsPolicyCenterOpen(true)}
      />

      <RoleMatrixModal
        isOpen={isRoleMatrixOpen}
        onClose={() => setIsRoleMatrixOpen(false)}
        matrixData={permissionMatrix}
        currentRole={currentRole}
      />

      <HelpCenterModal
        isOpen={isHelpCenterOpen}
        onClose={() => setIsHelpCenterOpen(false)}
        currentRole={currentRole}
        supportHotline={cmsContent.supportHotline}
        supportEmail={cmsContent.supportEmail}
      />

      <DistrictSelectorModal
        isOpen={isDistrictModalOpen}
        onClose={() => setIsDistrictModalOpen(false)}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        selectedDivision={selectedDivision}
        onSelect={handleSelectDistrict}
      />

      <AIAdvisorModal
        isOpen={isAIAdvisorOpen}
        onClose={() => setIsAIAdvisorOpen(false)}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
      />

      <EmergencySOSModal
        isOpen={isEmergencySOSOpen}
        onClose={() => setIsEmergencySOSOpen(false)}
        district={selectedDistrict}
        thana={selectedThana}
      />

      <CartCheckoutModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        onPlaceOrder={handlePlaceOrder}
      />

      <NurseBookingModal
        isOpen={isNurseBookingModalOpen}
        onClose={() => setIsNurseBookingModalOpen(false)}
        nurse={selectedNurseForBooking}
        existingBookings={bookings}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        onConfirmBooking={handleConfirmNurseBooking}
      />

      <InstantNurseRequestModal
        isOpen={isInstantRequestModalOpen}
        onClose={() => setIsInstantRequestModalOpen(false)}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        onCreateRequest={handleCreateInstantRequest}
      />

      <ScheduledContractModal
        isOpen={isScheduledContractModalOpen}
        onClose={() => setIsScheduledContractModalOpen(false)}
        nurses={nurses}
        preselectedNurse={selectedNurseForBooking}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        onCreateBooking={handleCreateNurseBooking}
        onCreateContract={handleCreateNurseContract}
      />

      {reviewTarget && (
        <ReviewWriterModal
          isOpen={isReviewWriterOpen}
          onClose={() => {
            setIsReviewWriterOpen(false);
            setReviewTarget(null);
          }}
          targetType={reviewTarget.type}
          targetId={reviewTarget.id}
          targetName={reviewTarget.name}
          onAddReview={handleAddReview}
        />
      )}

      {/* BRD Feature 2: Prescription Management Modals */}
      <PrescriptionUploadModal
        isOpen={isPrescriptionUploadOpen}
        onClose={() => setIsPrescriptionUploadOpen(false)}
        pharmacies={pharmacies}
        selectedDistrict={selectedDistrict}
        selectedThana={selectedThana}
        onSubmitPrescription={handleSubmitPrescriptionRequest}
      />

      {selectedPrescriptionForDetails && (
        <PrescriptionOrderDetailsModal
          isOpen={!!selectedPrescriptionForDetails}
          onClose={() => setSelectedPrescriptionForDetails(null)}
          request={selectedPrescriptionForDetails}
          onAcceptQuotation={handleAcceptPrescriptionQuotation}
          onRejectQuotation={handleRejectPrescriptionQuotation}
        />
      )}
    </div>
  );
}
