/** Shared domain types for the booking demo. */

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceEgp: number;
}

export interface Slot {
  /** Calendar day as `yyyy-mm-dd`. */
  date: string;
  /** Start time as 24-hour `HH:mm`. */
  time: string;
  available: boolean;
}

export interface DayAvailability {
  /** Calendar day as `yyyy-mm-dd`. */
  date: string;
  slots: Slot[];
  isToday: boolean;
}

export interface Booking {
  id: string;
  /** Short code the patient reads to reception, e.g. `MC-7KQ4P2`. */
  reference: string;
  name: string;
  /** Normalized Egyptian mobile number, `01xxxxxxxxx`. */
  phone: string;
  age: number | null;
  serviceId: string;
  date: string;
  time: string;
  note: string;
  status: BookingStatus;
  /** ISO timestamp of when the request was created. */
  createdAt: string;
}

/** Raw form values: every field is a string because it comes from an input. */
export interface BookingDraft {
  name: string;
  phone: string;
  age: string;
  serviceId: string;
  date: string;
  time: string;
  note: string;
  consent: boolean;
}

export type FieldName = 'name' | 'phone' | 'age' | 'serviceId' | 'slot' | 'note' | 'consent';

export type FieldErrors = Partial<Record<FieldName, string>>;
