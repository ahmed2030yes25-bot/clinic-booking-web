import { useEffect, useRef } from 'react';
import { clinic, findService } from '../config/clinic';
import { formatDateTime, formatEgp } from '../lib/format';
import type { Booking } from '../types';
import { CheckIcon } from './Icons';
import { StatusBadge } from './StatusBadge';

interface ConfirmationCardProps {
  booking: Booking;
  onNewBooking: () => void;
  onViewBookings: () => void;
}

export function ConfirmationCard({ booking, onNewBooking, onViewBookings }: ConfirmationCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const service = findService(booking.serviceId);

  // Move focus to the result so screen-reader users hear it immediately.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="card confirmation" aria-labelledby="confirmation-title">
      <div className="confirmation__icon" aria-hidden="true">
        <CheckIcon />
      </div>

      <h2 className="confirmation__title" id="confirmation-title" ref={headingRef} tabIndex={-1}>
        تم استلام طلب الحجز
      </h2>
      <p className="confirmation__subtitle">
        الاستقبال هيراجع الطلب ويأكدلك على واتساب على الرقم{' '}
        <span dir="ltr">{booking.phone}</span>.
      </p>

      <p className="confirmation__reference-label">رقم الحجز</p>
      <p className="confirmation__reference" dir="ltr">
        {booking.reference}
      </p>

      <dl className="summary">
        <div className="summary__row">
          <dt>الخدمة</dt>
          <dd>
            {service !== undefined
              ? `${service.name} · ${formatEgp(service.priceEgp)}`
              : 'خدمة'}
          </dd>
        </div>
        <div className="summary__row">
          <dt>الموعد</dt>
          <dd>{formatDateTime(booking.date, booking.time)}</dd>
        </div>
        <div className="summary__row">
          <dt>الاسم</dt>
          <dd>{booking.name}</dd>
        </div>
        {booking.age !== null && (
          <div className="summary__row">
            <dt>السن</dt>
            <dd>{booking.age} سنة</dd>
          </div>
        )}
        <div className="summary__row">
          <dt>الحالة</dt>
          <dd>
            <StatusBadge status={booking.status} />
          </dd>
        </div>
        {booking.note !== '' && (
          <div className="summary__row">
            <dt>ملاحظات</dt>
            <dd>{booking.note}</dd>
          </div>
        )}
      </dl>

      <div className="confirmation__actions">
        <button type="button" className="btn btn--primary" onClick={onNewBooking}>
          حجز موعد تاني
        </button>
        <button type="button" className="btn btn--ghost" onClick={onViewBookings}>
          شوف حجوزاتي
        </button>
      </div>

      <p className="confirmation__note">
        لو محتاج تغيّر الموعد أو تلغيه، كلّمنا على{' '}
        <span dir="ltr">{clinic.contactPhone}</span> واذكر رقم الحجز.
      </p>
    </section>
  );
}
