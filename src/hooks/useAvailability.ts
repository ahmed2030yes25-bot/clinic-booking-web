import { useCallback, useEffect, useRef, useState } from 'react';
import { getSchedule } from '../lib/api';
import type { DayAvailability } from '../types';

type LoadStatus = 'loading' | 'ready' | 'error';

export interface UseAvailabilityResult {
  days: DayAvailability[];
  status: LoadStatus;
  error: string | null;
  reload: () => void;
}

/** Loads the generated availability list and exposes a retry. */
export function useAvailability(): UseAvailabilityResult {
  const [days, setDays] = useState<DayAvailability[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async (): Promise<void> => {
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    setStatus('loading');
    setError(null);

    try {
      const next = await getSchedule();
      if (requestId.current !== currentRequest) return;
      setDays(next);
      setStatus('ready');
    } catch {
      if (requestId.current !== currentRequest) return;
      setError('تعذر تحميل المواعيد المتاحة. حاول تاني.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const reload = useCallback((): void => {
    void load();
  }, [load]);

  return { days, status, error, reload };
}
