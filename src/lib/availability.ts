import { clinic } from '../config/clinic';
import type { Booking, DayAvailability, Slot } from '../types';
import { toIsoDate } from './format';

/** Slots the "clinic" is already booked for, derived from the date so they stay
 * stable across reloads without storing anything. Roughly one slot in seven. */
function isPreBooked(date: string, time: string): boolean {
  const key = `${date}#${time}`;
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) % 100003;
  }
  return hash % 7 === 0;
}

function slotTimes(): string[] {
  const times: string[] = [];
  for (let hour = clinic.openHour; hour < clinic.closeHour; hour += 1) {
    times.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return times;
}

const SLOT_TIMES = slotTimes();

function slotStart(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const start = new Date(date);
  start.setHours(hours, minutes, 0, 0);
  return start;
}

/**
 * Builds the availability list: open days from today for `clinic.daysAhead`
 * days, one slot per hour, skipping the clinic's closed day, slots too close to
 * now, slots already taken by this device's bookings, and days with nothing
 * left to offer.
 */
export function buildSchedule(
  bookings: readonly Booking[],
  now: Date = new Date(),
): DayAvailability[] {
  const leadTime = clinic.minLeadMinutes * 60_000;
  const days: DayAvailability[] = [];

  for (let offset = 0; offset < clinic.daysAhead; offset += 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (day.getDay() === clinic.closedWeekday) continue;

    const isoDate = toIsoDate(day);
    const slots: Slot[] = SLOT_TIMES.map((time) => {
      const isTooSoon = slotStart(day, time).getTime() - now.getTime() < leadTime;
      const isTaken = bookings.some(
        (booking) =>
          booking.status !== 'cancelled' && booking.date === isoDate && booking.time === time,
      );
      return { date: isoDate, time, available: !isTooSoon && !isTaken && !isPreBooked(isoDate, time) };
    });

    if (slots.some((slot) => slot.available)) {
      days.push({ date: isoDate, slots, isToday: offset === 0 });
    }
  }

  return days;
}

export function findSlot(
  days: readonly DayAvailability[],
  date: string,
  time: string,
): Slot | undefined {
  return days.find((day) => day.date === date)?.slots.find((slot) => slot.time === time);
}

export function isSlotAvailable(
  days: readonly DayAvailability[],
  date: string,
  time: string,
): boolean {
  return findSlot(days, date, time)?.available === true;
}
