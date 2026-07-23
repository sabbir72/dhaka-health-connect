import React, { useState } from 'react';
import { UserRole, District, Nurse, Pharmacy, MedicineOrder, NurseBooking } from '../types';
import {
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  HelpCenter,
  HelpCircle,
  User,
  UserCheck,
  Store,
  ShieldAlert,
  Zap,
  Info,
  Clock,
  MapPin,
  Upload,
  FileSpreadsheet,
  Check,
  RotateCcw
} from 'lucide-react';

interface HappyPathGuideWidgetProps {
  currentRole: UserRole;
  selectedDistrict: District;
  selectedThana?: string;
  // State indicators for dynamic context
  nurseData?: Nurse | null;
  pharmacyData?: Pharmacy | null;
  pendingNurseCount?: number;
  pendingPharmacyCount?: number;
  totalOrdersCount?: number;
  totalBookingsCount?: number;
  // Navigation / Action Callbacks
  onOpenOnboardingModal?: () => void;
  onOpenNurseBooking?: () => void;
  onOpenInstantRequest?: () => void;
  onOpenPrescriptionUpload?: () => void;
  onOpenBulkUpload?: () => void;
  onOpenHelpCenter?: () => void;
  onNavigateTab?: (tabName: string) => void;
  onOpenDistrictSelector?: () => void;
}

