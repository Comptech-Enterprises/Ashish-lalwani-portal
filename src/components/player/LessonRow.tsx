import Link from 'next/link';
import { Check, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Lesson } from '@/types/domain';

interface LessonRowProps {
  lesson: Lesson;
  /** Position within the whole course, from 1. */
  number: number;
  href: string;
  current: boolean;
  done: boolean;
  onComplete: () => void;
}

export function LessonRow({ lesson, number, href, current, done, onComplete }: LessonRowProps) {
  return (
    <li
      className={cn(
        'mx-2 my-1 flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-colors ease-brand',
        current ? 'border-gold bg-bg-2 shadow-card' : 'hover:bg-bg',
      )}
    >
      {/* A completed lesson stays completed, so ticking is one-way. */}
      <span className="relative flex size-6 shrink-0">
        <input
          type="checkbox"
          checked={done}
          onChange={() => !done && onComplete()}
          aria-label={done ? `${lesson.title}: completed` : `Mark "${lesson.title}" complete`}
          className="peer size-6 cursor-pointer appearance-none rounded-full border-2 border-gold-2 checked:border-gold checked:bg-gold"
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute inset-1 size-4 text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      <Link href={href} aria-current={current ? 'page' : undefined} className="min-w-0 flex-1">
        <span className={cn('block text-sm', current && 'font-semibold')}>
          {number}. {lesson.title}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <Play className="size-3" /> {Math.round(lesson.durationSec / 60)}min
        </span>
      </Link>
    </li>
  );
}
