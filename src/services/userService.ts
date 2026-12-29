import usersSeed from '@/data/seed/users.json';
import { clearSessionCookie, setSessionCookie } from '@/lib/auth';
import { hydrateStores } from '@/store/hydration';
import { useSessionStore } from '@/store/sessionStore';
import type { PublicUser, User } from '@/types/domain';

const users = usersSeed as User[];

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Email or password is incorrect.');
    this.name = 'InvalidCredentialsError';
  }
}

function toPublicUser(user: User): PublicUser {
  const { userId, name, email, employeeId, department, designation, status } = user;
  return { userId, name, email, employeeId, department, designation, status };
}

// POST /auth/login
export async function login(email: string, password: string): Promise<PublicUser> {
  await hydrateStores();
  const match = users.find(
    (user) =>
      user.email.toLowerCase() === email.trim().toLowerCase() &&
      user.passwordHash === password &&
      user.status === 'ACTIVE',
  );
  if (!match) throw new InvalidCredentialsError();

  const user = toPublicUser(match);
  useSessionStore.getState().setUser(user);
  setSessionCookie(user.userId);
  return user;
}

/** For the other services. A real API reads the user from the session cookie instead. */
export async function requireUser(): Promise<PublicUser> {
  const user = await getMe();
  if (!user) throw new Error('Not signed in');
  return user;
}

// GET /me
export async function getMe(): Promise<PublicUser | null> {
  await hydrateStores();
  return useSessionStore.getState().user;
}

// POST /auth/logout
export async function logout(): Promise<void> {
  await hydrateStores();
  useSessionStore.getState().setUser(null);
  clearSessionCookie();
}