export const HappyPathGuideWidget: React.FC<HappyPathGuideWidgetProps> = ({
  currentRole,
  selectedDistrict,
  selectedThana,
  nurseData,
  pharmacyData,
  pendingNurseCount = 0,
  pendingPharmacyCount = 0,
  totalOrdersCount = 0,
  totalBookingsCount = 0,
  onOpenOnboardingModal,
  onOpenNurseBooking,
  onOpenInstantRequest,
  onOpenPrescriptionUpload,
  onOpenBulkUpload,
  onOpenHelpCenter,
  onNavigateTab,
  onOpenDistrictSelector,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  // Define steps and evaluate state per role
  const getRoleHappyPath = () => {
    switch (currentRole) {
      case 'customer': {
        const hasAddress = Boolean(selectedThana && selectedThana !== 'All');
        const hasDistrict = Boolean(selectedDistrict);
        const hasOrders = totalOrdersCount > 0 || totalBookingsCount > 0;

        const steps = [
          {
            id: 1,
            title: 'Step 1: Profile & Address',
            desc: 'আপনার District ও Thana Location নির্বাচন করুন যাতে নিকটস্থ সার্ভিস দেখতে পান।',
            isComplete: hasDistrict && hasAddress,
            actionText: 'Set Location',
            onAction: onOpenDistrictSelector,
          },
          {
            id: 2,
            title: 'Step 2: Location & District Hub',
            desc: `বর্তমান সক্রিয় হাব: ${selectedDistrict} ${selectedThana ? `(${selectedThana})` : ''}`,
            isComplete: hasDistrict,
            actionText: 'Change District',
            onAction: onOpenDistrictSelector,
          },
          {
            id: 3,
            title: 'Step 3: Select Service',
            desc: 'Medicine Order, Instant Nurse, অথবা Scheduled Time Slot Booking নির্বাচন করুন।',
            isComplete: true,
            actionText: 'Book Nurse',
            onAction: onOpenNurseBooking,
          },
          {
            id: 4,
            title: 'Step 4: Upload Prescription (If required)',
            desc: 'Prescription প্রয়োজন হলে ডাক্তারের স্লিপ বা ছবি Upload করুন।',
            isComplete: false,
            actionText: 'Upload Prescription',
            onAction: onOpenPrescriptionUpload,
          },
          {
            id: 5,
            title: 'Step 5: Confirm Booking & Pay',
            desc: 'bKash, Nagad, Rocket বা Card-এর মাধ্যমে সহজে অগ্রিম পেমেন্ট সম্পন্ন করুন।',
            isComplete: hasOrders,
            actionText: 'Instant Request',
            onAction: onOpenInstantRequest,
          },
          {
            id: 6,
            title: 'Step 6: Track Service Live',
            desc: 'ম্যাপে ডেলিভারি ও নার্সের আগমন রিয়েল-টাইমে পর্যবেক্ষণ করুন।',
            isComplete: hasOrders,
          },
          {
            id: 7,
            title: 'Step 7: Rating & Review',
            desc: 'সার্ভিস শেষে অভিজ্ঞতার ওপর ভিত্তি করে Rating ও Review প্রদান করুন।',
            isComplete: false,
          },
        ];

        // Smart Contextual Banner
        let contextAlert = {
          message: 'স্বাগতম! সহজেই নিকটস্থ নার্স ও ফার্মেসি থেকে সেবা নিতে সার্ভিস বুক করুন।',
          actionText: 'Book Nurse Service',
          onAction: onOpenNurseBooking,
          type: 'info' as const,
        };

        if (!hasAddress) {
          contextAlert = {
            message: 'আপনার ঠিকানা সম্পূর্ণ করুন, যাতে নিকটস্থ Nurse ও Pharmacy সঠিকভাবে দেখানো যায়।',
            actionText: 'Set Thana / District',
            onAction: onOpenDistrictSelector,
            type: 'warning' as const,
          };
        } else if (!hasOrders) {
          contextAlert = {
            message: 'আপনার প্রথম Nurse Booking অথবা Medicine Order তৈরি করে দ্রুত সেবা উপভোগ করুন।',
            actionText: 'Explore Nurses',
            onAction: onOpenNurseBooking,
            type: 'info' as const,
          };
        }

        return {
          title: 'Patient Happy Path Guide (রোগী পরিচিতি ও সহজ গাইড)',
          subtitle: '৫ মিনিটের মধ্যে সফলভাবে প্রথম সেবা নিতে নিচের ধাপগুলো অনুসরণ করুন।',
          steps,
          reminders: [
            'সম্পূর্ণ ঠিকানা ও ল্যান্ডমার্ক প্রদান করুন।',
            'প্রেসক্রিপশনের ক্ষেত্রে স্পষ্ট ছবি আপলোড করুন।',
            'শুধুমাত্র BNMC লাইসেন্সপ্রাপ্ত নার্স ও নিবন্ধিত ফার্মেসি পছন্দ করুন।',
          ],
          contextAlert,
        };
      }

      case 'nurse': {
        const isVerified = nurseData?.isVerified || false;
        const isOnline = nurseData?.isOnline || false;
        const hasSchedule = (nurseData?.schedule && nurseData.schedule.length > 0) || Boolean(nurseData?.availabilityConfig);

        const steps = [
          {
            id: 1,
            title: 'Step 1: Profile Complete',
            desc: 'আপনার অভিজ্ঞতা, ডিগ্রি ও কাজের বিভাগ আপডেট রাখুন।',
            isComplete: true,
          },
          {
            id: 2,
            title: 'Step 2: Nursing License Upload',
            desc: 'BNMC রেজিস্টার্ড নার্সিং লাইসেন্স আপলোড করে ভেরিফিকেশনে জমা দিন।',
            isComplete: isVerified,
            actionText: isVerified ? 'Verified ✓' : 'License Details',
          },
          {
            id: 3,
            title: 'Step 3: Admin Verification',
            desc: 'অ্যাডমিন টিম আপনার ডকুমেন্টস চেক করে ভেরিফাইড ব্যাজ অনুমোদন দেবে।',
            isComplete: isVerified,
          },
          {
            id: 4,
            title: 'Step 4: Configure Time Slots & Availability',
            desc: 'আপনার সুবিধামতো কাজের দিন, সময় ও বিরতি নির্ধারণ করুন।',
            isComplete: hasSchedule,
            actionText: 'Set Schedule',
            onAction: () => onNavigateTab?.('schedule'),
          },
          {
            id: 5,
            title: 'Step 5: Turn Duty Status Online',
            desc: 'অনলাইন স্ট্যাটাস চালু করলেই আশেপাশের রোগীরা আপনার স্লট বুক করতে পারবে।',
            isComplete: isOnline,
            actionText: isOnline ? 'Online ✓' : 'Go Online',
          },
          {
            id: 6,
            title: 'Step 6: Accept Requests & Provide Service',
            desc: 'জরুরি রিকোয়েস্ট বা নির্দিষ্ট স্লটে উপস্থিত হয়ে পেশাদার সেবা দিন।',
            isComplete: true,
            actionText: 'View Requests',
            onAction: () => onNavigateTab?.('requests'),
          },
          {
            id: 7,
            title: 'Step 7: Earnings & Wallet Settlement',
            desc: 'সার্ভিস পেমেন্ট ওয়ালেটে জমা হবে, সহজেই bKash/Nagad-এ উইথড্র করুন।',
            isComplete: true,
            actionText: 'View Wallet',
            onAction: () => onNavigateTab?.('wallet'),
          },
        ];

        let contextAlert = {
          message: 'আপনি প্রস্তুত! নতুন সার্ভিস রিকোয়েস্ট গ্রহণে অনলাইন স্ট্যাটাস সচল রাখুন।',
          actionText: 'Manage Schedule',
          onAction: () => onNavigateTab?.('schedule'),
          type: 'info' as const,
        };

        if (!isVerified) {
          contextAlert = {
            message: 'আপনার প্রোফাইল ৮০% সম্পূর্ণ। এডমিন ভেরিফিকেশনের জন্য BNMC লাইসেন্স নিশ্চিত করুন।',
            actionText: 'Review Profile',
            onAction: () => onNavigateTab?.('profile'),
            type: 'warning' as const,
          };
        } else if (!isOnline) {
          contextAlert = {
            message: 'আপনার Duty Status বর্তমানে Offline. রোগীরা সার্ভিস বুক করার জন্য Online চালু করুন।',
            actionText: 'Go to Duty Control',
            onAction: () => onNavigateTab?.('requests'),
            type: 'warning' as const,
          };
        }

        return {
          title: 'Nurse Happy Path Guide (নার্স গাইডলাইন)',
          subtitle: 'সহজে সার্ভিস রিকোয়েস্ট গ্রহণ ও ওয়ালেট আয়ের জন্য গাইড অনুসরণ করুন।',
          steps,
          reminders: [
            'রোগীর বাসায় নির্ধারিত সময়সূচি মেনে সময়মতো উপস্থিত থাকুন।',
            'নিয়মিত আপনার Availability & Time Slots আপডেট রাখুন।',
            'পেশাদার আচরণ বজায় রাখুন এবং রোগীর গোপনীয়তা রক্ষা করুন।',
          ],
          contextAlert,
        };
      }

      case 'pharmacy': {
        const isVerified = pharmacyData?.isVerified || false;
        const hasCatalog = (pharmacyData?.medicines && pharmacyData.medicines.length > 0) || false;

        const steps = [
          {
            id: 1,
            title: 'Step 1: Pharmacy Profile Complete',
            desc: 'ফার্মেসির নাম, ঠিকানা ও যোগাযোগের ফোন নম্বর আপডেট করুন।',
            isComplete: true,
          },
          {
            id: 2,
            title: 'Step 2: License Upload (Trade & Drug)',
            desc: 'বৈধ ট্রেড লাইসেন্স ও ড্রাগ লাইসেন্স আপলোড করুন।',
            isComplete: isVerified,
          },
          {
            id: 3,
            title: 'Step 3: Medicine Catalog Bulk Upload',
            desc: 'CSV / Excel ফাইল ব্যবহার করে একসাথে ওষুধ ক্যাটালগ ও স্টক আপলোড করুন।',
            isComplete: hasCatalog,
            actionText: 'Bulk Import',
            onAction: onOpenBulkUpload,
          },
          {
            id: 4,
            title: 'Step 4: Manage Inventory & Pricing',
            desc: 'ওষুধের দাম, ডিসকাউন্ট ও স্টক আউট নিয়মিত পর্যবেক্ষণ ও আপডেট করুন।',
            isComplete: hasCatalog,
            actionText: 'Inventory Tab',
            onAction: () => onNavigateTab?.('inventory'),
          },
          {
            id: 5,
            title: 'Step 5: Review Prescription Quotations',
            desc: 'রোগীদের পাঠানো প্রেসক্রিপশন দেখে ওষুধের কোটেশন তৈরি ও বুকিং গ্রহণ করুন।',
            isComplete: true,
            actionText: 'Orders Tab',
            onAction: () => onNavigateTab?.('orders'),
          },
          {
            id: 6,
            title: 'Step 6: Pack & Dispatch Delivery',
            desc: 'অর্ডার প্যাক করে সময়মতো রাইডারের মাধ্যমে রোগীর কাছে পাঠান।',
            isComplete: true,
          },
          {
            id: 7,
            title: 'Step 7: Commission & Wallet Settlement',
            desc: 'বিক্রিত ওষুধের অর্থ ওয়ালেটে জমা হবে, পেআউট রিকোয়েস্ট পাঠান।',
            isComplete: true,
            actionText: 'Wallet Tab',
            onAction: () => onNavigateTab?.('wallet'),
          },
        ];

        let contextAlert = {
          message: 'ফার্মেসি ক্যাটালগ সক্রিয় আছে। নতুন প্রেসক্রিপশন অর্ডার দেখুন ও প্রস্তুত করুন।',
          actionText: 'View Orders',
          onAction: () => onNavigateTab?.('orders'),
          type: 'info' as const,
        };

        if (!hasCatalog) {
          contextAlert = {
            message: 'আপনার ক্যাটালগে ওষুধ নেই। Bulk Upload ব্যবহার করে দ্রুত Medicine Catalog যোগ করুন।',
            actionText: 'Bulk Import CSV',
            onAction: onOpenBulkUpload,
            type: 'warning' as const,
          };
        } else if (!isVerified) {
          contextAlert = {
            message: 'লাইসেন্স ভেরিফিকেশন চলমান। এডমিন অনুমোদন দিলে ব্যাজ নিশ্চিত হবে।',
            actionText: 'Check Profile',
            onAction: () => onNavigateTab?.('profile'),
            type: 'info' as const,
          };
        }

        return {
          title: 'Pharmacy Happy Path Guide (ফার্মেসি অপারেশন গাইড)',
          subtitle: 'সহজে ক্যাটালগ ম্যানেজ, অর্ডার প্রসেস এবং পেমেন্ট রিসিভ করতে নির্দেশাবলী দেখুন।',
          steps,
          reminders: [
            'মেয়াদোত্তীর্ণ (Expired) কোনো ওষুধ বিক্রি বা আপলোড করবেন না।',
            'স্টক শেষ হলে দ্রুত ইনভেন্টরিতে Stock Out আপডেট করুন।',
            'ডেলিভারি টাইমলাইন এবং মানসম্মত প্যাকিং বজায় রাখুন।',
          ],
          contextAlert,
        };
      }

      case 'admin': {
        const hasPending = pendingNurseCount > 0 || pendingPharmacyCount > 0;

        const steps = [
          {
            id: 1,
            title: 'Step 1: Pending Approvals Review',
            desc: 'নার্স লাইসেন্স ও ফার্মেসি ভেরিফিকেশন আবেদন পরীক্ষা ও ব্যাকগ্রাউন্ড চেক করুন।',
            isComplete: !hasPending,
            actionText: 'Verifications',
            onAction: () => onNavigateTab?.('verifications'),
          },
          {
            id: 2,
            title: 'Step 2: Monitor Daily Medicine Orders',
            desc: 'ফার্মেসি থেকে দ্রুত ওষুধ ডিসপ্যাচ ও ডেলিভারি নিশ্চিত করুন।',
            isComplete: true,
            actionText: 'Orders Feed',
            onAction: () => onNavigateTab?.('orders'),
          },
          {
            id: 3,
            title: 'Step 3: Monitor Service Requests',
            desc: 'নার্স টাইম স্লট বুকিং ও জরুরি সার্ভিসেসের রিয়েল-টাইম স্ট্যাটাস ট্রাক করুন।',
            isComplete: true,
            actionText: 'Nurse Bookings',
            onAction: () => onNavigateTab?.('bookings'),
          },
          {
            id: 4,
            title: 'Step 4: Commission & Ledger Audit',
            desc: 'ফার্মেসি ও নার্সিং কমিশন অ্যাকাউন্টস পরীক্ষা ও অনুমোদন দিন।',
            isComplete: true,
            actionText: 'Commission Ledger',
            onAction: () => onNavigateTab?.('commissions'),
          },
          {
            id: 5,
            title: 'Step 5: Customer Complaints & Tickets',
            desc: 'রোগী বা ভেন্ডরদের অভিযোগ দ্রুত সমাধান ও মনিটর করুন।',
            isComplete: true,
            actionText: 'Complaints',
            onAction: () => onNavigateTab?.('complaints'),
          },
        ];

        let contextAlert = {
          message: 'সিস্টেম স্বাভাবিকভাবে চালিত হচ্ছে। ডেইলি অপারেশনাল রিপোর্টস পর্যবেক্ষণ করুন।',
          actionText: 'Overview',
          onAction: () => onNavigateTab?.('analytics'),
          type: 'info' as const,
        };

        if (hasPending) {
          contextAlert = {
            message: `জরুরি: আজ ${pendingNurseCount}টি Nurse Verification এবং ${pendingPharmacyCount}টি Pharmacy Verification অপেক্ষমাণ রয়েছে।`,
            actionText: 'Review Approvals',
            onAction: () => onNavigateTab?.('verifications'),
            type: 'warning' as const,
          };
        }

        return {
          title: 'Admin Operational Happy Path Guide',
          subtitle: 'দৈনন্দিন প্লাটফর্ম মনিটরিং ও কোয়ালিটি নিশ্চিত করতে গাইড দেখুন।',
          steps,
          reminders: [
            'পেন্ডিং নার্স ও ফার্মেসি ভেরিফিকেশন আবেদন দ্রুত পরীক্ষা করুন।',
            'জরুরি কাস্টমার অভিযোগ অগ্রাধিকারের ভিত্তিতে সমাধান করুন।',
            'কমিশন ও সেটেলমেন্ট রিপোর্ট নিয়মিত অডিট করুন।',
          ],
          contextAlert,
        };
      }

      case 'superadmin': {
        const steps = [
          {
            id: 1,
            title: 'Step 1: District Hub Management',
            desc: 'বাংলাদেশের ৬৪টি জেলা ও থানা কভারেজ সচল ও কনফিগার করুন।',
            isComplete: true,
            actionText: 'Districts',
            onAction: () => onNavigateTab?.('districts'),
          },
          {
            id: 2,
            title: 'Step 2: Commission Engine & Rules',
            desc: 'ফার্মেসি এবং নার্স বুকিং কমিশন হার (Tiered % / Flat ৳) সেট করুন।',
            isComplete: true,
            actionText: 'Commission Rules',
            onAction: () => onNavigateTab?.('commissions'),
          },
          {
            id: 3,
            title: 'Step 3: Access Control & Permissions',
            desc: 'অ্যাডমিন ইউজার এবং রোল ভিত্তিক সিকিউরিটি পারমিশন পারমিট করুন।',
            isComplete: true,
            actionText: 'Role Matrix',
            onAction: () => onNavigateTab?.('access_control'),
          },
          {
            id: 4,
            title: 'Step 4: Policy & Onboarding CMS',
            desc: 'টার্মস অফ সার্ভিস, পলিসি ভার্সন এবং অনবোর্ডিং মেসেজ আপডেট করুন।',
            isComplete: true,
            actionText: 'CMS & Policies',
            onAction: () => onNavigateTab?.('cms'),
          },
          {
            id: 5,
            title: 'Step 5: Financial Analytics & System Maintenance',
            desc: 'রেভিনিউ রিপোর্টস দেখুন এবং প্রয়োজনীয় ব্যাকআপ বা মেইনটেনেন্স চালান।',
            isComplete: true,
            actionText: 'System Health',
            onAction: () => onNavigateTab?.('system'),
          },
        ];

        return {
          title: 'Super Admin Strategy & Configuration Guide',
          subtitle: 'প্ল্যাটফর্মের নীতি নির্ধারণ, কমিশন রুলস ও সিস্টেম ম্যানেজমেন্ট আপডেট করুন।',
          steps,
          reminders: [
            'জেলা ভিত্তিক কভারেজ নেটওয়ার্ক সক্রিয় রাখুন।',
            'কমিশন নিয়মাবলী ভেন্ডর চুক্তির সাথে মিল রেখে কনফিগার করুন।',
            'অনবোর্ডিং পলিসি নিয়মিত আপডেট করে ব্যবহারকারীদের স্বচ্ছ তথ্য দিন।',
          ],
          contextAlert: {
            message: 'সিস্টেম গ্লোবাল কনফিগারেশন রেডি। কমিশন ও রোল ম্যাট্রিক্স সচল রয়েছে।',
            actionText: 'Manage CMS Content',
            onAction: () => onNavigateTab?.('cms'),
            type: 'info' as const,
          },
        };
      }

      default:
        return {
          title: 'General Getting Started Guide',
          subtitle: 'ব্যবহারবিধি শিখতে ধাপগুলো অনুসরণ করুন।',
          steps: [],
          reminders: [],
          contextAlert: {
            message: 'স্বাগতম! সিস্টেম গাইড দেখতে বাটনে ক্লিক করুন।',
            actionText: 'Open Tour',
            onAction: onOpenOnboardingModal,
            type: 'info' as const,
          },
        };
    }
  };

  const happyPathData = getRoleHappyPath();
  const completedStepsCount = happyPathData.steps.filter((s) => s.isComplete).length;
  const totalSteps = happyPathData.steps.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 100;

  if (isDismissed) {
    return (
      <div className="bg-slate-900 text-white rounded-2xl p-3 px-4 flex items-center justify-between border border-slate-800 shadow-sm text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-bold">Getting Started Guide & Setup Helper ({progressPercent}% Completed)</span>
        </div>
        <button
          onClick={() => setIsDismissed(false)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-3 py-1.5 rounded-xl transition text-[11px] flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Show Setup Guide</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-md overflow-hidden text-slate-900 transition-all duration-200">
      
      {/* 1. Contextual Smart Guidance Widget (Next Step Bar) */}
      {happyPathData.contextAlert && (
        <div className={`p-3.5 sm:p-4 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
          happyPathData.contextAlert.type === 'warning'
            ? 'bg-amber-500/10 border-amber-300/40 text-amber-950'
            : 'bg-blue-600/10 border-blue-200 text-blue-950'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
              happyPathData.contextAlert.type === 'warning' ? 'bg-amber-500 text-white' : 'bg-blue-600 text-white'
            }`}>
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border tracking-wider ${
                happyPathData.contextAlert.type === 'warning'
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-blue-100 text-blue-900 border-blue-300'
              }`}>
                Smart UX Recommendation • Complete Your Setup
              </span>
              <p className="text-xs font-bold mt-0.5 leading-snug">
                {happyPathData.contextAlert.message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {happyPathData.contextAlert.onAction && (
              <button
                onClick={happyPathData.contextAlert.onAction}
                className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{happyPathData.contextAlert.actionText}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            )}

            {onOpenOnboardingModal && (
              <button
                onClick={onOpenOnboardingModal}
                className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1"
                title="Open Interactive Tour Popup"
              >
                <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Quick Tour</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. Expandable Happy Path Header & Progress Bar */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-md shrink-0">
            {progressPercent}%
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
                Guided Happy Path
              </span>
              <span className="text-[10px] text-slate-300">
                {completedStepsCount}/{totalSteps} Steps Completed
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-white mt-0.5">{happyPathData.title}</h3>
            <p className="text-xs text-slate-300 hidden sm:block">{happyPathData.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer flex items-center gap-1 text-xs font-bold"
          >
            <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer text-xs"
            title="Minimize Guide Widget"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Progress Bar Line */}
      <div className="w-full bg-slate-800 h-1.5">
        <div
          className="bg-gradient-to-r from-blue-500 to-emerald-400 h-1.5 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 3. Detailed Steps Checklist (Expandable Body) */}
      {isExpanded && (
        <div className="p-4 sm:p-5 bg-slate-50/70 space-y-5 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {happyPathData.steps.map((step) => (
              <div
                key={step.id}
                className={`p-3.5 rounded-2xl border transition flex items-start justify-between gap-3 ${
                  step.isComplete
                    ? 'bg-emerald-50/60 border-emerald-200 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-800 shadow-2xs hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                    step.isComplete
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {step.isComplete ? '✓' : step.id}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{step.title}</span>
                      {step.isComplete && (
                        <span className="text-[10px] text-emerald-700 bg-emerald-100 border border-emerald-300 px-1.5 py-0.2 rounded-full font-extrabold">
                          Done
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>

                {step.actionText && step.onAction && !step.isComplete && (
                  <button
                    onClick={step.onAction}
                    className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg transition shadow-2xs flex items-center gap-1 cursor-pointer"
                  >
                    <span>{step.actionText}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* System Reminders Box */}
          {happyPathData.reminders.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>System Operational Reminders (গুরুত্বপূর্ণ নির্দেশনা)</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-amber-950 font-medium">
                {happyPathData.reminders.map((rem, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 bg-white/70 p-2 rounded-xl border border-amber-200/50">
                    <Check className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                    <span>{rem}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Footer Links */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/70">
            <span>Help Needed? Contact District Healthcare Support</span>
            {onOpenHelpCenter && (
              <button
                onClick={onOpenHelpCenter}
                className="text-blue-700 hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Open Help Center</span>
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
