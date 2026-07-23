import React, { useState } from 'react';
import {
  BookOpen,
  X,
  Search,
  User,
  Store,
  UserCheck,
  HelpCircle,
  Video,
  FileCode,
  PhoneCall,
  Mail,
  ChevronRight,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Info
} from 'lucide-react';
import { UserRole } from '../types';

interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  supportHotline?: string;
  supportEmail?: string;
}

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  supportHotline = '16263 / 10655',
  supportEmail = 'support@healthconnect.gov.bd',
}) => {
  const [activeTab, setActiveTab] = useState<'guides' | 'faq' | 'video' | 'release' | 'contact'>('guides');
  const [selectedRoleGuide, setSelectedRoleGuide] = useState<'customer' | 'nurse' | 'pharmacy'>(
    currentRole === 'nurse' ? 'nurse' : currentRole === 'pharmacy' ? 'pharmacy' : 'customer'
  );
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const FAQS = [
    {
      q: 'কিভাবে অনলাইনে দ্রুত ওষুধ অর্ডার করব?',
      a: 'HealthConnect অ্যাপে প্রবেশ করে আপনার এলাকা বা জেলা সিলেক্ট করুন। এরপর নিকটস্থ নিবন্ধিত ফার্মেসি থেকে ওষুধ সিলেক্ট করে কার্টে যোগ করুন এবং বিকাশ/নগদ/সিওডি মাধ্যমে পেমেন্ট সম্পন্ন করুন। ৩০ মিনিটে হোম ডেলিভারি পাওয়া যাবে।',
      category: 'Patient',
    },
    {
      q: 'জরুরি নার্স সেবার জন্য কি ডাক্তারের প্রেসক্রিপশন প্রয়োজন?',
      a: 'ইনজেকশন ক্যাথেটার বা ড্রেসিং এর মতো টেকনিক্যাল সেবার জন্য লাইসেন্সপ্রাপ্ত চিকিৎসকের প্রেসক্রিপশন আপলোড করা বাধ্যতামূলক। সাধারণ হোম কেয়ার বা বয়স্ক সেবায় প্রেসক্রিপশন শিথিলযোগ্য।',
      category: 'Patient',
    },
    {
      q: 'নার্সিং বুকিং ফি ও প্ল্যাটফর্ম চার্জ কত?',
      a: 'রোগীর কাছ থেকে সার্ভিস ফি সরাসরি নির্ধারিত। প্ল্যাটফর্ম ফি হিসেবে প্রতি ট্রানজেকশনে ৩০ ৳ যুক্ত হতে পারে এবং নার্সের ওয়ালেট থেকে সরকারের নীতি অনুযায়ী নির্ধারিত কমিশন কর্তন করা হয়।',
      category: 'Nurse',
    },
    {
      q: 'ফার্মেসি হিসেবে নিবন্ধন করতে কী কী ফাইল লাগবে?',
      a: 'DGDA অনুমোদিত বৈধ ড্রাগ লাইসেন্স, ট্রেড লাইসেন্স, ফার্মাসিস্টের সার্টিফিকেট এবং এনআইডি কার্ডের কপি স্ক্যান করে জমা দিতে হবে। এডমিন ভেরিফিকেশন সম্পন্ন হলে অনলাইন অর্ডারের সুযোগ মিলবে।',
      category: 'Pharmacy',
    },
    {
      q: 'জরুরি অ্যাম্বুলেন্স সেবা পেতে কী করতে হবে?',
      a: 'হেডারের 🚨 Emergency Center বা ৯৯৯ বাটনে ক্লিক করে সরাসরি জাতীয় অ্যাম্বুলেন্স অথবা নিকটস্থ হাসপাতালের সাথে সরাসরি সংযোগ স্থাপন করুন।',
      category: 'General',
    },
  ];

  const filteredFaqs = FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] my-auto">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center gap-4 z-10">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold shadow-lg shrink-0">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Help & Information Center
                </h2>
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  BRD V2.0
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                ইউজার গাইড, প্রশ্নোত্তর (FAQ), রিলিজ নোটস ও সাপোর্ট সেন্টারের তথ্যসমূহ
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-xl transition z-10"
            title="Close Help Center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Bar & Search */}
        <div className="bg-slate-50 border-b border-slate-200 p-3 sm:px-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold scrollbar-none py-1">
            <button
              onClick={() => setActiveTab('guides')}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                activeTab === 'guides'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>User Manual & Guides</span>
            </button>

            <button
              onClick={() => setActiveTab('faq')}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                activeTab === 'faq'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              <span>FAQ (প্রশ্নোত্তর)</span>
            </button>

            <button
              onClick={() => setActiveTab('video')}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                activeTab === 'video'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-purple-500" />
              <span>Video Tutorials</span>
            </button>

            <button
              onClick={() => setActiveTab('release')}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                activeTab === 'release'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-emerald-500" />
              <span>Release Notes V2.0</span>
            </button>

            <button
              onClick={() => setActiveTab('contact')}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                activeTab === 'contact'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5 text-red-500" />
              <span>Support Contact</span>
            </button>
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search guide, FAQ, topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600 shadow-2xs font-medium"
            />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto max-h-[65vh] space-y-6 bg-slate-50/50">
          
          {/* TAB 1: USER GUIDES */}
          {activeTab === 'guides' && (
            <div className="space-y-6">
              {/* Role Switcher */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs w-fit">
                <button
                  onClick={() => setSelectedRoleGuide('customer')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleGuide === 'customer'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Patient Guide</span>
                </button>
                <button
                  onClick={() => setSelectedRoleGuide('nurse')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleGuide === 'nurse'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Nurse Guide</span>
                </button>
                <button
                  onClick={() => setSelectedRoleGuide('pharmacy')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleGuide === 'pharmacy'
                      ? 'bg-amber-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  <span>Pharmacy Guide</span>
                </button>
              </div>

              {/* Patient Guide Details */}
              {selectedRoleGuide === 'customer' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
                  <div className="flex items-center gap-2 text-blue-700 font-black text-base border-b border-slate-100 pb-3">
                    <User className="w-5 h-5 text-blue-600" />
                    <span>রোগীদের জন্য ব্যবহার নির্দেশিকা (Patient User Manual)</span>
                  </div>
                  <ol className="space-y-3 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed list-decimal list-inside">
                    <li><strong>লোকেশন বা সার্ভিস এরিয়া নির্বাচন:</strong> অ্যাপের উপরে "Service Area" নির্বাচন করে আপনার বর্তমান জেলা ও থানা ঠিক করুন।</li>
                    <li><strong>ওষুধ অর্ডার ও প্রেসক্রিপশন:</strong> "Medicine & Stock" ট্যাবে প্রেসক্রিপশনের ছবি আপলোড করুন অথবা প্রয়োজনীয় ওষুধ সিলেক্ট করে কার্টে যোগ করুন।</li>
                    <li><strong>লাইসেন্সপ্রাপ্ত নার্স বুকিং:</strong> জরুরি ইনজেকশন, ড্রেসিং বা দীর্ঘমেয়াদী কেয়ারের জন্য পছন্দমতো নার্সের প্রোফাইল দেখে বুকিং নিশ্চিত করুন।</li>
                    <li><strong>লাইভ অর্ডার ট্র্যাকিং:</strong> মাই অর্ডারে আপনার ডেলিভারির বর্তমান অবস্থান ও রাইডার ট্র্যাকিং দেখতে পাবেন।</li>
                  </ol>
                </div>
              )}

              {/* Nurse Guide Details */}
              {selectedRoleGuide === 'nurse' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
                  <div className="flex items-center gap-2 text-emerald-700 font-black text-base border-b border-slate-100 pb-3">
                    <UserCheck className="w-5 h-5 text-emerald-600" />
                    <span>নার্সদের জন্য নির্দেশিকা (Licensed Nurse Manual)</span>
                  </div>
                  <ol className="space-y-3 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed list-decimal list-inside">
                    <li><strong>লাইসেন্স ও প্রোফাইল ভেরিফিকেশন:</strong> BNMC রেজিস্ট্রেশন নম্বর ও এনআইডি আপলোড করে প্রোফাইল এপ্রুভ করিয়ে নিন।</li>
                    <li><strong>অনলাইন/অফলাইন স্ট্যাটাস:</strong> সুবিধা অনুযায়ী নিজেকে Available করুন। নিকটস্থ রোগীদের থেকে Instant বা Scheduled সার্ভিস রিকোয়েস্ট আসবে।</li>
                    <li><strong>সার্ভিস ফি ও পেমেন্ট স্কিম:</strong> প্রতি ট্রানজেকশনে ডিজিটাল ওয়ালেটে টাকা জমা হবে। মিনিমাম ব্যালেন্স ১০০০ ৳ হলেই উইথড্র করতে পারবেন।</li>
                  </ol>
                </div>
              )}

              {/* Pharmacy Guide Details */}
              {selectedRoleGuide === 'pharmacy' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
                  <div className="flex items-center gap-2 text-amber-700 font-black text-base border-b border-slate-100 pb-3">
                    <Store className="w-5 h-5 text-amber-600" />
                    <span>ফার্মেসি পার্টনারদের জন্য নির্দেশিকা (Pharmacy Manual)</span>
                  </div>
                  <ol className="space-y-3 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed list-decimal list-inside">
                    <li><strong>স্টক ও ক্যাটাগরি আপডেট:</strong> লাইভ ইনভেন্টরিতে নতুন ওষুধ যোগ করুন এবং মূল্য ও ডিসকাউন্ট সেট করুন।</li>
                    <li><strong>অর্ডার হ্যান্ডলিং:</strong> নোটিফিকেশন আসতেই অর্ডার একসেপ্ট করুন এবং রাইডারের হাতে ওষুধ হস্তান্তর করার আগে প্রেসক্রিপশন যাচাই করুন।</li>
                    <li><strong>উইথড্রয়াল ও কমিশন লেজার:</strong> দৈনিক বিক্রীত অর্থের হিসাব ও ৫% কমিশন লেজার স্বচ্ছভাবে সুপার এডমিন ড্যাশবোর্ডে সংরক্ষিত থাকবে।</li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-500" />
                <span>সাধারণ জিজ্ঞাসা ও উত্তর ({filteredFaqs.length})</span>
              </h3>

              <div className="space-y-3">
                {filteredFaqs.map((faq, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
                        <ChevronRight className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{faq.q}</span>
                      </h4>
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">
                        {faq.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pl-6">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: VIDEO TUTORIALS */}
          {activeTab === 'video' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
                <Video className="w-8 h-8" />
              </div>
              <h3 className="text-base font-black text-slate-900">HealthConnect Video Tutorials & Walkthroughs</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                আমাদের অফিশিয়াল ইউটিউব ও ট্রেনিং চ্যানেলে অ্যাপের ব্যবহার সম্পর্কে পূর্ণাঙ্গ ভিডিও সেশন দেখুন। (Coming Soon)
              </p>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200 px-4 py-2 rounded-xl">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Video Guides Release Scheduled for Next Sprint</span>
              </div>
            </div>
          )}

          {/* TAB 4: RELEASE NOTES */}
          {activeTab === 'release' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-black text-slate-900">HealthConnect Enterprise BRD V2.0</h3>
                  <p className="text-xs text-slate-500">Released: July 2026 • Full SaaS Header & Service Area Architecture</p>
                </div>
                <span className="bg-emerald-500 text-slate-950 font-black text-xs px-3 py-1 rounded-full uppercase">
                  Version 2.0
                </span>
              </div>

              <ul className="space-y-2 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Dynamic Service Area Architecture:</strong> Division, District (Dhaka/Gazipur) & Thana/Area multi-level selector.</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Centralized Policy Center Drawer:</strong> Side drawer with searchable Legal, Privacy, Commission, and Terms documents.</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Smart Health AI Assistant:</strong> Location-aware contextual guidance for Dhaka and Gazipur hubs.</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>24/7 Emergency Center Drawer:</strong> National 999, local ambulance fleets, emergency blood banks & hospitals.</span>
                </li>
              </ul>
            </div>
          )}

          {/* TAB 5: SUPPORT CONTACT */}
          {activeTab === 'contact' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
                  <PhoneCall className="w-5 h-5" />
                  <span>জাতীয় স্বাস্থ্য হটলাইন</span>
                </div>
                <p className="text-2xl font-black text-slate-900 font-mono">{supportHotline}</p>
                <p className="text-xs text-slate-500">২৪ ঘণ্টা সার্ভিস চালু থাকে। যেকোনো জরুরী স্বাস্থ্য পরমার্শে বিনামূল্যে কল করুন।</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
                  <Mail className="w-5 h-5" />
                  <span>অফিশিয়াল ইমেইল সাপোর্ট</span>
                </div>
                <p className="text-sm font-mono font-bold text-slate-900">{supportEmail}</p>
                <p className="text-xs text-slate-500">অভিযোগ, প্ল্যাটফর্ম রিফান্ড কিংবা নিবন্ধনের বিষয়ে ইমেইল করুন। ২৪ ঘণ্টার মধ্যে রেসপন্স করা হবে।</p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-blue-600" />
            <span>HealthConnect Bangladesh Help & Information Center (BRD V2.0)</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition"
          >
            Close Help Center
          </button>
        </div>

      </div>
    </div>
  );
};
