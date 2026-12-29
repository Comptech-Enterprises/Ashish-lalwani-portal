import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth';

/**
 * Route guard. It only checks that a session cookie exists: without a backend
 * there is nothing to verify it against, so this is not real security.
 */
export function proxy(request: NextRequest) {
  const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const onLoginPage = request.nextUrl.pathname === '/login';

  if (!signedIn && !onLoginPage) return NextResponse.redirect(new URL('/login', request.url));
  if (signedIn && onLoginPage) return NextResponse.redirect(new URL('/dashboard', request.url));
  return NextResponse.next();
}

export const config = {
  // Everything except Next.js internals and the favicon, so videos are guarded too.
  matcher: ['/((?!_next/|icon.svg).*)'],
};
