import Link from 'next/link';
import { Award, ArrowRight } from 'lucide-react';

export function CertificateTeaser({ lessonsLeft }: { lessonsLeft: number }) {
  return (
    <Link
      href="/rewards"
      className="group flex items-center gap-4 rounded-card border border-gold-2 bg-bg-2 p-5 transition-colors ease-brand hover:border-gold"
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-deep text-gold">
        <Award aria-hidden className="size-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-2xl font-semibold">Your certificate</span>
        <span className="text-sm text-muted-foreground">
          {lessonsLeft === 0
            ? 'Unlocked. Download it from Rewards.'
            : `${lessonsLeft} ${lessonsLeft === 1 ? 'lesson' : 'lessons'} to go.`}
        </span>
      </span>
      <ArrowRight
        aria-hidden
        className="size-5 shrink-0 text-gold-ink transition-transform group-hover:translate-x-1"
      />
    </Link>
  );
}
