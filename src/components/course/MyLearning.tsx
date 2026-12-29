'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCourse } from '@/hooks/useCourse';
import { useCourseProgress } from '@/hooks/useCourseProgress';
import { COURSE_ID } from '@/lib/constants';
import { firstName } from '@/lib/format';
import { courseCounts, coursePercent, firstUnfinishedLesson } from '@/lib/progress';
import { enroll } from '@/services/enrollmentService';
import { useSessionStore } from '@/store/sessionStore';
import { CertificateTeaser } from './CertificateTeaser';
import { CourseHero } from './CourseHero';

export function MyLearning() {
  const router = useRouter();
  const name = useSessionStore((state) => state.user?.name ?? '');
  const course = useCourse(COURSE_ID);
  const progress = useCourseProgress(COURSE_ID);
  const [opening, setOpening] = useState(false);

  if (course === undefined) {
    return (
      <div role="status" aria-label="Loading your courses">
        <div className="h-96 animate-pulse rounded-3xl bg-deep" />
      </div>
    );
  }

  const lesson = course && firstUnfinishedLesson(course, progress);
  if (!course || !lesson) {
    return <p className="callout text-sm">You have no courses to show yet.</p>;
  }

  const percent = coursePercent(course, progress);
  const { done, total } = courseCounts(course, progress);
  const sectionIndex = course.sections.findIndex((s) => s.sectionId === lesson.sectionId);

  async function open(lessonId: string) {
    setOpening(true);
    try {
      await enroll(COURSE_ID);
      router.push(`/courses/${COURSE_ID}/learn/${lessonId}`);
    } catch {
      toast.error('Could not open the course. Please try again.');
      setOpening(false);
    }
  }

  return (
    <div className="space-y-10">
      <CourseHero
        course={course}
        learnerName={firstName(name)}
        done={done}
        total={total}
        percent={percent}
        upNext={
          percent > 0 && percent < 100
            ? {
                lessonTitle: lesson.title,
                chapterTitle: `Section ${sectionIndex + 1}: ${course.sections[sectionIndex].title}`,
              }
            : null
        }
        opening={opening}
        onOpen={() => void open(lesson.lessonId)}
      />
      <CertificateTeaser lessonsLeft={total - done} />
    </div>
  );
}
