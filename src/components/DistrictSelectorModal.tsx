import React, { useState } from 'react';
import { District } from '../types';
import { MapPin, X, Check, Building2, Globe, Sparkles } from 'lucide-react';

interface DistrictSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDistrict: District;
  selectedThana: string;
  selectedDivision?: string;
  onSelect: (district: District, thana: string, division?: string) => void;
}

const DIVISIONS = ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh'];

// Districts per division
const DISTRICTS_BY_DIVISION: Record<string, string[]> = {
  Dhaka: ['Dhaka', 'Gazipur', 'Narayanganj', 'Faridpur', 'Gopalganj', 'Manikganj'],
  Chittagong: ['Chittagong', 'Coxs Bazar', 'Comilla', 'Noakhali'],
  Sylhet: ['Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj'],
  Rajshahi: ['Rajshahi', 'Bogra', 'Pabna', 'Naogaon'],
  Khulna: ['Khulna', 'Jessore', 'Kushtia', 'Satkhira'],
  Barishal: ['Barishal', 'Bhola', 'Patuakhali'],
  Rangpur: ['Rangpur', 'Dinajpur', 'Kurigram'],
  Mymensingh: ['Mymensingh', 'Jamalpur', 'Netrokona'],
};

const DHAKA_THANAS = ['Dhanmondi', 'Gulshan', 'Mirpur', 'Uttara', 'Mohammadpur', 'Savar', 'Keraniganj', 'Old Dhaka', 'Badda', 'Tejgaon'];
const GAZIPUR_THANAS = ['Tongi', 'Gazipur Sadar', 'Board Bazar', 'Konabari', 'Kaliakair', 'Kapasia'];
const CHITTAGONG_THANAS = ['Agrabad', 'GEC Circle', 'Panchlaish', 'Halishahar', 'Nasirabad'];
const SYLHET_THANAS = ['Zindabazar', 'Kewapara', 'Amberkhana', 'Shahi Eidgah'];
const GENERAL_THANAS = ['Sadar Upazila', 'Central Market Area', 'Station Road', 'Hospital Road'];

export const DistrictSelectorModal: React.FC<DistrictSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedDistrict,
  selectedThana,
  selectedDivision = 'Dhaka',
  onSelect,
}) => {
  const [tempDivision, setTempDivision] = useState<string>(selectedDivision);
  const [tempDistrict, setTempDistrict] = useState<string>(selectedDistrict);
  const [tempThana, setTempThana] = useState<string>(selectedThana);

  if (!isOpen) return null;

  const getThanasForDistrict = (dist: string) => {
    switch (dist) {
      case 'Dhaka':
        return DHAKA_THANAS;
      case 'Gazipur':
        return GAZIPUR_THANAS;
      case 'Chittagong':
        return CHITTAGONG_THANAS;
      case 'Sylhet':
        return SYLHET_THANAS;
      default:
        return GENERAL_THANAS;
    }
  };

  const handleDivisionChange = (div: string) => {
    setTempDivision(div);
    const availableDistricts = DISTRICTS_BY_DIVISION[div] || ['Dhaka'];
    const firstDist = availableDistricts[0];
    setTempDistrict(firstDist);
    const thanas = getThanasForDistrict(firstDist);
    setTempThana(thanas[0] || 'Sadar Upazila');
  };

  const handleDistrictChange = (dist: string) => {
    setTempDistrict(dist);
    const thanas = getThanasForDistrict(dist);
    setTempThana(thanas[0] || 'Sadar Upazila');
  };

  const handleSave = () => {
    onSelect(tempDistrict as District, tempThana, tempDivision);
    onClose();
  };

  const availableDistricts = DISTRICTS_BY_DIVISION[tempDivision] || ['Dhaka', 'Gazipur'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shrink-0">
              <MapPin className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white">Service Area Selector (BRD V2.0)</h3>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                  Multi-Level Area
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Division → District → Thana / Area
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[72vh] overflow-y-auto bg-slate-50/50">
          
          {/* STEP 1: Division Selection */}
          <div>
            <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-blue-600" />
              <span>1. Select Division (বিভাগ)</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DIVISIONS.map((div) => {
                const isSelected = tempDivision === div;
                return (
                  <button
                    key={div}
                    onClick={() => handleDivisionChange(div)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{div}</span>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: District Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>2. Select District in {tempDivision} (জেলা)</span>
              </label>
              <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                V1 Supported: Dhaka & Gazipur
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {availableDistricts.map((dist) => {
                const isSelected = tempDistrict === dist;
                const isV1Primary = dist === 'Dhaka' || dist === 'Gazipur';
                return (
                  <button
                    key={dist}
                    onClick={() => handleDistrictChange(dist)}
                    className={`p-3 rounded-xl border text-xs font-bold transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                        : isV1Primary
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{dist}</span>
                      {isV1Primary && (
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase ${
                          isSelected ? 'bg-emerald-800 text-white' : 'bg-emerald-200 text-emerald-900'
                        }`}>
                          Active Hub
                        </span>
                      )}
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: Thana / Area Selection */}
          <div>
            <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-amber-600" />
              <span>3. Select Thana / Area in {tempDistrict} (থানা / এলাকা)</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {getThanasForDistrict(tempDistrict).map((thana) => {
                const isSelected = tempThana === thana;
                return (
                  <button
                    key={thana}
                    onClick={() => setTempThana(thana)}
                    className={`p-2.5 rounded-xl border text-xs font-semibold transition flex items-center gap-2 ${
                      isSelected
                        ? 'bg-amber-500 text-white border-amber-500 shadow-md font-bold'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Building2 className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    <span>{thana}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Business Rule Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-900 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-1.5 font-black text-blue-950">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Location Change Impact (BRD V2.0 Rule):</span>
            </div>
            <p className="leading-relaxed text-slate-700">
              Changing location automatically filters <strong>Nearby Nurses</strong>, <strong>Pharmacies</strong>, <strong>Medicine Stocks</strong>, <strong>SOS Hospitals</strong>, and <strong>AI Recommendation Context</strong> for <strong className="text-blue-900">{tempDistrict} - {tempThana}</strong>.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            Selected: <strong className="text-slate-900">{tempDivision} → {tempDistrict} → {tempThana}</strong>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 transition cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Change Service Area</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
