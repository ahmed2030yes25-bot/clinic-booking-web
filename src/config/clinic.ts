import type { Service } from '../types';

/**
 * Demo clinic settings. In the real desktop product these values are stored per
 * clinic in the app's settings screen; here they are static so the page runs
 * anywhere without a backend.
 */
export const clinic = {
  name: 'عيادة النخيل',
  tagline: 'حجز المواعيد أونلاين',
  address: 'الإسكندرية، مصر',
  contactPhone: '0100 000 0000',
  /** First bookable hour (24-hour clock). */
  openHour: 10,
  /** The clinic stops taking new starts at this hour. */
  closeHour: 17,
  /** How many days ahead the availability list covers. */
  daysAhead: 14,
  /** Friday (JavaScript `Date#getDay()` numbering). */
  closedWeekday: 5,
  /** A slot must start at least this long from now. */
  minLeadMinutes: 60,
} as const;

export const services: readonly Service[] = [
  {
    id: 'new-visit',
    name: 'كشف جديد',
    description: 'فحص أول مع الطبيب وتحديد خطة العلاج',
    durationMinutes: 30,
    priceEgp: 300,
  },
  {
    id: 'follow-up',
    name: 'متابعة',
    description: 'مراجعة نتيجة أو متابعة خطة العلاج',
    durationMinutes: 20,
    priceEgp: 150,
  },
  {
    id: 'quick-consult',
    name: 'استشارة سريعة',
    description: 'سؤال أو مراجعة نتيجة بدون فحص',
    durationMinutes: 15,
    priceEgp: 200,
  },
  {
    id: 'vaccination',
    name: 'تطعيم',
    description: 'تطعيم أو جرعة حسب الجدول',
    durationMinutes: 10,
    priceEgp: 100,
  },
];

export function findService(serviceId: string): Service | undefined {
  return services.find((service) => service.id === serviceId);
}
