import { Nurse, NurseBooking } from '../types';

export interface TimeSlotStatus {
  timeSlot: string; // e.g. "08:00 AM - 09:00 AM"
  startTime: string; // "08:00"
  endTime: string; // "09:00"
  isAvailable: boolean;
  statusReason: 'Available' | 'Booked' | 'Past Time' | 'Break Time' | 'Nurse Offline' | 'Day Off' | 'Max Daily Reached';
  bookingReference?: NurseBooking;
}

// Days of week mapping
export const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Converts "08:00 AM" or "02:00 PM" into 24-hour format string "08:00" or "14:00"
 */
export function convertTo24Hour(timeStr: string): number {
  const clean = timeStr.trim().toUpperCase();
  const match = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);
  if (!match) return 8;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3];

  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours + minutes / 60;
}

/**
 * Format hour number (e.g. 8.5) to "08:30 AM"
 */
export function formatHourToAMPM(hourNum: number): string {
  const h = Math.floor(hourNum);
  const m = Math.round((hourNum - h) * 60);

  const period = h >= 12 ? 'PM' : 'AM';
  let displayHour = h % 12;
  if (displayHour === 0) displayHour = 12;

  const displayMin = m < 10 ? `0${m}` : `${m}`;
  const padHour = displayHour < 10 ? `0${displayHour}` : `${displayHour}`;

  return `${padHour}:${displayMin} ${period}`;
}

/**
 * Generate slots for a nurse on a target date (YYYY-MM-DD)
 */
export function generateNurseTimeSlots(
  nurse: Nurse,
  targetDateStr: string, // YYYY-MM-DD
  existingBookings: NurseBooking[]
): TimeSlotStatus[] {
  // If nurse is explicitly offline, mark all slots offline
  if (nurse.isOnline === false) {
    return [
      {
        timeSlot: '08:00 AM - 12:00 PM',
        startTime: '08:00 AM',
        endTime: '12:00 PM',
        isAvailable: false,
        statusReason: 'Nurse Offline',
      },
      {
        timeSlot: '02:00 PM - 06:00 PM',
        startTime: '02:00 PM',
        endTime: '06:00 PM',
        isAvailable: false,
        statusReason: 'Nurse Offline',
      },
    ];
  }

  const dateObj = new Date(targetDateStr);
  const dayName = DAYS_OF_WEEK[dateObj.getDay()];

  // Check nurse schedule for this day
  const daySchedule = nurse.schedule.find((s) => s.day === dayName);
  if (daySchedule?.isClosed) {
    return [
      {
        timeSlot: 'Closed Today',
        startTime: '-',
        endTime: '-',
        isAvailable: false,
        statusReason: 'Day Off',
      },
    ];
  }

  // Count active bookings for this nurse on this date
  const activeBookingsForDate = existingBookings.filter(
    (b) => b.nurseId === nurse.id && b.date === targetDateStr && b.status !== 'Cancelled'
  );

  const maxDaily = nurse.availabilityConfig?.maxDailyBookings || 6;
  const isMaxDailyReached = activeBookingsForDate.length >= maxDaily;

  // Standard hourly intervals or schedule defined slots
  const config = nurse.availabilityConfig || {
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    startTime: '08:00 AM',
    endTime: '08:00 PM',
    breakStartTime: '01:00 PM',
    breakEndTime: '02:00 PM',
    slotDurationMinutes: 60,
    maxDailyBookings: 6,
  };

  const startHour = convertTo24Hour(config.startTime || '08:00 AM');
  const endHour = convertTo24Hour(config.endTime || '08:00 PM');
  const breakStart = config.breakStartTime ? convertTo24Hour(config.breakStartTime) : 13;
  const breakEnd = config.breakEndTime ? convertTo24Hour(config.breakEndTime) : 14;
  const step = (config.slotDurationMinutes || 60) / 60; // in hours

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentHourNum = now.getHours() + now.getMinutes() / 60;

  const slots: TimeSlotStatus[] = [];

  for (let current = startHour; current + step <= endHour; current += step) {
    const slotStartStr = formatHourToAMPM(current);
    const slotEndStr = formatHourToAMPM(current + step);
    const slotLabel = `${slotStartStr} - ${slotEndStr}`;

    // Check if slot overlaps with Break Time
    const isBreak = current >= breakStart && current < breakEnd;

    // Check if slot is in the past (for today or past dates)
    const isPastDate = targetDateStr < todayStr;
    const isPastTimeToday = targetDateStr === todayStr && current < currentHourNum;

    // Check double-booking
    const bookingMatch = activeBookingsForDate.find((b) => b.timeSlot === slotLabel);

    let statusReason: TimeSlotStatus['statusReason'] = 'Available';
    let isAvailable = true;

    if (bookingMatch) {
      statusReason = 'Booked';
      isAvailable = false;
    } else if (isMaxDailyReached) {
      statusReason = 'Max Daily Reached';
      isAvailable = false;
    } else if (isBreak) {
      statusReason = 'Break Time';
      isAvailable = false;
    } else if (isPastDate || isPastTimeToday) {
      statusReason = 'Past Time';
      isAvailable = false;
    }

    slots.push({
      timeSlot: slotLabel,
      startTime: slotStartStr,
      endTime: slotEndStr,
      isAvailable,
      statusReason,
      bookingReference: bookingMatch,
    });
  }

  // Fallback if loop yields no slots
  if (slots.length === 0) {
    return [
      {
        timeSlot: '08:00 AM - 09:00 AM',
        startTime: '08:00 AM',
        endTime: '09:00 AM',
        isAvailable: true,
        statusReason: 'Available',
      },
      {
        timeSlot: '09:00 AM - 10:00 AM',
        startTime: '09:00 AM',
        endTime: '10:00 AM',
        isAvailable: true,
        statusReason: 'Available',
      },
    ];
  }

  return slots;
}

/**
 * Generate Google Calendar Sync URL
 */
export function getGoogleCalendarUrl(booking: {
  title: string;
  details: string;
  location: string;
  dateStr: string; // YYYY-MM-DD
  timeSlot: string; // "08:00 AM - 09:00 AM"
}): string {
  const parts = booking.timeSlot.split('-');
  const startStr = parts[0]?.trim() || '08:00 AM';
  const endStr = parts[1]?.trim() || '09:00 AM';

  const start24 = convertTo24Hour(startStr);
  const end24 = convertTo24Hour(endStr);

  const [year, month, day] = booking.dateStr.split('-');
  const startH = Math.floor(start24).toString().padStart(2, '0');
  const startM = Math.round((start24 % 1) * 60).toString().padStart(2, '0');

  const endH = Math.floor(end24).toString().padStart(2, '0');
  const endM = Math.round((end24 % 1) * 60).toString().padStart(2, '0');

  const isoStart = `${year}${month}${day}T${startH}${startM}00`;
  const isoEnd = `${year}${month}${day}T${endH}${endM}00`;

  const baseUrl = 'https://calendar.google.com/calendar/render';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: booking.title,
    details: booking.details,
    location: booking.location,
    dates: `${isoStart}/${isoEnd}`,
  });

  return `${baseUrl}?${params.toString()}`;
}
