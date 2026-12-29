'use client';

import { useEffect, useState } from 'react';
import { hydrateStores } from '@/store/hydration';

/** False on the server and first client render; true once saved state has loaded. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    void hydrateStores().then(() => setHydrated(true));
  }, []);
  return hydrated;
}
