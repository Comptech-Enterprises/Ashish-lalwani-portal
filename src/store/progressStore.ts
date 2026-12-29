import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Access, Certificate, ProgressMap, Review } from '@/types/domain';

export interface LearnerData {
  /** courseId → lessonId → progress */
  progress: Record<string, ProgressMap>;
  enrollments: Access[];
  certificates: Certificate[];
}

const EMPTY_LEARNER: LearnerData = { progress: {}, enrollments: [], certificates: [] };

interface ProgressState {
  /** Keyed by userId, so two users never share progress. */
  learners: Record<string, LearnerData>;
  /** Reviews written in the app. Shared, because everyone sees them. */
  reviews: Review[];
  updateLearner: (userId: string, update: (data: LearnerData) => LearnerData) => void;
  addReview: (review: Review) => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      learners: {},
      reviews: [],
      updateLearner: (userId, update) =>
        set((state) => ({
          learners: {
            ...state.learners,
            [userId]: update(state.learners[userId] ?? EMPTY_LEARNER),
          },
        })),
      addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),
    }),
    {
      name: 'academy-progress',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export function getLearnerData(userId: string): LearnerData {
  return useProgressStore.getState().learners[userId] ?? EMPTY_LEARNER;
}
