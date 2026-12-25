import { findService } from '../config/clinic';
import type { BookingDraft, FieldErrors } from '../types';

/** Arabic or Latin letters, spaces, and the punctuation used in Arabic names. */
const NAME_PATTERN = /^[\u0621-\u064Aa-zA-Z\s'’.-]+$/;

/** 010 / 011 / 012 / 015 followed by 8 digits. */
const EGYPTIAN_MOBILE = /^01[0125]\d{8}$/;

export const MAX_NOTE_LENGTH = 280;

/**
 * Turns anything a patient may type (`+20 100 123 4567`, `0020…`, spaces and
 * dashes) into the canonical `01xxxxxxxxx` form used everywhere else.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0020')) return `0${digits.slice(4)}`;
  if (digits.startsWith('20') && digits.length === 12) return `0${digits.slice(2)}`;
  return digits;
}

export function isValidEgyptianMobile(raw: string): boolean {
  return EGYPTIAN_MOBILE.test(normalizePhone(raw));
}

/** Age is optional; an empty field means "not given". */
export function parseAge(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const age = Number(trimmed);
  return Number.isFinite(age) ? age : null;
}

export function validateDraft(draft: BookingDraft): FieldErrors {
  const errors: FieldErrors = {};

  const name = draft.name.trim();
  if (name === '') {
    errors.name = 'اكتب الاسم بالكامل.';
  } else if (name.length < 3) {
    errors.name = 'الاسم قصير جداً، اكتب الاسم بالكامل.';
  } else if (name.length > 60) {
    errors.name = 'الاسم أطول من المسموح (60 حرف).';
  } else if (!NAME_PATTERN.test(name)) {
    errors.name = 'الاسم حروف فقط، من غير أرقام أو رموز.';
  }

  if (draft.phone.trim() === '') {
    errors.phone = 'اكتب رقم الموبايل.';
  } else if (!isValidEgyptianMobile(draft.phone)) {
    errors.phone = 'رقم مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015 ومكوّن من 11 رقماً.';
  }

  if (draft.age.trim() !== '') {
    const age = parseAge(draft.age);
    if (age === null || !Number.isInteger(age) || age < 0 || age > 120) {
      errors.age = 'السن لازم يكون رقماً بين 0 و120.';
    }
  }

  if (draft.serviceId === '') {
    errors.serviceId = 'اختر الخدمة المطلوبة.';
  } else if (!findService(draft.serviceId)) {
    errors.serviceId = 'الخدمة المختارة غير متاحة.';
  }

  if (draft.date === '' || draft.time === '') {
    errors.slot = 'اختر اليوم والساعة المناسبين.';
  }

  if (draft.note.trim().length > MAX_NOTE_LENGTH) {
    errors.note = `الملاحظات أطول من ${MAX_NOTE_LENGTH} حرف.`;
  }

  if (!draft.consent) {
    errors.consent = 'لازم توافق على حفظ البيانات عشان نأكد الحجز.';
  }

  return errors;
}
