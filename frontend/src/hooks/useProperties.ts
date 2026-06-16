'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PROPERTIES } from '@/lib/mockData';

export interface PropertyOption {
  id: string;
  label: string;
}

const MOCK_OPTIONS: PropertyOption[] = Object.values(PROPERTIES).map((p) => ({
  id: p.key,
  label: p.name,
}));

/**
 * Property list for the dashboard. Tries the real GET /properties; falls back
 * to mock A/B when the API is unreachable (offline dev). `usingMock` lets
 * callers decide whether to fetch real per-property data or use mock.
 */
export function useProperties(): { options: PropertyOption[]; usingMock: boolean } {
  const [options, setOptions] = useState<PropertyOption[]>(MOCK_OPTIONS);
  const [usingMock, setUsingMock] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .listProperties()
      .then((list) => {
        if (!cancelled && list.length > 0) {
          setOptions(list.map((p) => ({ id: p.id, label: p.name })));
          setUsingMock(false);
        }
      })
      .catch(() => {
        /* keep mock fallback */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { options, usingMock };
}
