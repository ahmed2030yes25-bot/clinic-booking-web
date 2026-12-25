import { clinic } from '../config/clinic';
import { LogoMark } from './Icons';

export type View = 'book' | 'bookings';

interface AppHeaderProps {
  activeView: View;
  bookingCount: number;
  onChangeView: (view: View) => void;
}

export function AppHeader({ activeView, bookingCount, onChangeView }: AppHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="brand">
          <span className="brand__mark">
            <LogoMark />
          </span>
          <span className="brand__text">
            <span className="brand__name">{clinic.name}</span>
            <span className="brand__tagline">{clinic.tagline}</span>
          </span>
        </div>

        <nav className="tabs" aria-label="أقسام الصفحة">
          <button
            type="button"
            className={`tab${activeView === 'book' ? ' tab--active' : ''}`}
            aria-current={activeView === 'book' ? 'page' : undefined}
            onClick={() => onChangeView('book')}
          >
            حجز موعد
          </button>
          <button
            type="button"
            className={`tab${activeView === 'bookings' ? ' tab--active' : ''}`}
            aria-current={activeView === 'bookings' ? 'page' : undefined}
            onClick={() => onChangeView('bookings')}
          >
            حجوزاتي
            {bookingCount > 0 && <span className="tab__count">{bookingCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
