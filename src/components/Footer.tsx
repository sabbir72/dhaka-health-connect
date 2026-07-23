import React from 'react';
import { District, UserRole } from '../types';
import {
  HeartPulse,
  ShieldCheck,
  PhoneCall,
  Mail,
  MapPin,
  ExternalLink,
  BookOpen,
  HelpCircle,
  FileText,
  Building,
  Scale
} from 'lucide-react';

interface FooterProps {
  selectedDistrict: District;
  currentRole: UserRole;
  onOpenPolicyCenter: (slug?: string) => void;
  onOpenOnboardingModal: () => void;
  supportHotline?: string;
  supportEmail?: string;
}

export const Footer: React.FC<FooterProps> = ({
  selectedDistrict,
  onOpenPolicyCenter,
  onOpenOnboardingModal,
  supportHotline = '16263 / 10655',
  supportEmail = 'support@healthconnect.gov.bd',
}) => {
  return (
    <footer id="platform-footer" className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Brand & Hotline Banner */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-800 pb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black shadow-lg">
              <HeartPulse className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white tracking-tight">
                HealthConnect Bangladesh
              </h3>
              <p className="text-slate-400 text-xs">
                একই ডিজিটাল প্ল্যাটফর্মে রোগী, নার্স এবং ফার্মেসির ডিজিটাল নেটওয়ার্ক • <span className="text-blue-400 font-bold">{selectedDistrict} District Hub</span>
              </p>
            </div>
          </div>

          {/* Hotline Box */}
          <div className="flex flex-wrap items-center gap-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2 text-white font-bold">
              <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>জাতীয় হটলাইন: {supportHotline}</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div className="flex items-center gap-2 text-slate-300 font-mono text-[11px]">
              <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>{supportEmail}</span>
            </div>
          </div>
        </div>

        {/* 5 Organized Columns Grid per BRD V1.1 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 text-slate-400">
          
          {/* Column 1: Company */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide flex items-center gap-1.5">
              <Building className="w-4 h-4 text-blue-400" />
              <span>Company</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={() => onOpenPolicyCenter('about-us')} className="hover:text-white transition">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('contact-us')} className="hover:text-white transition">
                  Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('our-mission')} className="hover:text-white transition">
                  Our Mission
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('careers')} className="hover:text-white transition">
                  Careers
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('support')} className="hover:text-white transition">
                  Support
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Help Center */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>Help Center</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={onOpenOnboardingModal} className="hover:text-white transition flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-amber-400" />
                  <span>Welcome & Overview</span>
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('user-manual')} className="hover:text-white transition">
                  User Manual
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('faq')} className="hover:text-white transition">
                  FAQ
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('report-problem')} className="hover:text-white transition">
                  Report Problem
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Policies */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Policies</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={() => onOpenPolicyCenter('terms-and-conditions')} className="hover:text-white transition">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('privacy-policy')} className="hover:text-white transition">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('refund-policy')} className="hover:text-white transition">
                  Refund Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('cancellation-policy')} className="hover:text-white transition">
                  Cancellation Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('cookie-policy')} className="hover:text-white transition">
                  Cookie Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Service Policies */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Service Policies</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={() => onOpenPolicyCenter('nurse-policy')} className="hover:text-white transition">
                  Nurse Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('pharmacy-policy')} className="hover:text-white transition">
                  Pharmacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('commission-policy')} className="hover:text-white transition">
                  Commission Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('payment-policy')} className="hover:text-white transition">
                  Payment Policy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('withdrawal-policy')} className="hover:text-white transition">
                  Withdrawal Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5: Legal */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-purple-400" />
              <span>Legal</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={() => onOpenPolicyCenter('disclaimer')} className="hover:text-white transition text-amber-300">
                  Disclaimer
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('data-protection')} className="hover:text-white transition">
                  Data Protection
                </button>
              </li>
              <li>
                <button onClick={() => onOpenPolicyCenter('community-guidelines')} className="hover:text-white transition">
                  Community Guidelines
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright & District Status */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © 2026 HealthConnect Bangladesh (BRD V1.1 Welcome & Footer Policy Structure). All Rights Reserved.
          </div>

          <div className="flex items-center gap-4">
            <span>District Hub: <strong className="text-slate-300">{selectedDistrict}</strong></span>
            <span>Version: <strong className="text-slate-300">V2.1 (BRD V1.1)</strong></span>
            <button
              onClick={() => onOpenPolicyCenter()}
              className="text-blue-400 hover:underline flex items-center gap-1 font-bold"
            >
              <span>Full Policy & Legal Center</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
