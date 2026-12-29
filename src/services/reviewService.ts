import reviewsSeed from '@/data/seed/reviews.json';
import { hydrateStores } from '@/store/hydration';
import { useProgressStore } from '@/store/progressStore';
import type { Review } from '@/types/domain';
import { requireUser } from './userService';

// GET /courses/{courseId}/reviews
export async function getReviews(courseId: string): Promise<Review[]> {
  await hydrateStores();
  return [...useProgressStore.getState().reviews, ...(reviewsSeed as Review[])]
    .filter((review) => review.courseId === courseId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// POST /courses/{courseId}/reviews
export async function addReview(
  courseId: string,
  rating: number,
  comment: string,
): Promise<Review> {
  const user = await requireUser();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('Rating must be a whole number from 1 to 5.');
  }
  const review: Review = {
    reviewId: crypto.randomUUID(),
    courseId,
    userId: user.userId,
    userName: user.name,
    rating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };
  useProgressStore.getState().addReview(review);
  return review;
}
