import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PublicUser } from '@/types/domain';

interface SessionState {
  user: PublicUser | null;
  setUser: (user: PublicUser | null) => void;
}

export const useSessionStore = create<SessionState>()(
  persist((set) => ({ user: null, setUser: (user) => set({ user }) }), {
    name: 'academy-session',
    storage: createJSONStorage(() => localStorage),
    // Rehydrated by hand on the client, so server and first client render match.
    skipHydration: true,
  }),
);
