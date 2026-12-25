import { clinic } from '../config/clinic';
import { dayNumberLabel, formatDateLabel, formatTimeLabel, monthLabel, weekdayLabel } from '../lib/format';
import type { DayAvailability } from '../types';

type LoadStatus = 'loading' | 'ready' | 'error';

interface SlotPickerProps {
  days: readonly DayAvailability[];
  status: LoadStatus;
  error: string | null;
  selectedDate: string;
  selectedTime: string;
  fieldError?: string;
  onSelectDay: (date: string) => void;
  onSelectTime: (time: string) => void;
  onRetry: () => void;
}

export function SlotPicker({
  days,
  status,
  error,
  selectedDate,
  selectedTime,
  fieldError,
  onSelectDay,
  onSelectTime,
  onRetry,
}: SlotPickerProps) {
  const selectedDay = days.find((day) => day.date === selectedDate);

  return (
    <fieldset
      className="field"
      id="booking-slot-group"
      tabIndex={-1}
      aria-describedby={fieldError !== undefined ? 'booking-slot-error' : undefined}
    >
      <legend className="field__label">
        اختار اليوم والساعة
        <span className="field__required" aria-hidden="true">
          *
        </span>
      </legend>

      {status === 'loading' && <SlotSkeleton />}

      {status === 'error' && (
        <div className="state state--error" role="alert">
          <p className="state__text">{error ?? 'تعذر تحميل المواعيد.'}</p>
          <button type="button" className="btn btn--ghost btn--small" onClick={onRetry}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {status === 'ready' && days.length === 0 && (
        <p className="state__text">
          مفيش مواعيد متاحة في الأسبوعين الجايين. كلّم العيادة على {clinic.contactPhone}.
        </p>
      )}

      {status === 'ready' && days.length > 0 && (
        <>
          <p className="field__hint">اختار اليوم:</p>
          <div className="day-strip" role="group" aria-label="الأيام المتاحة">
            {days.map((day) => {
              const isSelected = day.date === selectedDate;
              return (
                <button
                  key={day.date}
                  type="button"
                  className={`day${isSelected ? ' day--selected' : ''}`}
                  data-date={day.date}
                  aria-pressed={isSelected}
                  onClick={() => onSelectDay(day.date)}
                >
                  <span className="day__weekday">
                    {day.isToday ? 'النهاردة' : weekdayLabel(day.date)}
                  </span>
                  <span className="day__number">{dayNumberLabel(day.date)}</span>
                  <span className="day__month">{monthLabel(day.date)}</span>
                </button>
              );
            })}
          </div>

          {selectedDay === undefined ? (
            <p className="state__text">اختار يوم من فوق عشان تشوف الساعات المتاحة.</p>
          ) : (
            <>
              <p className="field__hint">
                {formatDateLabel(selectedDay.date)} · اختار الساعة:
              </p>
              <div
                className="slot-grid"
                role="group"
                aria-label={`الأوقات المتاحة يوم ${formatDateLabel(selectedDay.date)}`}
              >
                {selectedDay.slots.map((slot) => {
                  const isSelected = slot.time === selectedTime;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      className={`slot${isSelected ? ' slot--selected' : ''}`}
                      data-time={slot.time}
                      disabled={!slot.available}
                      aria-pressed={isSelected}
                      onClick={() => onSelectTime(slot.time)}
                    >
                      <span className="slot__time">{formatTimeLabel(slot.time)}</span>
                      <span className="slot__state">
                        {!slot.available ? 'محجوز' : isSelected ? 'مختار' : 'متاح'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}

      {fieldError !== undefined && (
        <p className="field__error" id="booking-slot-error">
          {fieldError}
        </p>
      )}
    </fieldset>
  );
}

/** Placeholder while the availability list loads. */
function SlotSkeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        جاري تحميل المواعيد المتاحة…
      </p>
      <div className="slot-skeleton" aria-hidden="true">
        <div className="slot-skeleton__days">
          {[0, 1, 2, 3].map((key) => (
            <span key={key} className="skeleton skeleton--day" />
          ))}
        </div>
        <div className="slot-skeleton__grid">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
            <span key={key} className="skeleton skeleton--slot" />
          ))}
        </div>
      </div>
    </>
  );
}
