import { findService } from '../config/clinic';
import type { Booking, BookingDraft, DayAvailability } from '../types';
import { buildSchedule } from './availability';
import { readStored, writeStored } from './storage';
import { normalizePhone, parseAge } from './validation';

/**
 * Mock API layer.
 *
 * In production this file would be the only thing that changes: each function
 * would `fetch` a small endpoint instead of reading `localStorage`. Everything
 * above it (hooks, components) already treats it as async and fallible, with
 * loading and error states, so the swap is mechanical.
 */
const BOOKINGS_KEY = 'bookings.v1';

/** Crockford-style alphabet: no 0/O/1/I, so a code is easy to read aloud. */
const REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export type BookingErrorCode = 'slot-taken' | 'invalid-service' | 'unknown';

export class BookingError extends Error {
  readonly code: BookingErrorCode;

  constructor(message: string, code: BookingErrorCode) {
    super(message);
    this.name = 'BookingError';
    this.code = code;
  }
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

/** Pretend network latency, so loading states are real and visible. */
function latency(base: number): Promise<void> {
  return wait(base + Math.round(Math.random() * 200));
}

function readBookings(): Booking[] {
  const stored = readStored<Booking[]>(BOOKINGS_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

function writeBookings(bookings: Booking[]): void {
  writeStored(BOOKINGS_KEY, bookings);
}

function makeReference(existing: readonly Booking[]): string {
  const used = new Set(existing.map((booking) => booking.reference));
  for (;;) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    const code = Array.from(bytes, (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]);
    const reference = `MC-${code.join('')}`;
    if (!used.has(reference)) return reference;
  }
}

function byNewest(bookings: readonly Booking[]): Booking[] {
  return [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Availability for the next two weeks, minus everything already booked. */
export async function getSchedule(): Promise<DayAvailability[]> {
  await latency(320);
  return buildSchedule(readBookings());
}

export async function listBookings(): Promise<Booking[]> {
  await latency(220);
  return byNewest(readBookings());
}

export async function createBooking(draft: BookingDraft): Promise<Booking> {
  await latency(650);

  const service = findService(draft.serviceId);
  if (service === undefined) {
    throw new BookingError('الخدمة المختارة غير متاحة.', 'invalid-service');
  }

  const bookings = readBookings();
  const slotTaken = bookings.some(
    (booking) =>
      booking.status !== 'cancelled' && booking.date === draft.date && booking.time === draft.time,
  );
  if (slotTaken) {
    throw new BookingError('الموعد ده اتحجز للتو. اختار وقت تاني.', 'slot-taken');
  }

  const booking: Booking = {
    id: crypto.randomUUID(),
    reference: makeReference(bookings),
    name: draft.name.trim(),
    phone: normalizePhone(draft.phone),
    age: parseAge(draft.age),
    serviceId: service.id,
    date: draft.date,
    time: draft.time,
    note: draft.note.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  writeBookings([booking, ...bookings]);
  return booking;
}

export async function cancelBooking(bookingId: string): Promise<Booking[]> {
  await latency(280);
  const bookings = readBookings().map((booking) =>
    booking.id === bookingId ? { ...booking, status: 'cancelled' as const } : booking,
  );
  writeBookings(bookings);
  return byNewest(bookings);
}
