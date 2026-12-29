import Link from 'next/link';
import { cn } from '@/lib/utils';

/** Monogram and name. `nameClassName` can hide the name where space is short. */
export function Wordmark({
  className,
  nameClassName,
}: {
  className?: string;
  nameClassName?: string;
}) {
  return (
    <Link
      href="/dashboard"
      aria-label="Ashish Academy, go to dashboard"
      className={cn('flex shrink-0 items-center gap-2.5', className)}
    >
      <span
        aria-hidden
        className="flex size-9 rotate-45 items-center justify-center rounded-lg border border-gold bg-gold/15"
      >
        <span className="-rotate-45 font-heading text-xl font-semibold text-gold">A</span>
      </span>
      <span className={cn('font-heading text-2xl font-semibold whitespace-nowrap', nameClassName)}>
        Ashish <em className="text-gold italic">Academy</em>
      </span>
    </Link>
  );
}
