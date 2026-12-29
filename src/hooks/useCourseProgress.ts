'use client';

import { useProgressStore } from '@/store/progressStore';
import { useSessionStore } from '@/store/sessionStore';
import type { ProgressMap } from '@/types/domain';

// One shared object, so the selector result stays stable when there is no progress.
const NO_PROGRESS: ProgressMap = {};

/** The signed-in user's progress in a course. Updates as soon as it changes. */
export function useCourseProgress(courseId: string): ProgressMap {
  const userId = useSessionStore((state) => state.user?.userId);
  return useProgressStore(
    (state) => (userId && state.learners[userId]?.progress[courseId]) || NO_PROGRESS,
  );
}
