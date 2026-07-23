import React, { useState } from 'react';
import { Nurse, NurseBooking, District, InstantNurseRequest, InstantNurseOffer, NurseContract, VendorWallet, SettlementPayout, NurseAvailabilityConfig } from '../types';
import {
  UserCheck,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  TrendingUp,
  ShieldCheck,
  PhoneCall,
  DollarSign,
  Zap,
  Power,
  FileText,
  Mic,
  Send,
  Repeat,
  Activity,
  User,
  Wallet,
  ArrowUpRight,
  Sliders,
  Lock,
  Plus,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { WithdrawalModal } from './WithdrawalModal';
import { generateNurseTimeSlots, DAYS_OF_WEEK } from '../utils/slotGenerator';

interface NurseViewProps {
  nurse: Nurse;
  bookings: NurseBooking[];
  instantRequests: InstantNurseRequest[];
  contracts: NurseContract[];
  selectedDistrict: District;
  vendorWallet?: VendorWallet;
  settlementPayouts?: SettlementPayout[];
  onUpdateBookingStatus: (bookingId: string, status: NurseBooking['status']) => void;
  onUpdateSchedule: (nurseId: string, newSchedule: Nurse['schedule'], config?: NurseAvailabilityConfig) => void;
  onSendOffer: (requestId: string, offer: Omit<InstantNurseOffer, 'id' | 'createdAt'>) => void;
  onUpdateInstantStatus: (requestId: string, status: InstantNurseRequest['status']) => void;
  onToggleNurseOnline: (nurseId: string) => void;
  onLogContractVisit: (contractId: string) => void;
  onRequestWithdrawal?: (amount: number, paymentMethod: 'bKash' | 'Nagad' | 'Bank Transfer', accountDetails: string) => void;
}

export const NurseView: React.FC<NurseViewProps> = ({
  nurse,
  bookings,
  instantRequests,
  contracts,
  selectedDistrict,
  vendorWallet,
  settlementPayouts = [],
  onUpdateBookingStatus,
  onUpdateSchedule,
  onSendOffer,
  onUpdateInstantStatus,
  onToggleNurseOnline,
  onLogContractVisit,
  onRequestWithdrawal,
}) => {
  const [activeTab, setActiveTab] = useState<'instant' | 'scheduled' | 'contracts' | 'schedule' | 'income'>('instant');

  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);

  // BRD Nurse Availability Config local state
  const [workingDays, setWorkingDays] = useState<string[]>(
    nurse.availabilityConfig?.workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  );
  const [startTime, setStartTime] = useState<string>(nurse.availabilityConfig?.startTime || '08:00 AM');
  const [endTime, setEndTime] = useState<string>(nurse.availabilityConfig?.endTime || '08:00 PM');
  const [breakStart, setBreakStart] = useState<string>(nurse.availabilityConfig?.breakStartTime || '01:00 PM');
  const [breakEnd, setBreakEnd] = useState<string>(nurse.availabilityConfig?.breakEndTime || '02:00 PM');
  const [slotDuration, setSlotDuration] = useState<number>(nurse.availabilityConfig?.slotDurationMinutes || 60);
  const [maxDaily, setMaxDaily] = useState<number>(nurse.availabilityConfig?.maxDailyBookings || 6);

  const [previewDate, setPreviewDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState(false);

  const toggleWorkingDay = (day: string) => {
    if (workingDays.includes(day)) {
      if (workingDays.length > 1) {
        setWorkingDays(workingDays.filter((d) => d !== day));
      }
    } else {
      setWorkingDays([...workingDays, day]);
    }
  };

  const handleSaveScheduleConfig = () => {
    const newConfig: NurseAvailabilityConfig = {
      workingDays,
      startTime,
      endTime,
      breakStartTime: breakStart,
      breakEndTime: breakEnd,
      slotDurationMinutes: slotDuration,
      maxDailyBookings: maxDaily,
    };

    const newSchedule = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => ({
      day: d,
      slots: workingDays.includes(d) ? [`${startTime} - ${endTime}`] : [],
      isClosed: !workingDays.includes(d),
    }));

    onUpdateSchedule(nurse.id, newSchedule, newConfig);
    setSaveSuccessNotice(true);
    setTimeout(() => setSaveSuccessNotice(false), 3000);
  };

  const previewSlots = generateNurseTimeSlots(
    {
      ...nurse,
      availabilityConfig: {
        workingDays,
        startTime,
        endTime,
        breakStartTime: breakStart,
        breakEndTime: breakEnd,
        slotDurationMinutes: slotDuration,
        maxDailyBookings: maxDaily,
      },
      schedule: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => ({
        day: d,
        slots: workingDays.includes(d) ? [`${startTime} - ${endTime}`] : [],
        isClosed: !workingDays.includes(d),
      })),
    },
    previewDate,
    bookings
  );

  // Custom offer state per instant request
  const [offerCharge, setOfferCharge] = useState<number>(nurse.hourlyRate);
  const [offerETA, setOfferETA] = useState<string>('15-20 Mins');
  const [offerMessage, setOfferMessage] = useState<string>('Available with BNMC medical kit.');

  const nurseBookings = bookings.filter((b) => b.nurseId === nurse.id);
  const pendingScheduled = nurseBookings.filter((b) => b.status !== 'Completed' && b.status !== 'Cancelled');

  const nurseContracts = contracts.filter((c) => c.nurseId === nurse.id);
  const activeContracts = nurseContracts.filter((c) => c.status === 'Active');

  // Instant requests in same district
  const districtInstantRequests = instantRequests.filter(
    (r) => r.district === selectedDistrict && r.status !== 'Cancelled' && r.status !== 'Service Completed' && r.status !== 'Payment Completed'
  );

  const myAssignedInstant = instantRequests.filter((r) => r.selectedNurseId === nurse.id);

  const totalNurseEarnings = nurseBookings
    .filter((b) => b.status === 'Completed')
    .reduce((acc, b) => acc + b.totalAmount, 0);

  const isOnline = nurse.isOnline !== false;

  const handleSendOfferSubmit = (requestId: string) => {
    onSendOffer(requestId, {
      requestId,
      nurseId: nurse.id,
      nurseName: nurse.name,
      nursePhoto: nurse.photo,
      nurseRating: nurse.rating,
      nurseExperience: nurse.experienceYears,
      distanceKm: nurse.distanceKm,
      serviceCharge: offerCharge,
      estimatedArrivalTime: offerETA,
      message: offerMessage,
    });
  };

  return (
    <div className="space-y-6">
      {/* Nurse Header Profile with Online Status Toggle */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={nurse.photo}
              alt={nurse.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
            />
            <span
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                isOnline ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{nurse.name}</h2>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                  nurse.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {nurse.status === 'approved' ? '✓ BNMC Licensed' : '⏳ Verification Pending'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Specialization: <strong className="text-slate-800">{nurse.specialization}</strong> • Base Rate: <strong className="text-blue-600">৳{nurse.hourlyRate}/hr</strong>
            </p>
          </div>
        </div>

        {/* Online Duty Switch */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggleNurseOnline(nurse.id)}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition shadow-xs border ${
              isOnline
                ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{isOnline ? 'DUTY ONLINE (Receiving On-Demand Requests)' : 'DUTY OFF-LINE'}</span>
          </button>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-center gap-3 hidden md:flex">
            <div>
              <div className="text-[10px] text-slate-500">Rating</div>
              <div className="font-bold text-amber-600">⭐ {nurse.rating} ({nurse.totalReviews})</div>
            </div>
            <div className="border-l border-slate-200 pl-3">
              <div className="text-[10px] text-slate-500">District</div>
              <div className="font-bold text-slate-900">{selectedDistrict}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs (BRD Module V1.0) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('instant')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'instant'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-200" />
          <span>1. Instant On-Demand Broadcasts ({districtInstantRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('scheduled')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'scheduled'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>2. Advance Bookings ({pendingScheduled.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('contracts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'contracts'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Repeat className="w-4 h-4" />
          <span>3. Long-Term Care Contracts ({activeContracts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'schedule'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Weekly Schedule & Lock</span>
        </button>

        <button
          onClick={() => setActiveTab('income')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'income'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Earnings Analytics</span>
        </button>
      </div>

      {/* TAB 1: INSTANT ON-DEMAND BROADCASTS */}
      {activeTab === 'instant' && (
        <div className="space-y-4">
          {!isOnline && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-center justify-between">
              <span>⚠️ You are currently OFF-DUTY. Toggle online status above to receive new instant patient requests in {selectedDistrict}.</span>
              <button
                onClick={() => onToggleNurseOnline(nurse.id)}
                className="bg-amber-600 text-white font-bold px-3 py-1 rounded-lg text-xs"
              >
                Go Online
              </button>
            </div>
          )}

          {/* Assigned active instant jobs */}
          {myAssignedInstant.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>My Active Assigned Instant Job</span>
              </h3>

              {myAssignedInstant.map((req) => (
                <div key={req.id} className="bg-emerald-50/60 border border-emerald-300 rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/60 pb-3">
                    <div>
                      <div className="font-bold text-emerald-900 text-sm">
                        Request #{req.id} • {req.patientName} ({req.patientAge} Yrs, {req.patientGender})
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">📞 {req.patientPhone} • {req.fullAddress}</div>
                    </div>
                    <span className="text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-full">
                      Status: {req.status}
                    </span>
                  </div>

                  <div className="text-xs bg-white p-3 rounded-xl border border-emerald-200 text-slate-800 space-y-1">
                    <div><strong>Service:</strong> {req.serviceCategory}</div>
                    <div><strong>Symptoms:</strong> {req.problemDescription}</div>
                    {req.selectedOffer && (
                      <div className="text-emerald-700 font-bold">
                        Agreed Fee: ৳{req.selectedOffer.serviceCharge} • Promised ETA: {req.selectedOffer.estimatedArrivalTime}
                      </div>
                    )}
                  </div>

                  {/* Nurse Instant Status Flow */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <span className="text-xs text-slate-500 font-semibold">Update Patient On Live Progress:</span>
                    <div className="flex items-center gap-2">
                      {req.status === 'Booking Confirmed' && (
                        <button
                          onClick={() => onUpdateInstantStatus(req.id, 'Nurse On The Way')}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                        >
                          🚗 I'm On The Way
                        </button>
                      )}
                      {req.status === 'Nurse On The Way' && (
                        <button
                          onClick={() => onUpdateInstantStatus(req.id, 'Service Started')}
                          className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                        >
                          🏥 Start Service at Patient Home
                        </button>
                      )}
                      {req.status === 'Service Started' && (
                        <button
                          onClick={() => onUpdateInstantStatus(req.id, 'Service Completed')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                        >
                          ✓ Complete Instant Service
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Broadcast Requests Feed */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>Available Broadcast Instant Nurse Requests ({districtInstantRequests.length})</span>
            </h3>

            {districtInstantRequests.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
                <Zap className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800">No active instant requests in {selectedDistrict}</p>
                <p className="text-xs text-slate-400 mt-1">Keep duty online to get instant push alerts.</p>
              </div>
            ) : (
              districtInstantRequests.map((req) => {
                const alreadyOffered = req.offers.some((o) => o.nurseId === nurse.id);

                return (
                  <div key={req.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-300">
                            ⚡ {req.serviceCategory}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">#{req.id}</span>
                          <span className="text-xs text-slate-500">({req.createdAt})</span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-base mt-1">
                          {req.patientName} <span className="text-xs font-normal text-slate-500">({req.patientAge} Yrs, {req.patientGender})</span>
                        </h4>
                        <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-red-500" />
                          <span>{req.fullAddress} ({req.thana}, {req.district})</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                          Offers Sent: {req.offers.length}
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 text-xs">
                      <div className="font-semibold text-slate-800">Symptom Notes:</div>
                      <p className="text-slate-700">{req.problemDescription}</p>

                      {/* Attachments */}
                      <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px]">
                        {req.prescriptionFileName && (
                          <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-200 font-bold flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            <span>Rx: {req.prescriptionFileName}</span>
                          </span>
                        )}
                        {req.medicalReportUrl && (
                          <span className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-lg border border-purple-200 font-bold flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            <span>Report: {req.medicalReportUrl}</span>
                          </span>
                        )}
                        {req.voiceNoteUrl && (
                          <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200 font-bold flex items-center gap-1">
                            <Mic className="w-3 h-3" />
                            <span>Voice Memo: {req.voiceNoteUrl}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Nurse Action Box */}
                    {alreadyOffered ? (
                      <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>You have submitted an offer to this patient. Waiting for patient selection.</span>
                      </div>
                    ) : (
                      <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3">
                        <div className="font-bold text-xs text-amber-300 flex items-center justify-between">
                          <span>Send Your Offer & Service Charge to Patient:</span>
                          <span>Nurse Rate: ৳{nurse.hourlyRate}/hr</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <label className="block text-slate-400 mb-1">Service Fee (৳)</label>
                            <input
                              type="number"
                              value={offerCharge}
                              onChange={(e) => setOfferCharge(parseInt(e.target.value) || 0)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-400 mb-1">Arrival Time (ETA)</label>
                            <select
                              value={offerETA}
                              onChange={(e) => setOfferETA(e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
                            >
                              <option value="10-15 Mins">10-15 Mins</option>
                              <option value="15-20 Mins">15-20 Mins</option>
                              <option value="20-30 Mins">20-30 Mins</option>
                              <option value="30-45 Mins">30-45 Mins</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-slate-400 mb-1">Note to Patient</label>
                            <input
                              type="text"
                              value={offerMessage}
                              onChange={(e) => setOfferMessage(e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => handleSendOfferSubmit(req.id)}
                          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 text-xs"
                        >
                          <Send className="w-4 h-4" />
                          <span>Submit Offer to Patient</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SCHEDULED ADVANCE BOOKINGS */}
      {activeTab === 'scheduled' && (
        <div className="space-y-4">
          {nurseBookings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
              <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">No scheduled booking requests yet</p>
            </div>
          ) : (
            nurseBookings.map((bk) => (
              <div key={bk.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>Booking #{bk.id} • {bk.customerName}</span>
                      <span className="text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-bold">
                        {bk.serviceType}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">📞 {bk.customerPhone} • {bk.patientAddress}</div>
                  </div>

                  <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                    Status: {bk.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div>📅 Date: <strong className="text-slate-900">{bk.date}</strong></div>
                  <div>⏰ Time Slot: <strong className="text-slate-900">{bk.timeSlot}</strong> ({bk.durationHours} hrs)</div>
                  {bk.notes && <div className="sm:col-span-2 text-slate-500">📝 Condition Notes: {bk.notes}</div>}
                </div>

                {/* Status Actions */}
                <div className="flex flex-wrap items-center justify-between pt-2">
                  <div className="text-sm font-bold text-slate-900">Fee: ৳{bk.totalAmount}</div>

                  <div className="flex items-center gap-2">
                    {bk.status === 'Pending' && (
                      <button
                        onClick={() => onUpdateBookingStatus(bk.id, 'Accepted')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                      >
                        Accept Visit
                      </button>
                    )}
                    {bk.status === 'Accepted' && (
                      <button
                        onClick={() => onUpdateBookingStatus(bk.id, 'On the Way')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                      >
                        I'm On the Way
                      </button>
                    )}
                    {bk.status === 'On the Way' && (
                      <button
                        onClick={() => onUpdateBookingStatus(bk.id, 'In Service')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                      >
                        Start Service
                      </button>
                    )}
                    {bk.status === 'In Service' && (
                      <button
                        onClick={() => onUpdateBookingStatus(bk.id, 'Completed')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                      >
                        Complete Visit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: LONG-TERM CARE CONTRACTS */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          <div className="bg-purple-900 text-white p-5 rounded-2xl flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Repeat className="w-5 h-5 text-purple-300" />
                <span>Long-Term Home Care Contracts</span>
              </h3>
              <p className="text-xs text-purple-200 mt-0.5">
                Manage 30-day or custom package visits and log daily patient attendance.
              </p>
            </div>
            <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full font-bold">
              Active: {activeContracts.length}
            </span>
          </div>

          {nurseContracts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-xs">
              <Repeat className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">No active long-term home care contracts</p>
            </div>
          ) : (
            nurseContracts.map((ctr) => {
              const progress = Math.round((ctr.completedVisits / ctr.totalVisits) * 100);

              return (
                <div key={ctr.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Contract #{ctr.id} • {ctr.customerName}
                      </div>
                      <div className="text-xs text-slate-500">
                        📞 {ctr.customerPhone} • {ctr.patientAddress}
                      </div>
                    </div>

                    <span className="text-xs font-bold px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full">
                      Status: {ctr.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-purple-50/50 p-3 rounded-xl border border-purple-100">
                    <div>Service: <strong className="text-slate-900">{ctr.serviceType}</strong></div>
                    <div>Schedule: <strong className="text-slate-900">{ctr.visitFrequency} @ {ctr.dailyVisitTime}</strong></div>
                    <div>Period: <strong className="text-slate-900">{ctr.startDate} to {ctr.endDate}</strong></div>
                  </div>

                  {/* Visit Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-600 font-bold">
                      <span>Completed Visits: {ctr.completedVisits} / {ctr.totalVisits}</span>
                      <span>{progress}% Completed</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-purple-600 h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-bold text-slate-900">Total Contract Value: ৳{ctr.totalCost}</span>

                    {ctr.status === 'Active' && (
                      <button
                        onClick={() => onLogContractVisit(ctr.id)}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Log Today's Completed Visit</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: SCHEDULE & TIME SLOT CONFIGURATOR (BRD V2.0) */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-blue-500/30 text-blue-300 border border-blue-400/30 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
                  BRD Time Slot Management
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isOnline ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' : 'bg-slate-700 text-slate-300 border-slate-600'
                }`}>
                  {isOnline ? '● Duty: Online' : '○ Duty: Offline (Slots Hidden)'}
                </span>
              </div>
              <h3 className="text-lg font-black mt-1">Nurse Availability & Slot Settings</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Set working days, daily hours, break intervals & max booking caps. Confirmed bookings automatically block slots to prevent double-booking.
              </p>
            </div>

            <button
              onClick={handleSaveScheduleConfig}
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition shadow-lg flex items-center gap-2 shrink-0 border border-blue-400/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Schedule Settings</span>
            </button>
          </div>

          {/* Success Toast Notification */}
          {saveSuccessNotice && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in duration-200 shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Availability Schedule & Slot Settings updated successfully! Patients will now see your updated slots.</span>
            </div>
          )}

          {/* Schedule Configuration Card */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Settings Form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-xs">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Sliders className="w-4 h-4 text-blue-600" />
                <span>1. Configure Working Schedule</span>
              </h4>

              {/* Working Days */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Working Days Selection
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => {
                    const isSelected = workingDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleWorkingDay(day)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 border ${
                          isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        <span>{day.substring(0, 3)}</span>
                        {isSelected && <span className="text-blue-600">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Working Hours */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Start Duty Time
                  </label>
                  <select
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600"
                  >
                    <option value="06:00 AM">06:00 AM</option>
                    <option value="07:00 AM">07:00 AM</option>
                    <option value="08:00 AM">08:00 AM (Default)</option>
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    End Duty Time
                  </label>
                  <select
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600"
                  >
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                    <option value="08:00 PM">08:00 PM (Default)</option>
                    <option value="10:00 PM">10:00 PM</option>
                    <option value="11:59 PM">12:00 AM (Midnight)</option>
                  </select>
                </div>
              </div>

              {/* Break Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Break Start Time
                  </label>
                  <select
                    value={breakStart}
                    onChange={(e) => setBreakStart(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600"
                  >
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="01:00 PM">01:00 PM (Lunch)</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="05:00 PM">05:00 PM</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Break End Time
                  </label>
                  <select
                    value={breakEnd}
                    onChange={(e) => setBreakEnd(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600"
                  >
                    <option value="01:00 PM">01:00 PM</option>
                    <option value="02:00 PM">02:00 PM (Default)</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Slot Duration & Max Daily Caps */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Slot Duration
                  </label>
                  <select
                    value={slotDuration}
                    onChange={(e) => setSlotDuration(parseInt(e.target.value) || 60)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600"
                  >
                    <option value={30}>30 Minutes</option>
                    <option value={60}>1 Hour (Standard)</option>
                    <option value={120}>2 Hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Max Daily Bookings Cap
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={maxDaily}
                    onChange={(e) => setMaxDaily(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveScheduleConfig}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Update Availability Schedule</span>
                </button>
              </div>
            </div>

            {/* Right: Live Slot Preview for Selected Date */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>2. Live Slot Inspector & Lock Status</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">Preview generated slots as seen by patients</p>
                </div>

                <input
                  type="date"
                  value={previewDate}
                  onChange={(e) => setPreviewDate(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:bg-white focus:border-blue-600"
                />
              </div>

              {!isOnline && (
                <div className="bg-slate-100 border border-slate-300 rounded-xl p-3 text-xs text-slate-700 flex items-center gap-2 font-medium">
                  <Power className="w-4 h-4 text-slate-500" />
                  <span>Duty Status is currently <strong>Offline</strong>. Patients will see "Nurse Offline" for all slots.</span>
                </div>
              )}

              {/* Slot Grid List */}
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {previewSlots.map((slot) => {
                  let badgeBg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  let statusText = 'Available';

                  if (!slot.isAvailable) {
                    if (slot.statusReason === 'Booked') {
                      badgeBg = 'bg-rose-50 text-rose-700 border-rose-200';
                      statusText = `Locked (Patient: ${slot.bookingReference?.customerName || 'Confirmed'})`;
                    } else if (slot.statusReason === 'Break Time') {
                      badgeBg = 'bg-amber-50 text-amber-700 border-amber-200';
                      statusText = 'Nurse Break Interval';
                    } else if (slot.statusReason === 'Past Time') {
                      badgeBg = 'bg-slate-100 text-slate-500 border-slate-200';
                      statusText = 'Past Time Slot';
                    } else if (slot.statusReason === 'Day Off') {
                      badgeBg = 'bg-red-50 text-red-700 border-red-200';
                      statusText = 'Day Off / Closed';
                    } else {
                      badgeBg = 'bg-slate-100 text-slate-600 border-slate-200';
                      statusText = slot.statusReason;
                    }
                  }

                  return (
                    <div
                      key={slot.timeSlot}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-2.5 h-2.5 rounded-full ${slot.isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <div>
                          <div className="font-bold text-slate-900">{slot.timeSlot}</div>
                          {slot.bookingReference && (
                            <div className="text-[10px] text-slate-500">
                              📞 {slot.bookingReference.customerPhone} • {slot.bookingReference.patientAddress}
                            </div>
                          )}
                        </div>
                      </div>

                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border ${badgeBg}`}>
                        {statusText}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: INCOME, WALLET & SETTLEMENTS */}
      {activeTab === 'income' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500 font-medium">Gross Visit Earnings</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                ৳{(vendorWallet?.totalGrossSales || totalNurseEarnings).toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Completed home visits</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500 font-medium">Platform Comm. Deducted</div>
              <div className="text-2xl font-black text-rose-600 mt-1">
                ৳{(vendorWallet?.totalCommissionDeducted || (totalNurseEarnings * 0.15)).toFixed(2)}
              </div>
              <div className="text-[11px] text-rose-500 font-semibold mt-1">15% Configured Rate</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className="text-xs text-slate-500 font-medium">Total Settled / Withdrawn</div>
              <div className="text-2xl font-black text-slate-800 mt-1">
                ৳{(vendorWallet?.totalWithdrawn || 0).toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Paid out to bank/bKash</div>
            </div>

            <div className="bg-gradient-to-br from-purple-600 to-indigo-800 text-white rounded-2xl p-5 shadow-md flex flex-col justify-between">
              <div>
                <div className="text-xs text-purple-200 font-bold uppercase tracking-wider">Available Wallet Balance</div>
                <div className="text-2xl font-black mt-1">
                  ৳{(vendorWallet?.availableBalance || (totalNurseEarnings * 0.85)).toFixed(2)}
                </div>
              </div>
              <button
                onClick={() => setIsWithdrawalModalOpen(true)}
                className="mt-3 bg-white text-purple-900 font-extrabold px-3 py-1.5 rounded-xl text-xs flex items-center justify-center gap-1.5 hover:bg-purple-50 transition shadow-xs"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Request Settlement</span>
              </button>
            </div>
          </div>

          {/* Nurse Settlement Requests History */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Nurse Settlement & Payout History</h3>

            {(!settlementPayouts || settlementPayouts.length === 0) ? (
              <div className="text-xs text-slate-500 py-4 text-center">No settlement requests recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="p-2.5">Payout ID</th>
                      <th className="p-2.5">Amount (৳)</th>
                      <th className="p-2.5">Channel</th>
                      <th className="p-2.5">Account Details</th>
                      <th className="p-2.5">Requested Date</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                    {settlementPayouts
                      .filter((s) => s.vendorId === nurse.id)
                      .map((s) => (
                        <tr key={s.id}>
                          <td className="p-2.5 font-mono text-slate-500">{s.id}</td>
                          <td className="p-2.5 font-bold text-slate-900">৳{s.amount.toFixed(2)}</td>
                          <td className="p-2.5">{s.paymentMethod}</td>
                          <td className="p-2.5 font-mono text-slate-600">{s.accountDetails}</td>
                          <td className="p-2.5 text-slate-400 text-[10px]">{s.requestedAt}</td>
                          <td className="p-2.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                s.status === 'Approved & Paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : s.status === 'Pending Admin Approval'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WITHDRAWAL MODAL */}
      {vendorWallet && onRequestWithdrawal && (
        <WithdrawalModal
          isOpen={isWithdrawalModalOpen}
          onClose={() => setIsWithdrawalModalOpen(false)}
          wallet={vendorWallet}
          onRequestWithdrawal={onRequestWithdrawal}
        />
      )}
    </div>
  );
};
