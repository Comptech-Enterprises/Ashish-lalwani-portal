'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, RotateCcw, SkipForward } from 'lucide-react';
import { ProgressRing } from '@/components/course/ProgressRing';
import { Button } from '@/components/ui/button';
import {
  chapterStats,
  courseCounts,
  firstUnfinishedLesson,
  isLastInChapter,
  nextLesson,
} from '@/lib/progress';
import type { CourseDetail, Lesson, ProgressMap } from '@/types/domain';

const COUNTDOWN_SEC = 5;

interface UpNextOverlayProps {
  course: CourseDetail;
  lesson: Lesson;
  progress: ProgressMap;
  onAdvance: (lessonId: string) => void;
  onReplay: () => void;
}

/** Shown over the video when it ends. */
export function UpNextOverlay({
  course,
  lesson,
  progress,
  onAdvance,
  onReplay,
}: UpNextOverlayProps) {
  const [remaining, setRemaining] = useState(COUNTDOWN_SEC);
  const [cancelled, setCancelled] = useState(false);

  const next = nextLesson(course, lesson.lessonId);
  const nextId = next?.lessonId;
  const counting = Boolean(nextId) && !cancelled;

  useEffect(() => {
    if (!counting || !nextId) return;
    if (remaining === 0) {
      onAdvance(nextId);
      return;
    }
    const timer = window.setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [counting, nextId, remaining, onAdvance]);

  const replay = (
    <Button variant="ghost" className="text-white hover:bg-white/15" onClick={onReplay}>
      <RotateCcw /> Replay
    </Button>
  );

  const sectionIndex = course.sections.findIndex((s) => s.sectionId === lesson.sectionId);
  const section = course.sections[sectionIndex];
  const sectionDone =
    isLastInChapter(course, lesson.lessonId) && chapterStats(section, progress).isComplete;
  const { done, total } = courseCounts(course, progress);
  const unfinished = firstUnfinishedLesson(course, progress);

  return (
    <div
      role="dialog"
      aria-label="Lesson finished"
      onKeyDown={(event) => event.key === 'Escape' && setCancelled(true)}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/90 p-4 text-center text-white"
    >
      {next ? (
        <>
          {sectionDone && (
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Check className="size-5 text-gold" /> Section complete: {section.title}
            </p>
          )}
          <div aria-live="polite">
            <p className="eyebrow text-gold">Up next</p>
            <p className="mt-1 font-heading text-2xl font-semibold">
              {sectionDone && `Section ${sectionIndex + 2} — `}
              {next.title}
            </p>
          </div>
          <ProgressRing value={(COUNTDOWN_SEC - remaining) / COUNTDOWN_SEC} size={76}>
            <button
              type="button"
              autoFocus
              onClick={() => onAdvance(next.lessonId)}
              aria-label="Play next lesson now"
              className="cursor-pointer rounded-full p-4 hover:bg-white/15"
            >
              <SkipForward className="size-7 fill-current" />
            </button>
          </ProgressRing>
          {cancelled ? (
            replay
          ) : (
            <Button
              variant="ghost"
              className="text-white hover:bg-white/15"
              onClick={() => setCancelled(true)}
            >
              Cancel
            </Button>
          )}
        </>
      ) : done === total ? (
        <>
          <p className="font-heading text-4xl font-semibold">Course complete!</p>
          <Button asChild size="lg">
            <Link href="/rewards">Claim your certificate</Link>
          </Button>
          {replay}
        </>
      ) : (
        // The last lesson is done, but earlier ones are still open.
        <>
          <p className="font-heading text-2xl font-semibold">That was the last lesson</p>
          <p className="text-sm text-white/70">
            {total - done} still to finish before your certificate unlocks.
          </p>
          {unfinished && (
            <Button onClick={() => onAdvance(unfinished.lessonId)}>Go to unfinished lesson</Button>
          )}
          {replay}
        </>
      )}
    </div>
  );
}
