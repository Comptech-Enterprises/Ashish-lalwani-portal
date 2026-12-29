import { applyProgressEvent, orderedLessons } from '@/lib/progress';
import { getLearnerData, useProgressStore } from '@/store/progressStore';
import type { ProgressEvent, ProgressMap } from '@/types/domain';
import { getCourse } from './courseService';
import { requireUser } from './userService';

function saveCourseProgress(userId: string, courseId: string, map: ProgressMap): void {
  useProgressStore.getState().updateLearner(userId, (data) => ({
    ...data,
    progress: { ...data.progress, [courseId]: map },
  }));
}

// POST /progress/events (batched)
export async function postProgressEvents(events: ProgressEvent[]): Promise<void> {
  const { userId } = await requireUser();
  const now = new Date().toISOString();

  for (const event of events) {
    const map = getLearnerData(userId).progress[event.courseId] ?? {};
    const next = applyProgressEvent(map[event.lessonId], event, userId, now);
    if (next) saveCourseProgress(userId, event.courseId, { ...map, [event.lessonId]: next });
  }
}

// GET /me/courses/{courseId}/progress
export async function getCourseProgress(courseId: string): Promise<ProgressMap> {
  const { userId } = await requireUser();
  return getLearnerData(userId).progress[courseId] ?? {};
}

// PUT /me/courses/{courseId}/lessons/{lessonId}/completion
export async function setLessonCompleted(courseId: string, lessonId: string): Promise<void> {
  const { userId } = await requireUser();
  const course = await getCourse(courseId);
  const lesson = course && orderedLessons(course).find((l) => l.lessonId === lessonId);
  if (!lesson) throw new Error(`Unknown lesson: ${lessonId}`);

  const map = getLearnerData(userId).progress[courseId] ?? {};
  const previous = map[lessonId] ?? {
    userId,
    courseId,
    lessonId,
    durationSec: lesson.durationSec,
    maxPositionSec: 0,
    lastPositionSec: 0,
  };
  saveCourseProgress(userId, courseId, {
    ...map,
    [lessonId]: { ...previous, completed: true, updatedAt: new Date().toISOString() },
  });
}

// DELETE /me/courses/{courseId}/progress (development only)
export async function resetProgress(courseId: string): Promise<void> {
  const { userId } = await requireUser();
  useProgressStore.getState().updateLearner(userId, (data) => {
    const progress = { ...data.progress };
    delete progress[courseId];
    return {
      ...data,
      progress,
      certificates: data.certificates.filter((c) => c.courseId !== courseId),
    };
  });
}
