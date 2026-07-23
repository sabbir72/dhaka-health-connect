import React, { useState } from 'react';
import { PolicyDocument, UserRole } from '../types';
import {
  ShieldCheck,
  Search,
  FileText,
  UserCheck,
  Store,
  User,
  Scale,
  X,
  CheckCircle2,
  Calendar,
  Info,
  Printer,
  HelpCircle,
  PhoneCall,
  Sparkles,
  BookOpen
} from 'lucide-react';

interface PolicyCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  policyDocuments: PolicyDocument[];
  currentRole: UserRole;
  initialSelectedSlug?: string;
  onAcceptPolicy?: () => void;
  hasAcceptedTerms?: boolean;
}

export const PolicyCenterModal: React.FC<PolicyCenterModalProps> = ({
  isOpen,
  onClose,
  policyDocuments,
  currentRole,
  initialSelectedSlug,
  onAcceptPolicy,
  hasAcceptedTerms = true,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | 'General' | 'Patient' | 'Nurse' | 'Pharmacy' | 'Legal'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(() => {
    if (initialSelectedSlug) {
      const match = policyDocuments.find((p) => p.slug === initialSelectedSlug);
      if (match) return match.id;
    }
    return policyDocuments[0]?.id || 'pol_1';
  });

  if (!isOpen) return null;

  const filteredPolicies = policyDocuments.filter((policy) => {
    const matchesCategory =
      selectedCategory === 'All' || policy.category === selectedCategory;
    const matchesSearch =
      policy.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      policy.contentBangla.toLowerCase().includes(searchQuery.toLowerCase()) ||
      policy.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activePolicy =
    policyDocuments.find((p) => p.id === selectedPolicyId) ||
    filteredPolicies[0] ||
    policyDocuments[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-4 z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shrink-0 font-bold">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Policy, Legal & Help Center
                </h2>
                <span className="bg-emerald-500 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  BRD V1.0 Compliant
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                প্লাটফর্মের সকল আইনি নীতিমালা, শর্তাবলী, প্রাইভেসি পলিসি, সার্ভিস গাইডলাইন ও ইউজার ম্যানুয়াল কেন্দ্রীয় পলিসি সেন্টারে অ্যাক্সেস করুন।
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 z-10 shrink-0">
            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 transition"
              title="Print Active Document"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-xl transition"
              title="Close Policy Center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Top Control Bar: Search & Categories */}
        <div className="bg-slate-50 border-b border-slate-200 p-3 sm:px-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto text-xs font-bold scrollbar-none py-1">
            {[
              { id: 'All', label: 'All Policies', icon: FileText },
              { id: 'General', label: 'General & Legal', icon: ShieldCheck },
              { id: 'Patient', label: 'Patient Policies', icon: User },
              { id: 'Nurse', label: 'Nurse Policies', icon: UserCheck },
              { id: 'Pharmacy', label: 'Pharmacy Policies', icon: Store },
              { id: 'Legal', label: 'Legal & Ethics', icon: Scale },
            ].map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() =>
                    setSelectedCategory(
                      cat.id as 'All' | 'General' | 'Patient' | 'Nurse' | 'Pharmacy' | 'Legal'
                    )
                  }
                  className={`px-3 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs font-bold'
                      : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search policy, refund, booking..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600 shadow-2xs font-medium"
            />
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Column: Policy Document List */}
          <div className="md:col-span-5 lg:col-span-4 border-r border-slate-200 bg-slate-50/50 overflow-y-auto p-3 space-y-2 max-h-[50vh] md:max-h-[calc(92vh-180px)]">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
              <span>Documents ({filteredPolicies.length})</span>
              {searchQuery && (
                <span className="text-blue-600 font-normal">Filtered</span>
              )}
            </div>

            {filteredPolicies.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs space-y-2">
                <HelpCircle className="w-8 h-8 text-slate-300 mx-auto" />
                <p>No policy document found matching "{searchQuery}"</p>
              </div>
            ) : (
              filteredPolicies.map((pol) => {
                const isSelected = pol.id === activePolicy?.id;
                return (
                  <button
                    key={pol.id}
                    onClick={() => setSelectedPolicyId(pol.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          isSelected
                            ? 'bg-blue-700 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {pol.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-blue-800 text-blue-100'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {pol.version}
                      </span>
                    </div>

                    <h4 className="font-bold text-xs sm:text-sm leading-tight">
                      {pol.title}
                    </h4>

                    <div
                      className={`text-[10px] flex items-center justify-between mt-1 ${
                        isSelected ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      <span>Updated: {pol.updatedAt}</span>
                      {pol.isMandatoryForLogin && (
                        <span className="font-bold text-amber-300">Mandatory</span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Column: Active Policy Content Reader */}
          <div className="md:col-span-7 lg:col-span-8 p-6 overflow-y-auto max-h-[60vh] md:max-h-[calc(92vh-180px)] space-y-6 bg-white">
            {activePolicy ? (
              <div className="space-y-6 animate-in fade-in duration-150">
                {/* Meta Header */}
                <div className="border-b border-slate-200 pb-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-lg">
                      {activePolicy.category} Category
                    </span>
                    <span className="bg-slate-900 text-white text-xs font-mono font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Version {activePolicy.version}</span>
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1 rounded-lg flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Updated: {activePolicy.updatedAt}</span>
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                    {activePolicy.title}
                  </h3>

                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Published Authority: {activePolicy.publishedBy}</span>
                  </div>
                </div>

                {/* Content Reader Body */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 text-slate-800 text-xs sm:text-sm leading-relaxed whitespace-pre-line font-normal space-y-4">
                  {activePolicy.contentBangla}
                </div>

                {/* Additional Guidance Box */}
                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-blue-900">
                  <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold">আইনি নিশ্চয়তা (Legal Compliance & Security):</strong>
                    <p className="mt-1 leading-normal text-blue-800">
                      এই নীতিমালার শর্তাবলী বাংলাদেশ গণপ্রজাতন্ত্রী সরকারের ডিজিটাল নিরাপত্তা আইন, স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়ের দিকনির্দেশনা এবং DGDA/BNMC রেগুলেশন অনুযায়ী প্রস্তুতকৃত।
                    </p>
                  </div>
                </div>

                {/* Action Footer Bar */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <PhoneCall className="w-4 h-4 text-blue-600" />
                    <span>জাতীয় স্বাস্থ্য হটলাইন: <strong>১৬২৬৩ / ১০৬৫৫</strong></span>
                  </div>

                  {onAcceptPolicy && (
                    <button
                      onClick={onAcceptPolicy}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>I Have Read & Agree to Policy</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400">
                <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Please select a document from the list to view policy details.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
