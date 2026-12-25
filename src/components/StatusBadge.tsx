import type { BookingStatus } from '../types';

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'قيد التأكيد',
  confirmed: 'مؤكد',
  cancelled: 'ملغي',
};

interface StatusBadgeProps {
  status: BookingStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`badge badge--${status}`}>{STATUS_LABELS[status]}</span>;
}
