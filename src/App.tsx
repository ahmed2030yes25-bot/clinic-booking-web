import { useCallback, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import type { View } from './components/AppHeader';
import { BookingForm } from './components/BookingForm';
import { ConfirmationCard } from './components/ConfirmationCard';
import { MyBookings } from './components/MyBookings';
import { clinic } from './config/clinic';
import { useAvailability } from './hooks/useAvailability';
import { useBookings } from './hooks/useBookings';
import type { Booking } from './types';

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export default function App() {
  const [view, setView] = useState<View>('book');
  const [confirmation, setConfirmation] = useState<Booking | null>(null);
  const availability = useAvailability();
  const { bookings, status, error, reload, cancel, cancellingId } = useBookings();

  const activeBookingCount = bookings.filter((booking) => booking.status !== 'cancelled').length;
  const reloadAvailability = availability.reload;

  const handleSubmitted = useCallback(
    (booking: Booking) => {
      setConfirmation(booking);
      reloadAvailability();
      reload();
      scrollToTop();
    },
    [reload, reloadAvailability],
  );

  const handleChangeView = useCallback((nextView: View) => {
    if (nextView === 'book') setConfirmation(null);
    setView(nextView);
    scrollToTop();
  }, []);

  const handleNewBooking = useCallback(() => {
    setConfirmation(null);
    setView('book');
    scrollToTop();
  }, []);

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>

      <AppHeader
        activeView={view}
        bookingCount={activeBookingCount}
        onChangeView={handleChangeView}
      />

      <main className="app-main" id="main">
        {view === 'book' &&
          (confirmation !== null ? (
            <ConfirmationCard
              booking={confirmation}
              onNewBooking={handleNewBooking}
              onViewBookings={() => handleChangeView('bookings')}
            />
          ) : (
            <div className="view">
              <section className="hero">
                <p className="hero__eyebrow">حجز في دقيقة، من غير مكالمات</p>
                <h1 className="hero__title">احجز موعدك أونلاين</h1>
                <p className="hero__text">
                  اختار الخدمة واليوم والساعة، وسيب الباقي علينا. الاستقبال بيراجع الطلب
                  ويأكدلك على واتساب.
                </p>
                <ul className="hero__points">
                  <li>متاح 24 ساعة</li>
                  <li>تأكيد من الاستقبال على واتساب</li>
                  <li>من غير تحميل تطبيق</li>
                </ul>
              </section>

              <p className="demo-note">
                <strong>نسخة عرض:</strong> البيانات بتتحفظ على جهازك فقط، ومفيش إرسال حقيقي
                ولا رسائل واتساب.
              </p>

              <BookingForm availability={availability} onSubmitted={handleSubmitted} />
            </div>
          ))}

        {view === 'bookings' && (
          <MyBookings
            bookings={bookings}
            status={status}
            error={error}
            cancellingId={cancellingId}
            onRetry={reload}
            onCancel={(bookingId) => void cancel(bookingId)}
            onNewBooking={handleNewBooking}
          />
        )}
      </main>

      <footer className="site-footer">
        <p className="site-footer__brand">
          {clinic.name} · {clinic.address}
        </p>
        <p>نسخة عرض مبنية بـ React وTypeScript · البيانات محفوظة محلياً على جهازك.</p>
      </footer>
    </div>
  );
}
