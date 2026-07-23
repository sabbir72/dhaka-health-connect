import React, { useState } from 'react';
import { Nurse, NurseServiceType, District, NurseBooking, NurseContract } from '../types';
import {
  Calendar,
  X,
  Clock,
  MapPin,
  CheckCircle2,
  DollarSign,
  Repeat,
  FileCheck,
  ShieldCheck,
  CreditCard,
  UserCheck
} from 'lucide-react';

interface ScheduledContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  nurses: Nurse[];
  selectedDistrict: District;
  selectedNurse?: Nurse | null;
  onCreateBooking: (booking: Omit<NurseBooking, 'id' | 'createdAt' | 'status'>) => void;
  onCreateContract: (contract: Omit<NurseContract, 'id' | 'createdAt' | 'status' | 'completedVisits' | 'missedVisits'>) => void;
}

export const ScheduledContractModal: React.FC<ScheduledContractModalProps> = ({
  isOpen,
  onClose,
  nurses,
  selectedDistrict,
  selectedNurse: initialNurse,
  onCreateBooking,
  onCreateContract,
}) => {
  const [bookingMode, setBookingMode] = useState<'scheduled' | 'contract'>('scheduled');

  const availableNurses = nurses.filter(
    (n) => n.district === selectedDistrict && n.status === 'approved'
  );

  const [nurseId, setNurseId] = useState<string>(
    initialNurse ? initialNurse.id : availableNurses[0]?.id || ''
  );
  const activeNurse = nurses.find((n) => n.id === nurseId) || availableNurses[0];

  const [selectedServices, setSelectedServices] = useState<NurseServiceType[]>(['Saline Push']);

  const toggleService = (srv: NurseServiceType) => {
    if (selectedServices.includes(srv)) {
      if (selectedServices.length > 1) {
        setSelectedServices(selectedServices.filter((s) => s !== srv));
      }
    } else {
      setSelectedServices([...selectedServices, srv]);
    }
  };

  const [patientAddress, setPatientAddress] = useState('House 42, Road 7A, Dhanmondi R/A, Dhaka');
  const [thana, setThana] = useState('Dhanmondi');
  const [customerName, setCustomerName] = useState('Tanvir Ahmed');
  const [customerPhone, setCustomerPhone] = useState('01711223344');

  // Scheduled Booking fields
  const [date, setDate] = useState('2026-07-24');
  const [timeSlot, setTimeSlot] = useState('08:00 AM - 12:00 PM');
  const [durationHours, setDurationHours] = useState<number>(2);

  // Contract fields
  const [contractStartDate, setContractStartDate] = useState('2026-08-01');
  const [contractEndDate, setContractEndDate] = useState('2026-08-31');
  const [visitFrequency, setVisitFrequency] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Custom'>('Daily');
  const [dailyVisitTime, setDailyVisitTime] = useState('08:00 AM');
  const [contractDurationHours, setContractDurationHours] = useState<number>(1);
  const [totalVisits, setTotalVisits] = useState<number>(31);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Card'>('bKash');

  if (!isOpen) return null;

  const hourlyRate = activeNurse ? activeNurse.hourlyRate : 500;
  const singleBookingCost = hourlyRate * durationHours;
  const contractTotalCost = hourlyRate * contractDurationHours * totalVisits;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNurse) return;

    const serviceTypeCombined = selectedServices.join(', ') as NurseServiceType;

    if (bookingMode === 'scheduled') {
      onCreateBooking({
        customerName,
        customerPhone,
        patientAddress,
        thana,
        district: selectedDistrict,
        nurseId: activeNurse.id,
        nurseName: activeNurse.name,
        nursePhoto: activeNurse.photo,
        nursePhone: '01700-112233',
        serviceType: serviceTypeCombined,
        date,
        timeSlot,
        durationHours,
        totalAmount: singleBookingCost,
        paymentMethod,
        paymentStatus: 'Paid',
        notes: `Scheduled home care visit for ${serviceTypeCombined}.`,
      });
    } else {
      onCreateContract({
        customerName,
        customerPhone,
        patientAddress,
        thana,
        district: selectedDistrict,
        nurseId: activeNurse.id,
        nurseName: activeNurse.name,
        nursePhoto: activeNurse.photo,
        serviceType: serviceTypeCombined,
        startDate: contractStartDate,
        endDate: contractEndDate,
        visitFrequency,
        dailyVisitTime,
        durationHours: contractDurationHours,
        totalVisits,
        totalCost: contractTotalCost,
        paymentMethod,
        paymentStatus: 'Paid',
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">Scheduled & Long-Term Contract Care</h2>
                <span className="text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  BRD Service Type 02
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Advance bookings & multi-day long term home care packages in {selectedDistrict}.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Toggle */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setBookingMode('scheduled')}
            className={`flex-1 p-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition ${
              bookingMode === 'scheduled'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>1. One-Time Advance Booking</span>
          </button>

          <button
            type="button"
            onClick={() => setBookingMode('contract')}
            className={`flex-1 p-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition ${
              bookingMode === 'contract'
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>2. Long-Term Care Contract (e.g., 30 Days)</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-800 flex-1">
          
          {/* Select Nurse */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-900">Select Licensed BNMC Nurse *</label>
            <select
              value={nurseId}
              onChange={(e) => setNurseId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
            >
              {availableNurses.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name} ({n.specialization}) — ৳{n.hourlyRate}/hr • Rating ⭐ {n.rating}
                </option>
              ))}
            </select>
          </div>

          {activeNurse && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center gap-3">
              <img
                src={activeNurse.photo}
                alt={activeNurse.name}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200"
              />
              <div className="text-xs">
                <div className="font-bold text-slate-900">{activeNurse.name}</div>
                <div className="text-slate-500">License: {activeNurse.licenseNo} • {activeNurse.experienceYears} Yrs Exp</div>
                <div className="text-blue-600 font-bold">Rate: ৳{activeNurse.hourlyRate} / hour</div>
              </div>
            </div>
          )}

          {/* Service Category (Multi-Select) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block font-bold text-slate-900">
                Service Categories * <span className="text-blue-600 text-xs font-semibold">(Multiple Selection)</span>
              </label>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {selectedServices.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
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
              ].map((srv) => {
                const isSelected = selectedServices.includes(srv as NurseServiceType);
                return (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => toggleService(srv as NurseServiceType)}
                    className={`p-2.5 rounded-xl border text-xs font-medium transition text-left flex items-center justify-between gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-700 font-bold shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{srv}</span>
                    <div className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 text-[10px] ${
                      isSelected ? 'bg-white text-blue-700 font-bold' : 'border border-slate-300 bg-white'
                    }`}>
                      {isSelected ? '✓' : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MODE 1: SCHEDULED ONE-TIME BOOKING */}
          {bookingMode === 'scheduled' ? (
            <div className="space-y-3 bg-blue-50/50 p-4 rounded-2xl border border-blue-200">
              <h4 className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Single Visit Schedule Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Booking Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Time Slot *</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                  >
                    <option value="08:00 AM - 10:00 AM">08:00 AM - 10:00 AM</option>
                    <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                    <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                    <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
                    <option value="07:00 PM - 09:00 PM">07:00 PM - 09:00 PM</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Duration *</label>
                  <select
                    value={durationHours}
                    onChange={(e) => setDurationHours(parseInt(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                  >
                    <option value={1}>1 Hour</option>
                    <option value={2}>2 Hours</option>
                    <option value={4}>4 Hours</option>
                    <option value={8}>8 Hours</option>
                    <option value={12}>12 Hours</option>
                    <option value={24}>24 Hours (Full Day)</option>
                  </select>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-blue-200 flex items-center justify-between font-bold text-slate-900">
                <span>Total Fee (৳{hourlyRate} × {durationHours} hrs):</span>
                <span className="text-lg text-blue-600">৳{singleBookingCost}</span>
              </div>
            </div>
          ) : (
            /* MODE 2: LONG-TERM CONTRACT SERVICE */
            <div className="space-y-3 bg-purple-50/50 p-4 rounded-2xl border border-purple-200">
              <h4 className="font-bold text-purple-900 text-xs flex items-center gap-1.5">
                <Repeat className="w-4 h-4 text-purple-600" />
                <span>Long-Term Contract Service Setup</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contract Start Date *</label>
                  <input
                    type="date"
                    required
                    value={contractStartDate}
                    onChange={(e) => setContractStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contract End Date *</label>
                  <input
                    type="date"
                    required
                    value={contractEndDate}
                    onChange={(e) => setContractEndDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Visit Frequency *</label>
                  <select
                    value={visitFrequency}
                    onChange={(e) => setVisitFrequency(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-purple-600"
                  >
                    <option value="Daily">Daily Visit</option>
                    <option value="Weekly">Weekly Visit</option>
                    <option value="Monthly">Monthly Package</option>
                    <option value="Custom">Custom Days</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Daily Visit Time *</label>
                  <input
                    type="text"
                    value={dailyVisitTime}
                    onChange={(e) => setDailyVisitTime(e.target.value)}
                    placeholder="e.g. 08:00 AM"
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Visits</label>
                  <input
                    type="number"
                    value={totalVisits}
                    onChange={(e) => setTotalVisits(parseInt(e.target.value) || 1)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-purple-200 flex items-center justify-between font-bold text-slate-900">
                <span>Contract Total (৳{hourlyRate} × {contractDurationHours}hr × {totalVisits} visits):</span>
                <span className="text-lg text-purple-700">৳{contractTotalCost}</span>
              </div>
            </div>
          )}

          {/* Patient Address */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-900">Patient Full Address *</label>
            <input
              type="text"
              required
              value={patientAddress}
              onChange={(e) => setPatientAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Payment Method */}
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <label className="block font-bold text-slate-900">Payment Gateway *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['bKash', 'Nagad', 'Rocket', 'Card'] as const).map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs transition ${
                    paymentMethod === method
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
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
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {bookingMode === 'scheduled' ? `Confirm Booking (৳${singleBookingCost})` : `Sign Contract (৳${contractTotalCost})`}
              </span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
