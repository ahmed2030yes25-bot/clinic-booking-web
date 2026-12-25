import type { FieldErrors, FieldName } from '../types';

/** Element ids that the form assigns to each field (groups included). */
const FIELD_IDS: Record<FieldName, string> = {
  name: 'booking-name',
  phone: 'booking-phone',
  age: 'booking-age',
  serviceId: 'booking-service-group',
  slot: 'booking-slot-group',
  note: 'booking-note',
  consent: 'booking-consent',
};

const FIELD_ORDER: readonly FieldName[] = [
  'name',
  'phone',
  'age',
  'serviceId',
  'slot',
  'note',
  'consent',
];

/**
 * After a failed submit, move the caret to the first invalid field so keyboard
 * and screen-reader users land on the problem instead of hunting for it.
 */
export function focusFirstInvalidField(errors: FieldErrors): void {
  const firstInvalid = FIELD_ORDER.find((field) => errors[field] !== undefined);
  if (firstInvalid === undefined) return;

  const element = document.getElementById(FIELD_IDS[firstInvalid]);
  if (element === null) return;

  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  element.focus({ preventScroll: true });
}
