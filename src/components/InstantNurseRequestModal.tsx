import React, { useState } from 'react';
import { NurseServiceType, District, InstantNurseRequest } from '../types';
import {
  Zap,
  X,
  MapPin,
  Upload,
  Mic,
  FileText,
  AlertCircle,
  Phone,
  User,
  Activity,
  CheckCircle2,
  Check,
  Navigation
} from 'lucide-react';

interface InstantNurseRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDistrict: District;
  selectedThana?: string;
  onSubmitRequest?: (requestData: Omit<InstantNurseRequest, 'id' | 'createdAt' | 'offers' | 'status'>) => void;
  onCreateRequest?: (requestData: Omit<InstantNurseRequest, 'id' | 'createdAt' | 'offers' | 'status'>) => void;
}

export const InstantNurseRequestModal: React.FC<InstantNurseRequestModalProps> = ({
  isOpen,
  onClose,
  selectedDistrict,
  selectedThana,
  onSubmitRequest,
  onCreateRequest,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<NurseServiceType[]>(['Injection']);
  const [problemDescription, setProblemDescription] = useState('');
  const [patientName, setPatientName] = useState('Tanvir Ahmed');
  const [patientPhone, setPatientPhone] = useState('01711223344');
  const [patientAge, setPatientAge] = useState<number>(68);
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [fullAddress, setFullAddress] = useState('House 42, Road 7A, Dhanmondi R/A, Dhaka');
  const [thana, setThana] = useState(selectedThana || 'Dhanmondi');
  
  // GPS simulation state
  const [lat, setLat] = useState<number>(23.7461);
  const [lng, setLng] = useState<number>(90.3742);
  const [isFetchingGPS, setIsFetchingGPS] = useState(false);
  const [gpsSuccess, setGpsSuccess] = useState(true);

  // Optional attachments
  const [prescriptionFileName, setPrescriptionFileName] = useState<string | undefined>(undefined);
  const [medicalReportFileName, setMedicalReportFileName] = useState<string | undefined>(undefined);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordedVoiceNote, setRecordedVoiceNote] = useState<string | undefined>(undefined);

  if (!isOpen) return null;

  const handleFetchGPS = () => {
    setIsFetchingGPS(true);
    setTimeout(() => {
      // Simulate real GPS location fetch
      setLat(23.7461 + (Math.random() - 0.5) * 0.01);
      setLng(90.3742 + (Math.random() - 0.5) * 0.01);
      setIsFetchingGPS(false);
      setGpsSuccess(true);
    }, 800);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'rx' | 'report') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (type === 'rx') {
        setPrescriptionFileName(file.name);
      } else {
        setMedicalReportFileName(file.name);
      }
    }
  };

  const toggleVoiceRecording = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      setRecordedVoiceNote('Audio_Note_32s.wav');
    } else {
      setIsRecordingVoice(true);
    }
  };

  const toggleCategory = (cat: NurseServiceType) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length > 1) {
        setSelectedCategories(selectedCategories.filter((c) => c !== cat));
      }
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories(['Injection']);
    } else {
      setSelectedCategories([...categories]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemDescription || !fullAddress || !patientPhone || selectedCategories.length === 0) return;

    const submitFn = onCreateRequest || onSubmitRequest;
    if (submitFn) {
      submitFn({
        patientName,
        patientPhone,
        patientAge,
        patientGender,
        serviceCategory: selectedCategories.join(', ') as NurseServiceType,
        problemDescription,
        lat,
        lng,
        fullAddress,
        district: selectedDistrict,
        thana,
        prescriptionFileName,
        medicalReportUrl: medicalReportFileName,
        voiceNoteUrl: recordedVoiceNote,
      });
    }

    onClose();
  };

  const categories: NurseServiceType[] = [
    'Saline Push',
    'Injection',
    'Dressing',
    'Blood Pressure',
    'Blood Sugar Test',
    'Catheter Care',
    'Elderly Care',
    'Baby Care',
    'ICU Support (Home)',
    'Post Operation Care',
    'Home Visit'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white p-5 sm:p-6 flex items-center justify-between border-b border-orange-700">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-200">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">Instant On-Demand Nurse Request</h2>
                <span className="text-[10px] font-bold bg-white/20 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                  BRD Service Type 01
                </span>
              </div>
              <p className="text-xs text-amber-100 mt-0.5">
                Broadcasts instantly to all nearby online BNMC verified nurses in {selectedDistrict}.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-800 flex-1">
          
          {/* Mandatory: Service Category (Multi-Select) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold text-slate-900 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-amber-600 shrink-0" />
                <span>1. Required Service Category * <span className="text-[11px] font-medium text-slate-500">(Multiple Selection)</span></span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllCategories}
                  className="text-[11px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-lg transition"
                >
                  {selectedCategories.length === categories.length ? 'Reset Selection' : 'Select All'}
                </button>
                <span className="text-[11px] font-bold text-amber-700 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-lg">
                  {selectedCategories.length} Selected
                </span>
              </div>
            </div>

            {/* Selected Categories Badge Bar */}
            <div className="flex flex-wrap items-center gap-1.5 p-2 bg-amber-50/80 border border-amber-200 rounded-xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 mr-1">Active:</span>
              {selectedCategories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-lg border border-amber-600 shadow-2xs"
                >
                  {cat}
                  {selectedCategories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className="hover:bg-amber-600/40 rounded-full p-0.5 ml-0.5 cursor-pointer"
                      title="Deselect category"
                    >
                      <X className="w-3 h-3 text-slate-950 stroke-[3]" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            {/* Grid options with checkboxes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {categories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`p-2.5 rounded-xl border text-left font-semibold transition flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-600 font-bold shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Activity className={`w-4 h-4 shrink-0 ${isSelected ? 'text-slate-950' : 'text-amber-700'}`} />
                      <span className="truncate">{cat}</span>
                    </div>

                    <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border transition ${
                      isSelected
                        ? 'bg-slate-950 text-amber-400 border-slate-950'
                        : 'border-slate-300 bg-white'
                    }`}>
                      {isSelected ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mandatory: Problem Description */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-900">
              2. Patient Symptoms & Problem Description *
            </label>
            <textarea
              required
              rows={3}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="e.g. Urgent dehydration & fever. Patient needs 500ml Normal Saline IV setup at home. Please bring IV cannulas."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-amber-600 focus:bg-white"
            />
          </div>

          {/* Mandatory: Patient Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Patient Name *</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Contact Number *</label>
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-900 mb-1">Age</label>
                <input
                  type="number"
                  value={patientAge}
                  onChange={(e) => setPatientAge(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Gender</label>
                <select
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-600"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mandatory: Address & GPS Location */}
          <div className="space-y-2 bg-amber-50/50 p-4 rounded-2xl border border-amber-200">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>3. Patient Address & GPS Location *</span>
              </span>

              <button
                type="button"
                onClick={handleFetchGPS}
                disabled={isFetchingGPS}
                className="bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1 transition"
              >
                <Navigation className={`w-3.5 h-3.5 ${isFetchingGPS ? 'animate-spin' : ''}`} />
                <span>{isFetchingGPS ? 'Detecting GPS...' : 'Refetch GPS Coords'}</span>
              </button>
            </div>

            <input
              type="text"
              required
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="House, Road, Area, LandMark"
              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-600"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1">
              <span>District: <strong className="text-slate-900">{selectedDistrict}</strong> ({thana})</span>
              <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                GPS: Lat {lat.toFixed(4)}, Lng {lng.toFixed(4)} ✓
              </span>
            </div>
          </div>

          {/* Optional Attachments (Rx, Medical Report, Voice Note) */}
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <label className="block font-bold text-slate-900">
              4. Optional Attachments (Prescription, Medical Report & Voice Note)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Rx File */}
              <label className="border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer text-center">
                <FileText className="w-5 h-5 text-blue-600 mb-1" />
                <span className="font-bold text-slate-800 text-[11px]">
                  {prescriptionFileName ? prescriptionFileName : 'Upload Prescription'}
                </span>
                <span className="text-[10px] text-slate-400">PDF, JPG, PNG</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, 'rx')}
                  className="hidden"
                />
              </label>

              {/* Report File */}
              <label className="border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer text-center">
                <Upload className="w-5 h-5 text-purple-600 mb-1" />
                <span className="font-bold text-slate-800 text-[11px]">
                  {medicalReportFileName ? medicalReportFileName : 'Medical Report'}
                </span>
                <span className="text-[10px] text-slate-400">Lab report / Diagnostic</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, 'report')}
                  className="hidden"
                />
              </label>

              {/* Voice Memo */}
              <button
                type="button"
                onClick={toggleVoiceRecording}
                className={`border border-dashed rounded-xl p-3 flex flex-col items-center justify-center text-center transition ${
                  isRecordingVoice
                    ? 'border-red-500 bg-red-50 text-red-700 animate-pulse'
                    : recordedVoiceNote
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Mic className={`w-5 h-5 mb-1 ${isRecordingVoice ? 'text-red-600' : 'text-amber-600'}`} />
                <span className="font-bold text-[11px]">
                  {isRecordingVoice
                    ? 'Recording... (Tap to Stop)'
                    : recordedVoiceNote
                    ? `Recorded: ${recordedVoiceNote}`
                    : 'Record Voice Note'}
                </span>
                <span className="text-[10px] text-slate-400">Explain condition verbally</span>
              </button>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold px-5 py-2.5 rounded-xl"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-700 hover:to-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              <span>Broadcast Instant Request Now</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
