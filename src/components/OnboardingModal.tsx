import React, { useState } from 'react';
import { UserRole, District } from '../types';
import {
  HeartPulse,
  User,
  UserCheck,
  Store,
  ShieldAlert,
  CheckCircle2,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  HelpCircle,
  Sliders,
  Check
} from 'lucide-react';

export interface CMSContent {
  welcomeTitle?: string;
  welcomeSubtitle?: string;
  supportHotline?: string;
  supportEmail?: string;
}

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  selectedDistrict: District;
  hasAcceptedTerms: boolean;
  onAcceptTerms: (dontShowAgain: boolean) => void;
  cmsContent?: CMSContent;
  onOpenPolicyCenter?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  selectedDistrict,
  onAcceptTerms,
  cmsContent = {} as CMSContent,
}) => {
  const [selectedRoleGuide, setSelectedRoleGuide] = useState<UserRole>(currentRole);

  if (!isOpen) return null;

  const handleStart = () => {
    onAcceptTerms(true);
    onClose();
  };

  const handleSkip = () => {
    onAcceptTerms(true);
    onClose();
  };

  const getRoleGuideSteps = (role: UserRole) => {
    switch (role) {
      case 'customer':
        return {
          title: 'Patient Happy Path Guide (রোগী পরিচিতি ও সহজ সার্ভিস সুবিধা)',
          steps: [
            'Step 1: Profile সম্পূর্ণ করুন এবং আপনার District ও Location নিশ্চিত করুন।',
            'Step 2: প্রয়োজনীয় Service নির্বাচন করুন (Medicine Order, Instant Nurse, Scheduled Time Slot)।',
            'Step 3: প্রয়োজন অনুযায়ী Prescription Upload করুন।',
            'Step 4: Booking বা Medicine Order Confirm করুন এবং Payment (bKash/Nagad) করুন।',
            'Step 5: Live Map-এ Service Track করুন এবং শেষ হলে Rating & Review প্রদান করুন।',
          ],
          reminders: [
            'ঠিকানা সম্পূর্ণ দিন যাতে দ্রুত সার্ভিস পাওয়া যায়।',
            'জরুরি প্রেসক্রিপশনের জন্য পরিষ্কার ছবি আপলোড করুন।',
            'BNMC অনুমোদিত ভেরিফাইড প্রোভাইডার নির্বাচন করুন।',
          ],
        };

      case 'nurse':
        return {
          title: 'Nurse Happy Path Guide (নার্স রেজিস্ট্রেশন ও সার্ভিস গাইড)',
          steps: [
            'Step 1: Profile Complete করুন এবং অভিজ্ঞতা যুক্ত করুন।',
            'Step 2: BNMC Nursing License Upload করুন।',
            'Step 3: Admin Verification সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।',
            'Step 4: Time Slots & Working Days সেট করুন এবং Online Status চালু করুন।',
            'Step 5: রোগীর সার্ভিস রিকোয়েস্ট গ্রহণ করুন এবং সময়মতো উপস্থিত থাকুন।',
            'Step 6: পেমেন্ট গ্রহণ ও Digital Wallet-এ আয় পর্যবেক্ষণ করুন।',
          ],
          reminders: [
            'রোগীর বাসায় সময়মতো উপস্থিত থাকুন।',
            'আপনার সময়সূচি নিয়মিত আপডেট রাখুন।',
            'পেশাদার আচরণ বজায় রাখুন এবং রোগীর তথ্য গোপন রাখুন।',
          ],
        };

      case 'pharmacy':
        return {
          title: 'Pharmacy Happy Path Guide (ফার্মেসি ক্যাটালগ ও অর্ডার ম্যানেজমেন্ট)',
          steps: [
            'Step 1: Pharmacy Profile Complete করুন।',
            'Step 2: Trade License ও Drug License Upload করুন।',
            'Step 3: Bulk Upload (CSV/Excel)-এর মাধ্যমে Medicine Catalog Import করুন।',
            'Step 4: Stock & Pricing নিয়মিত Update রাখুন।',
            'Step 5: Prescription Quotation তৈরি ও Order Pack/Dispatch করুন।',
            'Step 6: Settlement Report ও Wallet Balance দেখুন।',
          ],
          reminders: [
            'মেয়াদোত্তীর্ণ (Expired) কোনো ওষুধ আপলোড করবেন না।',
            'স্টক আউট হলে দ্রুত ক্যাটালগ আপডেট করুন।',
            'ডেলিভারি সময়সীমা কঠোরভাবে মেনে চলুন।',
          ],
        };

      case 'admin':
        return {
          title: 'Admin Operational Happy Path Guide (অপারেশন ও ভেরিফিকেশন গাইড)',
          steps: [
            'Step 1: Pending Nurse & Pharmacy Verification আবেদন অডিট করুন।',
            'Step 2: Daily Medicine Orders এবং Delivery Status মনিটর করুন।',
            'Step 3: Service Requests এবং Nurse Booking Real-time Track করুন।',
            'Step 4: Commission & Ledger Settlements Review ও Audit করুন।',
            'Step 5: Customer Complaints & Support Tickets সমাধান করুন।',
          ],
          reminders: [
            'পেন্ডিং ভেরিফিকেশন দ্রুত সম্পন্ন করুন।',
            'জরুরি কমপ্লেইন অগ্রাধিকারের সাথে সমাধান করুন।',
            'কমিশন রিপোর্ট নিয়মিত মনিটর করুন।',
          ],
        };

      case 'superadmin':
        return {
          title: 'Super Admin Strategy & Configuration Guide (সিস্টেম কনফিগারেশন)',
          steps: [
            'Step 1: District Management & Coverage কনফিগার করুন।',
            'Step 2: Commission Rate Rules (Tiered % / Flat ৳) সেট করুন।',
            'Step 3: User Roles & Access Control Permission Matrix আপডেট করুন।',
            'Step 4: Platform Policies, CMS & Guided Tour Content আপডেট করুন।',
            'Step 5: Business Analytics, Revenue Reports & System Maintenance পরিচালনা করুন।',
          ],
          reminders: [
            'জেলা হাব কভারেজ নেটওয়ার্ক সক্রিয় রাখুন।',
            'কমিশন রুলস ভেন্ডর পলিসির সাথে সামঞ্জস্যপূর্ণ রাখুন।',
            'সিস্টেম সিকিউরিটি ও ডাটাবেস অডিট সম্পন্ন রাখুন।',
          ],
        };

      default:
        return {
          title: 'Healthcare System Overview',
          steps: [],
          reminders: [],
        };
    }
  };

  const activeGuide = getRoleGuideSteps(selectedRoleGuide);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto relative">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-blue-600/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 -top-12 w-36 h-36 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

          {/* Close Button Top Right */}
          <button
            onClick={handleSkip}
            className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 p-2 rounded-xl transition cursor-pointer z-20 flex items-center gap-1 text-xs font-bold"
            title="Close Welcome Popup"
          >
            <span>Skip</span>
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shrink-0">
                <HeartPulse className="w-6 h-6" />
              </div>
              <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>{selectedDistrict} District Hub • BRD Guided Onboarding</span>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
              {cmsContent.welcomeTitle || 'Welcome to HealthConnect Bangladesh'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
              {cmsContent.welcomeSubtitle ||
                'একটি নিরাপদ, নির্ভরযোগ্য এবং স্মার্ট Healthcare Platform, যেখানে রোগী, নার্স এবং ফার্মেসি একই ডিজিটাল প্ল্যাটফর্মে যুক্ত হয়ে স্বাস্থ্যসেবা গ্রহণ ও প্রদান করতে পারবেন।'}
            </p>
          </div>
        </div>

        {/* Role Happy Path Tabs Header */}
        <div className="bg-slate-900 px-6 py-2 border-t border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-thin">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Happy Path Guide for:
          </span>
          {[
            { role: 'customer' as UserRole, label: 'Patient' },
            { role: 'nurse' as UserRole, label: 'Nurse' },
            { role: 'pharmacy' as UserRole, label: 'Pharmacy' },
            { role: 'admin' as UserRole, label: 'Admin' },
            { role: 'superadmin' as UserRole, label: 'Super Admin' },
          ].map((tab) => (
            <button
              key={tab.role}
              onClick={() => setSelectedRoleGuide(tab.role)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer border ${
                selectedRoleGuide === tab.role
                  ? 'bg-blue-600 text-white border-blue-400 shadow-xs'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {tab.label} {currentRole === tab.role && '★'}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[65vh] overflow-y-auto bg-slate-50/50">
          
          {/* Active Role Happy Path Steps */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
                <span>{activeGuide.title}</span>
              </h3>
              <span className="text-[10px] bg-blue-50 text-blue-700 font-extrabold px-2.5 py-1 rounded-full border border-blue-200 uppercase">
                {selectedRoleGuide} Role
              </span>
            </div>

            <div className="space-y-2.5">
              {activeGuide.steps.map((stepText, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed pt-0.5">
                    {stepText}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* System Reminders */}
          {activeGuide.reminders.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>System Operational Tips (জরুরি টিপস)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-amber-950 font-medium">
                {activeGuide.reminders.map((rem, idx) => (
                  <div key={idx} className="bg-white/80 p-2.5 rounded-xl border border-amber-200/60 flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                    <span className="text-[11px]">{rem}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Platform Highlights Badges */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Platform Standard Highlights</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-[11px] font-bold">
              {[
                'Verified Providers',
                'Secure Gateway',
                'Real-time Tracking',
                'BNMC Certified',
                'Digital Ledger'
              ].map((highlight, idx) => (
                <div key={idx} className="bg-slate-800/90 border border-slate-700 rounded-xl p-2.5 text-center text-slate-200 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-white p-4 sm:p-5 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={handleSkip}
            className="px-5 py-2.5 rounded-2xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer flex items-center gap-1.5"
          >
            <X className="w-4 h-4 text-slate-500" />
            <span>Close Guide</span>
          </button>

          <button
            onClick={handleStart}
            className="px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-600/20 transition cursor-pointer flex items-center gap-2"
          >
            <span>Start Using App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};

