export const SESSION_COOKIE = 'session';
const ONE_WEEK_SEC = 60 * 60 * 24 * 7;

function writeSessionCookie(value: string, maxAgeSec: number): void {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `${SESSION_COOKIE}=${value}; path=/; max-age=${maxAgeSec}; samesite=lax${secure}`;
}

/** Demo session marker read by the route guard. A real backend would set an HttpOnly cookie. */
export const setSessionCookie = (userId: string) =>
  writeSessionCookie(encodeURIComponent(userId), ONE_WEEK_SEC);

export const clearSessionCookie = () => writeSessionCookie('', 0);
