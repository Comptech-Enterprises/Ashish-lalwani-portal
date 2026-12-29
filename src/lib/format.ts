export const firstName = (name: string) => name.trim().split(/\s+/)[0];

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

export const formatDate = (isoDate: string) => dateFormat.format(new Date(isoDate));

/** Seconds as `m:ss`. */
export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds) || 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
