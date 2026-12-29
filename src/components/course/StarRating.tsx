import { Star } from 'lucide-react';

const STARS = [1, 2, 3, 4, 5];

function StarRow({ className }: { className: string }) {
  return (
    <span className="flex">
      {STARS.map((star) => (
        <Star key={star} className={`size-3.5 shrink-0 ${className}`} />
      ))}
    </span>
  );
}

/** Read-only stars, filled to the exact rating. */
export function StarRating({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`Rated ${rating.toFixed(1)} out of 5`} className="relative flex">
      <StarRow className="text-gold-2" />
      <span
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${(rating / 5) * 100}%` }}
      >
        <StarRow className="fill-gold text-gold" />
      </span>
    </span>
  );
}
