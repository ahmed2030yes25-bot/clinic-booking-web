const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/** Local calendar day of a `Date`, as `yyyy-mm-dd`. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses `yyyy-mm-dd` as local midnight (never UTC, which can shift the day). */
export function fromIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function weekdayLabel(isoDate: string): string {
  return WEEKDAYS[fromIsoDate(isoDate).getDay()];
}

export function dayNumberLabel(isoDate: string): string {
  return String(fromIsoDate(isoDate).getDate());
}

export function monthLabel(isoDate: string): string {
  return MONTHS[fromIsoDate(isoDate).getMonth()];
}

/** `الخميس 25 ديسمبر` */
export function formatDateLabel(isoDate: string): string {
  return `${weekdayLabel(isoDate)} ${dayNumberLabel(isoDate)} ${monthLabel(isoDate)}`;
}

/** `10:00 ص` / `5:00 م`: the clinic shows 12-hour times, never 24-hour. */
export function formatTimeLabel(time: string): string {
  const [hoursText, minutesText] = time.split(':');
  const hours = Number(hoursText);
  const suffix = hours < 12 ? 'ص' : 'م';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutesText} ${suffix}`;
}

export function formatEgp(amount: number): string {
  return `${amount} ج.م`;
}

/** `الخميس 25 ديسمبر · 10:00 ص` */
export function formatDateTime(isoDate: string, time: string): string {
  return `${formatDateLabel(isoDate)} · ${formatTimeLabel(time)}`;
}

/** Timestamp shown under a booking card, e.g. `25 ديسمبر، 9:30 ص`. */
export function formatCreatedAt(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  return `${dayNumberLabel(toIsoDate(date))} ${monthLabel(toIsoDate(date))}، ${formatTimeLabel(time)}`;
}
