'use client';

import { useCallback, useEffect, useState } from 'react';

const HIDE_AFTER_MS = 2500;

/** Player controls: shown on demand, and hidden again by themselves while playing. */
export function useAutoHide(playing: boolean) {
  const [shown, setShown] = useState(true);
  // Counts interactions, so that each one restarts the countdown.
  const [activity, setActivity] = useState(0);

  const show = useCallback(() => {
    setShown(true);
    setActivity((count) => count + 1);
  }, []);
  const hide = useCallback(() => setShown(false), []);

  useEffect(() => {
    if (!playing || !shown) return;
    const timer = window.setTimeout(hide, HIDE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [playing, shown, activity, hide]);

  return { shown, show, hide };
}
