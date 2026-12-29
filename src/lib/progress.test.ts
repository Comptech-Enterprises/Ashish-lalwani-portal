import { describe, expect, it } from 'vitest';
import courseSeed from '@/data/seed/course.json';
import type { Course, Progress, ProgressMap } from '@/types/domain';
import {
  applyProgressEvent,
  chapterStats,
  combineStats,
  coursePercent,
  firstUnfinishedLesson,
  isLastInChapter,
  isLastInCourse,
  isLessonComplete,
  nextLesson,
  orderedLessons,
  prevLesson,
  resumePosition,
} from './progress';

const course = courseSeed.course as Course;

function progress(overrides: Partial<Progress> = {}): Progress {
  return {
    userId: 'u1',
    courseId: 'onboarding',
    lessonId: 'l1',
    durationSec: 100,
    maxPositionSec: 0,
    lastPositionSec: 0,
    completed: false,
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function completed(...lessonIds: string[]): ProgressMap {
  return Object.fromEntries(
    lessonIds.map((lessonId) => [lessonId, progress({ lessonId, completed: true })]),
  );
}

const allIds = orderedLessons(course).map((l) => l.lessonId);

describe('seed course', () => {
  it('has 4 sections and 14 lessons', () => {
    expect(course.sections).toHaveLength(4);
    expect(allIds).toHaveLength(14);
  });
});

describe('isLessonComplete', () => {
  it('is false with no progress or below 90%', () => {
    expect(isLessonComplete(undefined)).toBe(false);
    expect(isLessonComplete(progress({ maxPositionSec: 89.9 }))).toBe(false);
  });
  it('is true from 90%, or when marked complete', () => {
    expect(isLessonComplete(progress({ maxPositionSec: 90 }))).toBe(true);
    expect(isLessonComplete(progress({ completed: true }))).toBe(true);
  });
  it('ignores a record with no duration', () => {
    expect(isLessonComplete(progress({ durationSec: 0 }))).toBe(false);
  });
});

describe('chapterStats', () => {
  it('counts completed lessons and total minutes', () => {
    expect(chapterStats(course.sections[0], completed('l1', 'l2'))).toEqual({
      done: 2,
      total: 3,
      totalMinutes: 12,
      isComplete: false,
    });
    expect(chapterStats(course.sections[0], completed('l1', 'l2', 'l3')).isComplete).toBe(true);
  });
});

describe('coursePercent', () => {
  it('is completed ÷ total, rounded', () => {
    expect(coursePercent(course, {})).toBe(0);
    expect(coursePercent(course, completed('l1'))).toBe(7);
    expect(coursePercent(course, completed(...allIds.slice(0, 13)))).toBe(93);
    expect(coursePercent(course, completed(...allIds))).toBe(100);
  });
  it('is 0 for a course with no lessons', () => {
    expect(coursePercent({ ...course, sections: [] }, {})).toBe(0);
  });
});

describe('navigation', () => {
  it('moves across section boundaries', () => {
    expect(nextLesson(course, 'l3')?.lessonId).toBe('l4');
    expect(prevLesson(course, 'l4')?.lessonId).toBe('l3');
  });
  it('returns null at the ends and for unknown ids', () => {
    expect(prevLesson(course, 'l1')).toBeNull();
    expect(nextLesson(course, 'l14')).toBeNull();
    expect(nextLesson(course, 'nope')).toBeNull();
  });
  it('finds the first unfinished lesson, or lesson 1 when all are done', () => {
    expect(firstUnfinishedLesson(course, completed('l1', 'l3'))?.lessonId).toBe('l2');
    expect(firstUnfinishedLesson(course, completed(...allIds))?.lessonId).toBe('l1');
  });
  it('knows the last lesson of a chapter and of the course', () => {
    expect(isLastInChapter(course, 'l3')).toBe(true);
    expect(isLastInChapter(course, 'l4')).toBe(false);
    expect(isLastInCourse(course, 'l14')).toBe(true);
    expect(isLastInCourse(course, 'l3')).toBe(false);
  });
});

describe('resumePosition', () => {
  it('resumes below 95% and restarts from 95%', () => {
    expect(resumePosition(undefined)).toBe(0);
    expect(resumePosition(progress({ lastPositionSec: 42 }))).toBe(42);
    expect(resumePosition(progress({ lastPositionSec: 95 }))).toBe(0);
  });
});

describe('applyProgressEvent', () => {
  const event = { courseId: 'onboarding', lessonId: 'l1', positionSec: 30, durationSec: 100 };
  const apply = (previous: Progress | undefined, positionSec: number, durationSec = 100) =>
    applyProgressEvent(previous, { ...event, positionSec, durationSec }, 'u1', 'now');

  it('keeps the latest position and the furthest position', () => {
    const next = apply(apply(undefined, 60), 20);
    expect(next).toMatchObject({ lastPositionSec: 20, maxPositionSec: 60, completed: false });
  });
  it('completes at 90% and stays complete after seeking back', () => {
    const next = apply(apply(undefined, 90), 5);
    expect(next?.completed).toBe(true);
  });
  it('ignores events without a real duration', () => {
    expect(apply(undefined, 10, Number.NaN)).toBeUndefined();
    const previous = progress({ maxPositionSec: 10 });
    expect(apply(previous, 50, 0)).toBe(previous);
  });
  it('clamps the position to the video length', () => {
    expect(apply(undefined, 500)?.lastPositionSec).toBe(100);
  });
});

describe('combineStats', () => {
  it('adds new ratings to the seeded average', () => {
    const base = { courseId: 'onboarding', avgRating: 4, ratingCount: 3 };
    expect(combineStats(base, [])).toEqual(base);
    expect(combineStats(base, [2])).toEqual({ ...base, avgRating: 3.5, ratingCount: 4 });
  });
});
