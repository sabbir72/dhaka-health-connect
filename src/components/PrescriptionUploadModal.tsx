import React, { useState } from 'react';
import { PrescriptionRequest, District, Pharmacy } from '../types';
import {
  Upload,
  FileText,
  X,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Calendar,
  MapPin,
  Phone,
  User,
  Info,
  Clock,
  Send
} from 'lucide-react';

interface PrescriptionUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDistrict: District;
  selectedThana: string;
  pharmacies: Pharmacy[];
  onSubmitPrescription: (data: Omit<PrescriptionRequest, 'id' | 'createdAt' | 'status'>) => void;
}

export const PrescriptionUploadModal: React.FC<PrescriptionUploadModalProps> = ({
  isOpen,
  onClose,
  selectedDistrict,
  selectedThana,
  pharmacies,
  onSubmitPrescription,
}) => {
  const [patientName, setPatientName] = useState('Tanvir Ahmed');
  const [patientPhone, setPatientPhone] = useState('01711223344');
  const [deliveryAddress, setDeliveryAddress] = useState('House 42, Road 7A, Dhanmondi R/A, Dhaka');
  const [thana, setThana] = useState(selectedThana || 'Dhanmondi');
  const [doctorName, setDoctorName] = useState('Dr. K. M. Rahman (MBBS, FCPS)');
  const [prescriptionDate, setPrescriptionDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string>('all');

  const [prescriptionFileName, setPrescriptionFileName] = useState<string>('Prescription_Doc_2026.png');
  const [prescriptionUrl, setPrescriptionUrl] = useState<string>(
    'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600'
  );

  if (!isOpen) return null;

  const nearbyPharmacies = pharmacies.filter((p) => p.status === 'approved' && p.district === selectedDistrict);

  // BRD Rule-3: Prescription validity check (30 days)
  const calculateDaysOld = (pDateStr: string) => {
    if (!pDateStr) return 0;
    const pDate = new Date(pDateStr);
    const today = new Date();
    const diffTime = today.getTime() - pDate.getTime();
    return Math.floor(diffTime / (1000 * 3600 * 24));
  };

  const daysOld = calculateDaysOld(prescriptionDate);
  const isPrescriptionExpired = daysOld > 30;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPrescriptionFileName(file.name);
      const fakeUrl = URL.createObjectURL(file);
      setPrescriptionUrl(fakeUrl);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prescriptionUrl || !patientName || !patientPhone || !deliveryAddress) {
      alert('Please fill in all mandatory fields and attach prescription.');
      return;
    }

    if (isPrescriptionExpired) {
      const confirmProceed = window.confirm(
        'Warning: This prescription is older than 30 days. Pharmacy may request a updated prescription as per regulation. Do you still wish to submit?'
      );
      if (!confirmProceed) return;
    }

    const selectedPharmacyObj = nearbyPharmacies.find((p) => p.id === selectedPharmacyId);

    onSubmitPrescription({
      patientName,
      patientPhone,
      deliveryAddress,
      thana,
      district: selectedDistrict,
      prescriptionUrl,
      prescriptionFileName,
      prescriptionDate,
      doctorName,
      specialInstructions,
      selectedPharmacyId,
      selectedPharmacyName: selectedPharmacyObj ? selectedPharmacyObj.name : 'Broadcast to Nearby Pharmacies',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-blue-700 to-indigo-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white font-bold border border-white/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Upload Prescription Order</h3>
                <span className="text-[10px] font-bold bg-white/20 text-blue-100 border border-white/20 px-2 py-0.5 rounded uppercase">
                  BRD V1.0 Feature 2
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5">
                Upload Doctor's Prescription Image / PDF to receive price quotations from pharmacies
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-blue-200 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs text-slate-800 flex-1">
          
          {/* Step 1: Prescription Upload Zone */}
          <div className="space-y-2">
            <label className="font-bold text-slate-900 flex items-center justify-between">
              <span>1. Prescription Image or Document *</span>
              <span className="text-blue-600 font-semibold text-[11px]">{prescriptionFileName}</span>
            </label>

            <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 rounded-xl p-4 transition text-center relative cursor-pointer">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex items-center justify-center gap-3">
                {prescriptionUrl ? (
                  <img src={prescriptionUrl} alt="Prescription" className="w-16 h-16 rounded-lg object-cover border border-slate-200 shadow-2xs" />
                ) : (
                  <Upload className="w-8 h-8 text-blue-600" />
                )}
                <div className="text-left">
                  <p className="font-bold text-slate-900">Click or Drag Prescription Image / PDF</p>
                  <p className="text-[11px] text-slate-500">JPG, PNG, PDF up to 10MB</p>
                </div>
              </div>
            </div>

            {/* Quick Demo Prescriptions */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-500 font-medium">Quick Demo Samples:</span>
              <button
                type="button"
                onClick={() => {
                  setPrescriptionFileName('Dr_Rahman_OPD_Prescription.png');
                  setPrescriptionUrl('https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600');
                }}
                className="text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-1 rounded-lg transition"
              >
                Sample Rx 1 (General OPD)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrescriptionFileName('Dhaka_Medical_Rx_Specialist.jpg');
                  setPrescriptionUrl('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600');
                }}
                className="text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-1 rounded-lg transition"
              >
                Sample Rx 2 (Specialist Rx)
              </button>
            </div>
          </div>

          {/* Step 2: Prescription Date & Validity Rule-3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block font-bold text-slate-900 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>Prescription Date *</span>
              </label>
              <input
                type="date"
                value={prescriptionDate}
                onChange={(e) => setPrescriptionDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>Doctor Name (Optional)</span>
              </label>
              <input
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. K. M. Rahman"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Rule-3 30-Day Alert */}
          {isPrescriptionExpired ? (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-tight">
                <strong className="block font-bold text-amber-950">
                  BRD Rule-3 Warning: Prescription is {daysOld} days old
                </strong>
                Prescriptions older than 30 days require validation. Pharmacy may confirm with you or request a new prescription.
              </div>
            </div>
          ) : (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-[11px] font-semibold">
                BRD Rule-3 Compliant: Prescription is valid ({30 - daysOld} days remaining)
              </span>
            </div>
          )}

          {/* Step 3: Delivery Info */}
          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>2. Delivery Address & Contact Details</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Patient Name *</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Number *</label>
                <input
                  type="text"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Delivery Address *</label>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Special Instructions / Required Quantities (Optional)</label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                rows={2}
                placeholder="e.g. Please send 2 boxes of Napa Extend and 1 strip of Seclo 20. Call before delivery."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Step 4: Choose Pharmacy */}
          <div className="space-y-2 pt-2">
            <label className="font-bold text-slate-900 flex items-center justify-between">
              <span>3. Target Pharmacy Selection</span>
              <span className="text-slate-500 font-normal text-[11px]">{nearbyPharmacies.length} Pharmacies Available in {selectedDistrict}</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedPharmacyId('all')}
                className={`p-3 rounded-xl border text-left font-bold transition flex items-center gap-3 ${
                  selectedPharmacyId === 'all'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-600 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">Broadcast to All Nearby</p>
                  <p className="text-[11px] text-slate-500 font-normal">Get competitive quotes from all pharmacies</p>
                </div>
              </button>

              {nearbyPharmacies.slice(0, 3).map((ph) => (
                <button
                  type="button"
                  key={ph.id}
                  onClick={() => setSelectedPharmacyId(ph.id)}
                  className={`p-3 rounded-xl border text-left font-bold transition flex items-center gap-3 ${
                    selectedPharmacyId === ph.id
                      ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-600 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <img src={ph.logo} alt={ph.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0" />
                  <div className="truncate">
                    <p className="font-bold text-slate-900 truncate">{ph.name}</p>
                    <p className="text-[11px] text-slate-500 font-normal truncate">📍 {ph.thana}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Submit Prescription Order</span>
          </button>
        </div>

      </div>
    </div>
  );
};
