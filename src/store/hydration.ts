import { useProgressStore } from './progressStore';
import { useSessionStore } from './sessionStore';

/** Loads both stores from localStorage once. Safe to call repeatedly; client only. */
export async function hydrateStores(): Promise<void> {
  if (!useSessionStore.persist.hasHydrated()) await useSessionStore.persist.rehydrate();
  if (!useProgressStore.persist.hasHydrated()) await useProgressStore.persist.rehydrate();
}
