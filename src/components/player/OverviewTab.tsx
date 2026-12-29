import { Check } from 'lucide-react';
import type { CourseDetail } from '@/types/domain';

export function OverviewTab({ course }: { course: CourseDetail }) {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl">About this course</h2>
        <p className="mt-1 font-semibold">{course.subtitle}</p>
        <p className="mt-2 text-muted-foreground">{course.description}</p>
      </section>

      <section>
        <h2 className="text-2xl">What you&apos;ll learn</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {course.whatYouWillLearn.map((item) => (
            <li key={item} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-gold-ink" />
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
