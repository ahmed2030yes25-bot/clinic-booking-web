import { useEffect } from 'react';
import { findService, services } from '../config/clinic';
import type { UseAvailabilityResult } from '../hooks/useAvailability';
import { useBookingForm } from '../hooks/useBookingForm';
import { formatDateTime } from '../lib/format';
import { MAX_NOTE_LENGTH } from '../lib/validation';
import type { Booking } from '../types';
import { CloseIcon, Spinner } from './Icons';
import { ServicePicker } from './ServicePicker';
import { SlotPicker } from './SlotPicker';
import { TextArea } from './TextArea';
import { TextField } from './TextField';

interface BookingFormProps {
  availability: UseAvailabilityResult;
  onSubmitted: (booking: Booking) => void;
}

export function BookingForm({ availability, onSubmitted }: BookingFormProps) {
  const { draft, errors, submitting, submitError, setField, selectSlot, submit, dismissSubmitError } =
    useBookingForm({ onSubmitted });

  const { days, status, error, reload } = availability;
  const hasErrors = Object.keys(errors).length > 0;
  const selectedService = findService(draft.serviceId);
  const hasSlot = draft.date !== '' && draft.time !== '';

  // Open on the first bookable day so the hour grid is never empty on arrival.
  useEffect(() => {
    if (status !== 'ready' || days.length === 0) return;
    const currentDayStillOpen = days.some((day) => day.date === draft.date);
    if (!currentDayStillOpen) {
      const firstDay = days[0];
      if (firstDay !== undefined) selectSlot(firstDay.date, '');
    }
  }, [days, status, draft.date, selectSlot]);

  return (
    <form className="card booking-form" onSubmit={(event) => void submit(event)} noValidate>
      <div>
        <h2 className="section-title">بيانات الحجز</h2>
        <p className="section-subtitle">الحقول المعلّمة بـ * مطلوبة.</p>
      </div>

      <section className="form-section" aria-labelledby="form-section-patient">
        <h3 className="form-section__title" id="form-section-patient">
          <span className="form-section__index" aria-hidden="true">1</span>
          بياناتك
        </h3>
        <div className="form-grid">
          <TextField
            id="booking-name"
            label="الاسم بالكامل"
            value={draft.name}
            onChange={(value) => setField('name', value)}
            error={errors.name}
            placeholder="مثال: محمد أحمد"
            autoComplete="name"
            maxLength={60}
            required
          />
          <div className="form-grid__pair">
            <TextField
              id="booking-phone"
              label="رقم الموبايل (واتساب)"
              value={draft.phone}
              onChange={(value) => setField('phone', value)}
              error={errors.phone}
              hint="هنبعت تأكيد الحجز على نفس الرقم."
              placeholder="01012345678"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              maxLength={20}
              required
            />
            <TextField
              id="booking-age"
              label="السن"
              value={draft.age}
              onChange={(value) => setField('age', value)}
              error={errors.age}
              placeholder="30"
              type="number"
              inputMode="numeric"
            />
          </div>
        </div>
      </section>

      <section className="form-section" aria-labelledby="form-section-service">
        <h3 className="form-section__title" id="form-section-service">
          <span className="form-section__index" aria-hidden="true">2</span>
          الخدمة
        </h3>
        <ServicePicker
          services={services}
          value={draft.serviceId}
          error={errors.serviceId}
          onChange={(serviceId) => setField('serviceId', serviceId)}
        />
      </section>

      <section className="form-section" aria-labelledby="form-section-slot">
        <h3 className="form-section__title" id="form-section-slot">
          <span className="form-section__index" aria-hidden="true">3</span>
          الموعد
        </h3>
        <SlotPicker
          days={days}
          status={status}
          error={error}
          selectedDate={draft.date}
          selectedTime={draft.time}
          fieldError={errors.slot}
          onSelectDay={(date) => selectSlot(date, '')}
          onSelectTime={(time) => selectSlot(draft.date, time)}
          onRetry={reload}
        />
      </section>

      <section className="form-section" aria-labelledby="form-section-note">
        <h3 className="form-section__title" id="form-section-note">
          <span className="form-section__index" aria-hidden="true">4</span>
          ملاحظات وتأكيد
        </h3>
        <TextArea
          id="booking-note"
          label="ملاحظات للعيادة"
          value={draft.note}
          onChange={(value) => setField('note', value)}
          error={errors.note}
          hint={`${draft.note.length}/${MAX_NOTE_LENGTH} حرف · مثال: عندي حساسية من البنسلين.`}
          maxLength={MAX_NOTE_LENGTH}
          placeholder="أي حاجة تحب الدكتور يعرفها قبل الموعد"
        />

        <div className="consent">
          <input
            id="booking-consent"
            className="consent__input"
            type="checkbox"
            checked={draft.consent}
            aria-invalid={errors.consent !== undefined ? true : undefined}
            aria-describedby={
              errors.consent !== undefined ? 'booking-consent-error' : 'booking-consent-hint'
            }
            onChange={(event) => setField('consent', event.target.checked)}
          />
          <div>
            <label className="consent__label" htmlFor="booking-consent">
              أوافق على حفظ بياناتي واستخدامها للتواصل بخصوص الموعد.
            </label>
            <p className="field__hint" id="booking-consent-hint">
              في نسخة العرض دي البيانات بتتحفظ على جهازك فقط.
            </p>
            {errors.consent !== undefined && (
              <p className="field__error" id="booking-consent-error">
                {errors.consent}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="booking-form__actions">
        {selectedService !== undefined && hasSlot && (
          <div className="review">
            <span className="review__label">ملخص الطلب</span>
            <p className="review__value">
              {selectedService.name} · {formatDateTime(draft.date, draft.time)}
            </p>
          </div>
        )}

        {submitError !== null && (
          <div className="alert" role="alert">
            <p>{submitError}</p>
            <button
              type="button"
              className="alert__close"
              aria-label="إغلاق التنبيه"
              onClick={dismissSubmitError}
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {hasErrors && submitError === null && (
          <p className="form-summary" role="alert">
            فيه حقول محتاجة مراجعة، شوف الرسالة تحت كل حقل.
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner />
              جاري إرسال الطلب…
            </>
          ) : (
            'إرسال طلب الحجز'
          )}
        </button>

        <p className="booking-form__footnote">
          الحجز بيبقى «قيد التأكيد» لحد ما الاستقبال يراجعه ويأكدلك على واتساب.
        </p>
      </div>
    </form>
  );
}
