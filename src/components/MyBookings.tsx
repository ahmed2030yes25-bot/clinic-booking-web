import { useState } from 'react';
import { findService } from '../config/clinic';
import { formatCreatedAt, formatDateTime } from '../lib/format';
import type { Booking } from '../types';
import { CalendarIcon } from './Icons';
import { StatusBadge } from './StatusBadge';

type LoadStatus = 'loading' | 'ready' | 'error';

interface MyBookingsProps {
  bookings: readonly Booking[];
  status: LoadStatus;
  error: string | null;
  cancellingId: string | null;
  onRetry: () => void;
  onCancel: (bookingId: string) => void;
  onNewBooking: () => void;
}

export function MyBookings({
  bookings,
  status,
  error,
  cancellingId,
  onRetry,
  onCancel,
  onNewBooking,
}: MyBookingsProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  return (
    <section className="bookings" aria-labelledby="bookings-title">
      <div className="bookings__head">
        <h2 className="bookings__title" id="bookings-title">
          حجوزاتي
        </h2>
        <button type="button" className="btn btn--primary btn--small" onClick={onNewBooking}>
          حجز موعد جديد
        </button>
      </div>

      {status === 'loading' && (
        <p className="state__text" role="status">
          جاري تحميل حجوزاتك…
        </p>
      )}

      {status === 'error' && (
        <div className="state state--error" role="alert">
          <p className="state__text">{error ?? 'تعذر تحميل حجوزاتك.'}</p>
          <button type="button" className="btn btn--ghost btn--small" onClick={onRetry}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {status === 'ready' && bookings.length === 0 && (
        <div className="card state">
          <span className="state__icon" aria-hidden="true">
            <CalendarIcon />
          </span>
          <p className="state__title">مفيش حجوزات محفوظة على الجهاز ده</p>
          <p className="state__text">
            لما تحجز موعد، هيظهر هنا مع رقم الحجز وحالته، وتقدر تلغيه لو احتجت.
          </p>
          <button type="button" className="btn btn--primary" onClick={onNewBooking}>
            احجز موعد
          </button>
        </div>
      )}

      {status === 'ready' &&
        bookings.map((booking) => {
          const service = findService(booking.serviceId);
          const isConfirming = confirmingId === booking.id;
          const isCancelling = cancellingId === booking.id;

          return (
            <article
              key={booking.id}
              className={`card booking-card${booking.status === 'cancelled' ? ' booking-card--cancelled' : ''}`}
            >
              <div className="booking-card__head">
                <span className="booking-card__ref" dir="ltr">
                  {booking.reference}
                </span>
                <StatusBadge status={booking.status} />
              </div>

              <h3 className="booking-card__service">{service?.name ?? 'خدمة'}</h3>

              <p className="booking-card__meta">
                <span>{formatDateTime(booking.date, booking.time)}</span>
                <span>{booking.name}</span>
                <span dir="ltr">{booking.phone}</span>
              </p>

              {booking.note !== '' && <p className="booking-card__note">{booking.note}</p>}

              <div className="booking-card__foot">
                <span className="booking-card__created">اتحجز في {formatCreatedAt(booking.createdAt)}</span>

                {booking.status !== 'cancelled' &&
                  (isConfirming ? (
                    <div className="confirm-cancel">
                      <span>تلغي الحجز؟</span>
                      <button
                        type="button"
                        className="btn btn--danger btn--small"
                        disabled={isCancelling}
                        onClick={() => {
                          onCancel(booking.id);
                          setConfirmingId(null);
                        }}
                      >
                        {isCancelling ? 'جاري الإلغاء…' : 'أيوه، الغي'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--small"
                        onClick={() => setConfirmingId(null)}
                      >
                        رجوع
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--ghost btn--small"
                      onClick={() => setConfirmingId(booking.id)}
                    >
                      إلغاء الحجز
                    </button>
                  ))}
              </div>
            </article>
          );
        })}

      {status === 'ready' && bookings.length > 0 && (
        <p className="bookings__footnote">
          الحجز بيفضل «قيد التأكيد» لحد ما الاستقبال يأكده على واتساب.
        </p>
      )}
    </section>
  );
}
