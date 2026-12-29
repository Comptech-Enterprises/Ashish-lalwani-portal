'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { addReview } from '@/services/reviewService';

const schema = z.object({
  rating: z.number().min(1, 'Choose a star rating.').max(5),
  comment: z
    .string()
    .trim()
    .min(1, 'Write a short comment.')
    .max(1000, 'Keep it under 1000 characters.'),
});

type ReviewValues = z.infer<typeof schema>;

export function ReviewForm({ courseId }: { courseId: string }) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewValues>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0, comment: '' },
  });
  const rating = useWatch({ control, name: 'rating' });

  const submit = handleSubmit(async (values) => {
    try {
      await addReview(courseId, values.rating, values.comment);
      reset();
      toast.success('Thanks for your review');
    } catch {
      toast.error('Could not save your review. Please try again.');
    }
  });

  return (
    <form onSubmit={submit} noValidate className="card space-y-3 p-5">
      <h3 className="text-xl">Add a review</h3>
      <fieldset>
        <legend className="sr-only">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="cursor-pointer rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-gold"
            >
              <input
                type="radio"
                name="rating"
                className="sr-only"
                checked={rating === star}
                onChange={() => setValue('rating', star, { shouldValidate: true })}
              />
              <span className="sr-only">{star === 1 ? '1 star' : `${star} stars`}</span>
              <Star className={cn('size-7 text-gold', star <= rating && 'fill-gold')} />
            </label>
          ))}
        </div>
      </fieldset>
      {errors.rating && <p className="text-sm text-destructive">{errors.rating.message}</p>}

      <textarea
        rows={3}
        aria-label="Your comment"
        placeholder="What did you think of the course?"
        aria-invalid={Boolean(errors.comment)}
        className="w-full rounded-lg border border-input bg-surface p-3 aria-invalid:border-destructive"
        {...register('comment')}
      />
      {errors.comment && <p className="text-sm text-destructive">{errors.comment.message}</p>}

      <Button type="submit" disabled={isSubmitting}>
        Submit review
      </Button>
    </form>
  );
}
