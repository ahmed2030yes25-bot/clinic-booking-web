import { useCallback, useEffect, useRef, useState } from 'react';
import { cancelBooking, listBookings } from '../lib/api';
import { storageKey } from '../lib/storage';
import type { Booking } from '../types';

type LoadStatus = 'loading' | 'ready' | 'error';

export interface UseBookingsResult {
  bookings: Booking[];
  status: LoadStatus;
  error: string | null;
  reload: () => void;
  cancel: (bookingId: string) => Promise<void>;
  cancellingId: string | null;
}

const STORAGE_EVENT_KEY = storageKey('bookings.v1');

/**
 * Reads the patient's bookings back from storage, and keeps them in sync with
 * other tabs through the `storage` event.
 */
export function useBookings(): UseBookingsResult {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async (): Promise<void> => {
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    setStatus('loading');
    setError(null);

    try {
      const next = await listBookings();
      if (requestId.current !== currentRequest) return;
      setBookings(next);
      setStatus('ready');
    } catch {
      if (requestId.current !== currentRequest) return;
      setError('تعذر تحميل حجوزاتك. حاول تاني.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    function handleStorage(event: StorageEvent): void {
      if (event.key === STORAGE_EVENT_KEY) void load();
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [load]);

  const cancel = useCallback(async (bookingId: string): Promise<void> => {
    setCancellingId(bookingId);
    try {
      const next = await cancelBooking(bookingId);
      setBookings(next);
    } finally {
      setCancellingId(null);
    }
  }, []);

  const reload = useCallback((): void => {
    void load();
  }, [load]);

  return { bookings, status, error, reload, cancel, cancellingId };
}
