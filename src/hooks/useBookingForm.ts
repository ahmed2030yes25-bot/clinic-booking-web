import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { BookingError, createBooking } from '../lib/api';
import { focusFirstInvalidField } from '../lib/a11y';
import { validateDraft } from '../lib/validation';
import type { Booking, BookingDraft, FieldErrors, FieldName } from '../types';

const EMPTY_DRAFT: BookingDraft = {
  name: '',
  phone: '',
  age: '',
  serviceId: '',
  date: '',
  time: '',
  note: '',
  consent: false,
};

export interface UseBookingFormOptions {
  onSubmitted: (booking: Booking) => void;
}

export interface UseBookingFormResult {
  draft: BookingDraft;
  errors: FieldErrors;
  submitting: boolean;
  submitError: string | null;
  setField: <K extends keyof BookingDraft>(field: K, value: BookingDraft[K]) => void;
  selectSlot: (date: string, time: string) => void;
  submit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  dismissSubmitError: () => void;
}

/**
 * Owns the booking form state: values, field errors, the submit lifecycle and
 * the slot-conflict recovery path.
 */
export function useBookingForm({ onSubmitted }: UseBookingFormOptions): UseBookingFormResult {
  const [draft, setDraft] = useState<BookingDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const setField = useCallback(
    <K extends keyof BookingDraft>(field: K, value: BookingDraft[K]): void => {
      setDraft((current) => ({ ...current, [field]: value }));
      setErrors((current) => {
        const fieldKey = field === 'date' || field === 'time' ? 'slot' : (field as FieldName);
        if (current[fieldKey] === undefined) return current;
        const next = { ...current };
        delete next[fieldKey];
        return next;
      });
    },
    [],
  );

  const selectSlot = useCallback((date: string, time: string): void => {
    setDraft((current) => ({ ...current, date, time }));
    setErrors((current) => {
      if (current.slot === undefined) return current;
      const next = { ...current };
      delete next.slot;
      return next;
    });
  }, []);

  const submit = useCallback(
    async (event: FormEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();
      if (submitting) return;

      const nextErrors = validateDraft(draft);
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        setSubmitError(null);
        focusFirstInvalidField(nextErrors);
        return;
      }

      setSubmitting(true);
      setSubmitError(null);
      setErrors({});

      try {
        const booking = await createBooking(draft);
        setDraft(EMPTY_DRAFT);
        onSubmitted(booking);
      } catch (error) {
        if (error instanceof BookingError) {
          setSubmitError(error.message);
          if (error.code === 'slot-taken') {
            setDraft((current) => ({ ...current, time: '' }));
          }
        } else {
          setSubmitError('حصل خطأ غير متوقع أثناء إرسال الطلب. حاول تاني.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [draft, onSubmitted, submitting],
  );

  const dismissSubmitError = useCallback((): void => setSubmitError(null), []);

  return {
    draft,
    errors,
    submitting,
    submitError,
    setField,
    selectSlot,
    submit,
    dismissSubmitError,
  };
}
