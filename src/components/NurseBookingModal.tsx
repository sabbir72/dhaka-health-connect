import React, { useState, useMemo } from 'react';
import { Nurse, NurseServiceType, NurseBooking, District } from '../types';
import {
  Calendar,
  Clock,
  X,
  UserCheck,
  ShieldCheck,
  MapPin,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  BellRing,
  ExternalLink,
  MessageSquare,
  Lock,
  CalendarDays,
  Sparkles
} from 'lucide-react';
import { generateNurseTimeSlots, getGoogleCalendarUrl } from '../utils/slotGenerator';

interface NurseBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  nurse: Nurse | null;
  existingBookings: NurseBooking[];
  selectedDistrict: District;
  selectedThana: string;
  onConfirmBooking: (bookingData: Partial<NurseBooking>) => void;
}

export const NurseBookingModal: React.FC<NurseBookingModalProps> = ({
  isOpen,
  onClose,
  nurse,
  existingBookings,
  selectedDistrict,
  selectedThana,
  onConfirmBooking,
}) => {
  const [selectedServices, setSelectedServices] = useState<NurseServiceType[]>([]);

  React.useEffect(() => {
    if (nurse && nurse.services && nurse.services.length > 0) {
      setSelectedServices([nurse.services[0]]);
    }
  }, [nurse]);

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [bookingDate, setBookingDate] = useState<string>(tomorrowStr);
  const [selectedSlot, setSelectedSlot] = useState<string>('08:00 AM - 09:00 AM');
  const [durationHours, setDurationHours] = useState<number>(1);
  const [patientAddress, setPatientAddress] = useState(`House 42, Road 7A, ${selectedThana}, ${selectedDistrict}`);
  const [customerName, setCustomerName] = useState('Tanvir Ahmed');
  const [customerPhone, setCustomerPhone] = useState('01711223344');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Card'>('bKash');
  
  // BRD Reminders State
  const [reminderSms, setReminderSms] = useState(true);
  const [reminderWhatsapp, setReminderWhatsapp] = useState(true);

  const [lastCreatedBooking, setLastCreatedBooking] = useState<Partial<NurseBooking> | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Generate next 7 days list for quick date tabs
  const upcomingDates = useMemo(() => {
    const list = [];
    const base = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      const iso = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const monthDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      list.push({ iso, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${dayName}, ${monthDay}`, dayName });
    }
    return list;
  }, []);

  // Generated dynamic slots for selected nurse & date
  const generatedSlots = useMemo(() => {
    if (!nurse) return [];
    return generateNurseTimeSlots(nurse, bookingDate, existingBookings);
  }, [nurse, bookingDate, existingBookings]);

  // Ensure selected slot is valid if date changes
  React.useEffect(() => {
    if (generatedSlots.length > 0) {
      const avail = generatedSlots.find((s) => s.isAvailable);
      if (avail) {
        setSelectedSlot(avail.timeSlot);
      } else if (generatedSlots[0]) {
        setSelectedSlot(generatedSlots[0].timeSlot);
      }
    }
  }, [bookingDate, generatedSlots]);

  if (!isOpen || !nurse) return null;

  const toggleService = (srv: NurseServiceType) => {
    if (selectedServices.includes(srv)) {
      if (selectedServices.length > 1) {
        setSelectedServices(selectedServices.filter((s) => s !== srv));
      }
    } else {
      setSelectedServices([...selectedServices, srv]);
    }
  };

  const selectedSlotStatus = generatedSlots.find((s) => s.timeSlot === selectedSlot);
  const isSlotLocked = selectedSlotStatus ? !selectedSlotStatus.isAvailable : false;

  const totalAmount = nurse.hourlyRate * durationHours;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedServices.length === 0) {
      alert('Please select at least one Nurse Service Type.');
      return;
    }

    if (isSlotLocked) {
      alert(`Selected time slot "${selectedSlot}" is unavailable (${selectedSlotStatus?.statusReason || 'Locked'}). Please pick another slot.`);
      return;
    }

    const newBooking: Partial<NurseBooking> = {
      customerName,
      customerPhone,
      patientAddress,
      thana: selectedThana,
      district: selectedDistrict,
      nurseId: nurse.id,
      nurseName: nurse.name,
      nursePhoto: nurse.photo,
      nursePhone: '01700-000000',
      serviceType: selectedServices.join(', ') as NurseServiceType,
      date: bookingDate,
      timeSlot: selectedSlot,
      durationHours,
      totalAmount,
      paymentMethod,
      paymentStatus: 'Paid',
      status: 'Pending',
      createdAt: new Date().toLocaleString(),
      notes,
      reminderSms,
      reminderWhatsapp,
      calendarSynced: true,
    };

    onConfirmBooking(newBooking);
    setLastCreatedBooking(newBooking);
    setBookingSuccess(true);
  };

  const googleCalUrl = lastCreatedBooking
    ? getGoogleCalendarUrl({
        title: `Nurse Service: ${lastCreatedBooking.nurseName}`,
        details: `Service: ${lastCreatedBooking.serviceType}. Patient: ${lastCreatedBooking.customerName} (${lastCreatedBooking.customerPhone}). Address: ${lastCreatedBooking.patientAddress}`,
        location: lastCreatedBooking.patientAddress || '',
        dateStr: lastCreatedBooking.date || bookingDate,
        timeSlot: lastCreatedBooking.timeSlot || selectedSlot,
      })
    : '#';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl text-slate-900 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img src={nurse.photo} alt={nurse.name} className="w-11 h-11 rounded-2xl object-cover border-2 border-white/20 shadow-md" />
              <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                nurse.isOnline !== false ? 'bg-emerald-500' : 'bg-slate-500'
              }`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-blue-500/30 text-blue-300 border border-blue-400/30 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider">
                  BRD Time Slot Booking
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> BNMC Licensed
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">{nurse.name}</h3>
              <p className="text-xs text-slate-300">
                Rate: <strong className="text-emerald-400">৳{nurse.hourlyRate}/hr</strong> • District: <span className="text-white font-medium">{nurse.district} ({nurse.thana})</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {bookingSuccess ? (
          <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4 overflow-y-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center animate-bounce shadow-lg">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div>
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-black uppercase px-3 py-1 rounded-full tracking-wider">
                Slot Successfully Locked & Confirmed!
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2">Nurse Booking Confirmed</h3>
              <p className="text-xs text-slate-600 max-w-md mt-1">
                Your appointment with <strong className="text-slate-900">{nurse.name}</strong> has been secured for <strong className="text-blue-700">{lastCreatedBooking?.date}</strong> during time slot <strong className="text-blue-700">{lastCreatedBooking?.timeSlot}</strong>.
              </p>
            </div>

            {/* BRD Rules Summary Badge */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 w-full max-w-md text-left space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between border-b border-slate-200 pb-2">
                <span>Appointment Summary & Business Rules</span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-extrabold">
                  🔒 Double-Booking Blocked
                </span>
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                <div>Date: <strong className="text-slate-900">{lastCreatedBooking?.date}</strong></div>
                <div>Time Slot: <strong className="text-blue-700 font-black">{lastCreatedBooking?.timeSlot}</strong></div>
                <div>Service: <strong className="text-slate-900">{lastCreatedBooking?.serviceType}</strong></div>
                <div>Duration: <strong className="text-slate-900">{lastCreatedBooking?.durationHours} Hours</strong></div>
                <div>Total Paid: <strong className="text-slate-900">৳{lastCreatedBooking?.totalAmount}</strong></div>
                <div>Payment: <strong className="text-slate-900">{lastCreatedBooking?.paymentMethod}</strong></div>
              </div>

              {/* Automated Reminders Status */}
              <div className="pt-2 border-t border-slate-200 space-y-1.5">
                <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5 text-blue-600" />
                  <span>Automated Reminders Configured:</span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  {reminderSms && (
                    <span className="bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">
                      📱 SMS Alert (1 Hr Before)
                    </span>
                  )}
                  {reminderWhatsapp && (
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">
                      💬 WhatsApp Confirmation
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Google Calendar / Outlook Export Links */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md pt-2">
              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-3 rounded-xl transition shadow-md flex items-center justify-center gap-2"
              >
                <CalendarDays className="w-4 h-4" />
                <span>Sync to Google Calendar</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>

              <button
                onClick={onClose}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-3 rounded-xl transition"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="p-5 overflow-y-auto space-y-5">
              
              {/* Nurse Offline Notice */}
              {nurse.isOnline === false && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-center gap-3 text-xs text-amber-900">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <strong className="block font-bold">Nurse Currently Offline</strong>
                    This nurse is currently offline. Slots cannot be booked until duty status is toggled back Online.
                  </div>
                </div>
              )}

              {/* 1. Select Service Type */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    1. Select Service Required <span className="text-blue-600 font-bold">(Multiple)</span>
                  </label>
                  <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                    {selectedServices.length} Selected
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {nurse.services.map((srv) => {
                    const isSelected = selectedServices.includes(srv);
                    return (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => toggleService(srv)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold transition text-left flex items-center justify-between gap-1 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold ring-1 ring-blue-600'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="truncate">{srv}</span>
                        <div className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 text-[10px] ${
                          isSelected ? 'bg-blue-600 text-white font-bold' : 'border border-slate-300 bg-white'
                        }`}>
                          {isSelected ? '✓' : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. BRD Feature: Available Date Selection Shortcuts */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>2. Select Visit Date</span>
                  </label>
                  <input
                    type="date"
                    value={bookingDate}
                    min={todayStr}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:bg-white focus:border-blue-600"
                  />
                </div>

                {/* Quick Date Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {upcomingDates.map((item) => {
                    const isSelected = bookingDate === item.iso;
                    return (
                      <button
                        key={item.iso}
                        type="button"
                        onClick={() => setBookingDate(item.iso)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition flex flex-col items-center gap-0.5 border ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="text-[11px]">{item.label}</span>
                        <span className="text-[9px] opacity-75 font-normal">{item.iso}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. BRD Feature: Time Slot Grid Selection with Status Indicators */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>3. Available Time Slots for {bookingDate}</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {generatedSlots.filter((s) => s.isAvailable).length} Available
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {generatedSlots.map((slot) => {
                    const isSelected = selectedSlot === slot.timeSlot;
                    const isAvail = slot.isAvailable;

                    let bgClass = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer';
                    let badgeBg = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                    let badgeLabel = 'Available';

                    if (!isAvail) {
                      if (slot.statusReason === 'Booked') {
                        bgClass = 'bg-rose-50/70 border-rose-200 text-rose-800 cursor-not-allowed opacity-80';
                        badgeBg = 'bg-rose-100 text-rose-800 border-rose-300';
                        badgeLabel = 'Locked / Booked';
                      } else if (slot.statusReason === 'Break Time') {
                        bgClass = 'bg-amber-50/70 border-amber-200 text-amber-800 cursor-not-allowed opacity-80';
                        badgeBg = 'bg-amber-100 text-amber-800 border-amber-300';
                        badgeLabel = 'Nurse Break';
                      } else if (slot.statusReason === 'Past Time') {
                        bgClass = 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60';
                        badgeBg = 'bg-slate-200 text-slate-600 border-slate-300';
                        badgeLabel = 'Past Time';
                      } else if (slot.statusReason === 'Nurse Offline') {
                        bgClass = 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60';
                        badgeBg = 'bg-slate-200 text-slate-600 border-slate-300';
                        badgeLabel = 'Nurse Offline';
                      } else {
                        bgClass = 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed';
                        badgeBg = 'bg-slate-200 text-slate-700';
                        badgeLabel = slot.statusReason;
                      }
                    } else if (isSelected) {
                      bgClass = 'bg-blue-50 border-blue-600 text-blue-900 font-black ring-2 ring-blue-600 shadow-xs cursor-pointer';
                    }

                    return (
                      <button
                        key={slot.timeSlot}
                        type="button"
                        disabled={!isAvail}
                        onClick={() => setSelectedSlot(slot.timeSlot)}
                        className={`p-2.5 rounded-xl border text-xs text-left transition flex flex-col justify-between gap-1.5 relative ${bgClass}`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold">{slot.timeSlot}</span>
                          {!isAvail && <Lock className="w-3 h-3 shrink-0" />}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${badgeBg}`}>
                            {badgeLabel}
                          </span>
                          {isSelected && isAvail && (
                            <span className="text-[10px] text-blue-700 font-bold">Selected ✓</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Estimated Duration & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    ⏱ Estimated Duration (Hours)
                  </label>
                  <select
                    value={durationHours}
                    onChange={(e) => setDurationHours(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold focus:bg-white focus:border-blue-600"
                  >
                    <option value={1}>1 Hour (Standard Visit)</option>
                    <option value={2}>2 Hours (Extended Care)</option>
                    <option value={4}>4 Hours (Half Shift)</option>
                    <option value={8}>8 Hours (Full Shift)</option>
                    <option value={12}>12 Hours (Night Shift)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Patient Address ({selectedThana}, {selectedDistrict})
                  </label>
                  <input
                    type="text"
                    value={patientAddress}
                    onChange={(e) => setPatientAddress(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Contact Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Contact Phone</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              {/* BRD Feature: Automated Reminders Config */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5 text-blue-600" />
                  <span>Automated Visit Reminders (BRD Feature)</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:border-blue-300">
                    <input
                      type="checkbox"
                      checked={reminderSms}
                      onChange={(e) => setReminderSms(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-semibold text-slate-800">📱 SMS Reminder (1 hr prior)</span>
                  </label>

                  <label className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-lg cursor-pointer hover:border-emerald-300">
                    <input
                      type="checkbox"
                      checked={reminderWhatsapp}
                      onChange={(e) => setReminderWhatsapp(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="font-semibold text-slate-800">💬 WhatsApp Confirmation</span>
                  </label>
                </div>
              </div>

              {/* Payment Option */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Advance Payment Gateway</label>
                <div className="grid grid-cols-4 gap-2">
                  {['bKash', 'Nagad', 'Rocket', 'Card'].map((gw) => (
                    <button
                      key={gw}
                      type="button"
                      onClick={() => setPaymentMethod(gw as any)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition ${
                        paymentMethod === gw
                          ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {gw}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Calculation */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">Rate: ৳{nurse.hourlyRate} × {durationHours} hrs</div>
                <div className="text-lg font-black text-slate-900">
                  Total Payable: <span className="text-blue-600">৳{totalAmount}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSlotLocked || selectedServices.length === 0 || nurse.isOnline === false}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black text-xs rounded-xl transition shadow-lg flex items-center gap-2 border border-blue-500/30"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Confirm Slot & Pay ৳{totalAmount}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
