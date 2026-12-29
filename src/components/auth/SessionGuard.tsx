'use client';

import { useEffect } from 'react';
import { useHydrated } from '@/hooks/useHydrated';
import { logout } from '@/services/userService';
import { useProgressStore } from '@/store/progressStore';
import { useSessionStore } from '@/store/sessionStore';

/**
 * Backs up the route guard on signed-in pages: the cookie can outlive the stored
 * session, and the session or progress can change in another tab.
 */
export function SessionGuard() {
  const hydrated = useHydrated();
  const signedIn = useSessionStore((state) => state.user !== null);

  useEffect(() => {
    if (hydrated && !signedIn) void logout().then(() => window.location.replace('/login'));
  }, [hydrated, signedIn]);

  useEffect(() => {
    const reload = () => {
      void useSessionStore.persist.rehydrate();
      // Otherwise this tab's older copy would overwrite progress saved elsewhere.
      void useProgressStore.persist.rehydrate();
    };
    // `pageshow` covers pages restored by the Back button, `storage` covers other tabs.
    window.addEventListener('pageshow', reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener('pageshow', reload);
      window.removeEventListener('storage', reload);
    };
  }, []);

  return null;
}
