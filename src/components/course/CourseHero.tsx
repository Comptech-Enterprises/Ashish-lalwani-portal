import { ArrowRight } from 'lucide-react';
import { ProgressRing } from '@/components/course/ProgressRing';
import { StarRating } from '@/components/course/StarRating';
import { Button } from '@/components/ui/button';
import type { CourseDetail } from '@/types/domain';

interface CourseHeroProps {
  course: CourseDetail;
  learnerName: string;
  done: number;
  total: number;
  percent: number;
  /** The lesson to resume, shown only once the course is under way. */
  upNext: { lessonTitle: string; chapterTitle: string } | null;
  opening: boolean;
  onOpen: () => void;
}

function actionLabel(percent: number): string {
  if (percent === 0) return 'Start course';
  return percent === 100 ? 'Review course' : 'Continue';
}

export function CourseHero(props: CourseHeroProps) {
  const { course, learnerName, done, total, percent, upNext, opening, onOpen } = props;

  return (
    <section
      aria-label="Course overview"
      className="relative overflow-hidden rounded-3xl bg-deep bg-radial-[at_85%_0%] from-gold-ink/60 to-deep p-6 text-white shadow-card sm:p-10"
    >
      <div className="relative flex flex-col-reverse gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h1 className="text-4xl sm:text-5xl">
            Welcome back, <em className="text-gold">{learnerName}</em>
          </h1>
          <p className="eyebrow mt-6 text-gold">{course.title}</p>
          <p className="mt-1 text-lg text-white/80">{course.subtitle}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/70">
            <span>{course.instructor.name}</span>
            <span aria-hidden className="text-gold">
              ◆
            </span>
            <StarRating rating={course.stats.avgRating} />
            <span>
              {course.stats.avgRating.toFixed(1)} ({course.stats.ratingCount})
            </span>
          </p>

          {upNext && (
            <div className="mt-6 border-l-3 border-gold bg-white/5 px-4 py-3">
              <p className="eyebrow text-gold-2">Continue where you left off</p>
              <p className="mt-1 font-heading text-2xl font-semibold">{upNext.lessonTitle}</p>
              <p className="text-sm text-white/65">{upNext.chapterTitle}</p>
            </div>
          )}

          <Button size="lg" className="mt-6 w-full sm:w-auto" disabled={opening} onClick={onOpen}>
            {actionLabel(percent)} <ArrowRight />
          </Button>
        </div>

        <div className="flex flex-col items-center gap-2 self-center">
          <ProgressRing value={percent / 100} size={180} strokeWidth={8}>
            <span className="font-heading text-5xl font-semibold">{percent}%</span>
          </ProgressRing>
          <p className="text-sm text-white/70">
            {done} of {total} lessons
          </p>
        </div>
      </div>
    </section>
  );
}
