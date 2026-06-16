'use client';

import { useEffect, useState } from 'react';
import { checkApiOnline } from '@/lib/api';

export type ApiStatus = 'checking' | 'online' | 'offline';

/**
 * Reports whether the NestJS backend is reachable, so pages can show a visible
 * "offline — showing sample data" banner instead of silently using mock data.
 */
export function useApiStatus(): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let cancelled = false;
    checkApiOnline().then((online) => {
      if (!cancelled) setStatus(online ? 'online' : 'offline');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
