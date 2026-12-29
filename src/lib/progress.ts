/** Pure progress calculations. No React, storage or network access in here. */
import type {
  Course,
  CourseStats,
  Lesson,
  Progress,
  ProgressEvent,
  ProgressMap,
  Section,
} from '@/types/domain';

/** Share of the video that must be watched for a lesson to count as complete. */
export const COMPLETE_AT = 0.9;
/** From this share onwards, a lesson restarts from the beginning instead of resuming. */
export const RESTART_AT = 0.95;

export function isLessonComplete(progress: Progress | undefined): boolean {
  if (!progress) return false;
  if (progress.completed) return true;
  return progress.durationSec > 0 && progress.maxPositionSec >= progress.durationSec * COMPLETE_AT;
}

const byPosition = <T extends { position: number }>(items: T[]) =>
  [...items].sort((a, b) => a.position - b.position);

/** All lessons of a course in playing order. */
export function orderedLessons(course: Course): Lesson[] {
  return byPosition(course.sections).flatMap((section) => byPosition(section.lessons));
}

function countDone(lessons: Lesson[], progress: ProgressMap): number {
  return lessons.filter((lesson) => isLessonComplete(progress[lesson.lessonId])).length;
}

export function chapterStats(section: Section, progress: ProgressMap) {
  const total = section.lessons.length;
  const done = countDone(section.lessons, progress);
  const seconds = section.lessons.reduce((sum, lesson) => sum + lesson.durationSec, 0);
  return {
    done,
    total,
    totalMinutes: Math.round(seconds / 60),
    isComplete: total > 0 && done === total,
  };
}

export function courseCounts(course: Course, progress: ProgressMap) {
  const lessons = orderedLessons(course);
  return { done: countDone(lessons, progress), total: lessons.length };
}

export function coursePercent(course: Course, progress: ProgressMap): number {
  const { done, total } = courseCounts(course, progress);
  if (total === 0) return 0;
  const percent = Math.round((done / total) * 100);
  // Rounding must never show 100% while a lesson is still open.
  return done < total ? Math.min(percent, 99) : percent;
}

function lessonAt(course: Course, lessonId: string, offset: number): Lesson | null {
  const lessons = orderedLessons(course);
  const index = lessons.findIndex((lesson) => lesson.lessonId === lessonId);
  return index === -1 ? null : (lessons[index + offset] ?? null);
}

export const nextLesson = (course: Course, lessonId: string) => lessonAt(course, lessonId, 1);
export const prevLesson = (course: Course, lessonId: string) => lessonAt(course, lessonId, -1);

/** The first lesson not yet complete, or lesson 1 when everything is done. */
export function firstUnfinishedLesson(course: Course, progress: ProgressMap): Lesson | null {
  const lessons = orderedLessons(course);
  return (
    lessons.find((lesson) => !isLessonComplete(progress[lesson.lessonId])) ?? lessons[0] ?? null
  );
}

export function isLastInChapter(course: Course, lessonId: string): boolean {
  return course.sections.some(
    (section) => byPosition(section.lessons).at(-1)?.lessonId === lessonId,
  );
}

export function isLastInCourse(course: Course, lessonId: string): boolean {
  return orderedLessons(course).at(-1)?.lessonId === lessonId;
}

export function resumePosition(progress: Progress | undefined): number {
  if (!progress || progress.durationSec <= 0) return 0;
  return progress.lastPositionSec >= progress.durationSec * RESTART_AT
    ? 0
    : progress.lastPositionSec;
}

/** Folds one playback event into the stored progress of a lesson. */
export function applyProgressEvent(
  previous: Progress | undefined,
  event: ProgressEvent,
  userId: string,
  now: string,
): Progress | undefined {
  // Without a real duration (metadata not loaded yet) the event carries no information.
  if (!Number.isFinite(event.durationSec) || event.durationSec <= 0) return previous;

  const position = Math.min(Math.max(event.positionSec || 0, 0), event.durationSec);
  const next: Progress = {
    userId,
    courseId: event.courseId,
    lessonId: event.lessonId,
    durationSec: event.durationSec,
    maxPositionSec: Math.max(previous?.maxPositionSec ?? 0, position),
    lastPositionSec: position,
    completed: previous?.completed ?? false,
    updatedAt: now,
  };
  // Once complete, a lesson stays complete.
  next.completed = isLessonComplete(next);
  return next;
}

/** Adds reviews written in the app to the seeded rating figures. */
export function combineStats(base: CourseStats, addedRatings: number[]): CourseStats {
  const ratingCount = base.ratingCount + addedRatings.length;
  if (ratingCount === 0) return { ...base, ratingCount };
  const sum = base.avgRating * base.ratingCount + addedRatings.reduce((a, b) => a + b, 0);
  return { courseId: base.courseId, avgRating: sum / ratingCount, ratingCount };
}
