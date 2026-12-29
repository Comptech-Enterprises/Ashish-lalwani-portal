'use client';

import { useEffect, useState } from 'react';
import { StarRating } from '@/components/course/StarRating';
import { formatDate } from '@/lib/format';
import { getCourse } from '@/services/courseService';
import { getReviews } from '@/services/reviewService';
import { useProgressStore } from '@/store/progressStore';
import type { CourseStats, Review } from '@/types/domain';
import { ReviewForm } from './ReviewForm';

export function ReviewsTab({ courseId }: { courseId: string }) {
  const addedReviews = useProgressStore((state) => state.reviews);
  const [data, setData] = useState<{ reviews: Review[]; stats: CourseStats } | null>();

  useEffect(() => {
    let active = true;
    Promise.all([getReviews(courseId), getCourse(courseId)])
      .then(([reviews, course]) => course && { reviews, stats: course.stats })
      .catch(() => null)
      .then((result) => active && setData(result));
    return () => {
      active = false;
    };
    // `addedReviews` is listed so that a new review shows up straight away.
  }, [courseId, addedReviews]);

  if (data === undefined) return <p role="status">Loading reviews…</p>;
  if (data === null) return <p className="callout">Reviews could not be loaded.</p>;

  const { reviews, stats } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <p className="font-heading text-5xl font-semibold text-gold-ink">
          {stats.avgRating.toFixed(1)}
        </p>
        <div>
          <StarRating rating={stats.avgRating} />
          <p className="mt-1 text-muted-foreground">
            {stats.ratingCount} {stats.ratingCount === 1 ? 'rating' : 'ratings'}
          </p>
        </div>
      </div>

      <ReviewForm courseId={courseId} />

      {reviews.length === 0 ? (
        <p className="callout">No reviews yet. Be the first to add one.</p>
      ) : (
        <ul className="divide-y">
          {reviews.map((review) => (
            <li key={review.reviewId} className="py-4">
              <p className="font-bold">{review.userName}</p>
              <p className="my-1 flex items-center gap-2 text-xs text-muted-foreground">
                <StarRating rating={review.rating} />
                {formatDate(review.createdAt)}
              </p>
              <p>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
