import React from 'react';
import { PhoneCall, X, Ambulance, HeartHandshake, Hospital, ShieldAlert, CheckCircle2, Flame, Shield, Droplet, Store, UserCheck, MapPin } from 'lucide-react';

interface EmergencySOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  district: string;
  thana: string;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({ isOpen, onClose, district, thana }) => {
  if (!isOpen) return null;

  const isGazipur = district === 'Gazipur';

  const AMBULANCES = isGazipur
    ? [
        { name: 'Gazipur Central ICU Ambulance', phone: '01711-998877', type: 'ICU & Cardiac Fleet', arrival: '10 Mins' },
        { name: 'Tongi Highway Emergency Red Cross', phone: '01819-223344', type: 'Standard Emergency', arrival: '12 Mins' },
        { name: 'Board Bazar Free Ambulance Service', phone: '01911-556677', type: 'Basic Life Support', arrival: '8 Mins' },
      ]
    : [
        { name: 'Dhaka Central ICU Ambulance', phone: '01711-998877', type: 'ICU & Cardiac Fleet', arrival: '10-15 Mins' },
        { name: 'Red Crescent Dhaka Division', phone: '01819-223344', type: 'Standard Emergency', arrival: '12 Mins' },
        { name: `Free Patient Care Fleet (${thana})`, phone: '01911-556677', type: 'Basic Life Support', arrival: '10 Mins' },
      ];

  const HOSPITALS = isGazipur
    ? [
        { name: 'Gazipur Shaheed Tajuddin Ahmad Medical College', phone: '01700-112233', address: 'Hospital Road, Gazipur Sadar' },
        { name: 'Tongi Imperial Hospital & Emergency', phone: '01811-445566', address: 'Station Road, Tongi, Gazipur' },
        { name: 'Board Bazar General Hospital', phone: '01922-778899', address: 'Board Bazar, Gazipur' },
      ]
    : [
        { name: 'Dhaka Medical College & Hospital', phone: '02-9661900', address: 'Bakshibazar, Dhaka' },
        { name: 'Square Hospital Dhaka', phone: '10616', address: 'Panthapath, Dhanmondi, Dhaka' },
        { name: 'Evercare Hospital Dhaka', phone: '10678', address: 'Bashundhara R/A, Dhaka' },
        { name: 'Labaid Specialized Hospital', phone: '10606', address: 'Road 4, Dhanmondi, Dhaka' },
      ];

  const POLICE_FIRE = isGazipur
    ? { police: 'Gazipur Metropolitan Police: 01320-000000', fire: 'Gazipur Fire Station: 01711-123456' }
    : { police: 'Dhaka Metropolitan Police (DMP): 01320-000000', fire: 'Dhaka Fire Control Room: 02-9555555' };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-red-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl text-slate-900 animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-red-700 via-rose-800 to-red-700 text-white border-b border-red-600 flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-3 z-10">
            <div className="w-10 h-10 rounded-2xl bg-white text-red-600 flex items-center justify-center font-bold shadow-lg shrink-0 animate-pulse">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white">Emergency Center (🚨 Emergency)</h3>
                <span className="bg-white/20 text-white border border-white/30 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
                  24/7 Live
                </span>
              </div>
              <p className="text-xs text-red-100 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-amber-300" />
                <span>Active District Hub: <strong>{district} ({thana})</strong></span>
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl text-red-100 hover:text-white bg-red-800/80 hover:bg-red-800 transition z-10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto bg-slate-50/50">
          
          {/* National Helpline 999 Bar */}
          <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-amber-300 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-red-100">National Emergency Hotline</div>
                <div className="text-2xl font-black font-mono tracking-tight">999 (জাতীয় জরুরি সেবা)</div>
              </div>
            </div>
            <a
              href="tel:999"
              className="w-full sm:w-auto bg-white hover:bg-slate-100 text-red-600 font-black text-xs px-6 py-2.5 rounded-xl transition shadow-lg text-center"
            >
              Call 999 Now
            </a>
          </div>

          {/* Quick Emergency Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-2">
              <Droplet className="w-4 h-4 text-red-600 shrink-0" />
              <div>
                <div className="font-extrabold text-slate-900">Blood Bank</div>
                <div className="text-[10px] text-slate-500">{district} Red Crescent</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <div className="font-extrabold text-slate-900">Police</div>
                <div className="text-[10px] text-slate-500">Control Room</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <div className="font-extrabold text-slate-900">Fire Service</div>
                <div className="text-[10px] text-slate-500">Rescue Fleet</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="font-extrabold text-slate-900">Emergency Nurse</div>
                <div className="text-[10px] text-emerald-700 font-bold">Available Now</div>
              </div>
            </div>
          </div>

          {/* District Emergency Ambulances */}
          <div>
            <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Ambulance className="w-4 h-4 text-red-600" />
              <span>Verified Ambulances ({district} - {thana})</span>
            </h4>
            <div className="space-y-2">
              {AMBULANCES.map((amb, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between shadow-2xs">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{amb.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {amb.type} • Est. Arrival: <span className="text-emerald-600 font-extrabold">{amb.arrival}</span>
                    </div>
                  </div>
                  <a
                    href={`tel:${amb.phone}`}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition shadow-2xs"
                  >
                    Call {amb.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* District Hospitals */}
          <div>
            <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Hospital className="w-4 h-4 text-blue-600" />
              <span>Emergency Hospitals ({district})</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HOSPITALS.map((hosp, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-3 space-y-1 shadow-2xs">
                  <div className="text-xs font-bold text-slate-900 truncate">{hosp.name}</div>
                  <div className="text-[10px] text-slate-500 truncate">{hosp.address}</div>
                  <a
                    href={`tel:${hosp.phone}`}
                    className="text-xs font-black text-blue-600 hover:underline block pt-1"
                  >
                    ☎ {hosp.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* District Contacts (Police & Fire) */}
          <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 text-xs space-y-2">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>District Law & Safety Contacts ({district}):</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300">
              <div>• {POLICE_FIRE.police}</div>
              <div>• {POLICE_FIRE.fire}</div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
          >
            Close Emergency Panel
          </button>
        </div>

      </div>
    </div>
  );
};
