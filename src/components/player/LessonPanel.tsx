import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  chapterStats,
  isLessonComplete,
  nextLesson,
  orderedLessons,
  prevLesson,
} from '@/lib/progress';
import type { CourseDetail, Lesson, ProgressMap } from '@/types/domain';
import { completeLesson } from './completeLesson';

interface LessonPanelProps {
  course: CourseDetail;
  lesson: Lesson;
  progress: ProgressMap;
}

/** What is playing, and the everyday actions, below the video. */
export function LessonPanel({ course, lesson, progress }: LessonPanelProps) {
  const lessons = orderedLessons(course);
  const number = lessons.findIndex((l) => l.lessonId === lesson.lessonId) + 1;
  const sectionIndex = course.sections.findIndex((s) => s.sectionId === lesson.sectionId);
  const section = course.sections[sectionIndex];
  const chapter = chapterStats(section, progress);
  const done = isLessonComplete(progress[lesson.lessonId]);
  const neighbours = [
    { label: 'Previous', target: prevLesson(course, lesson.lessonId) },
    { label: 'Next', target: nextLesson(course, lesson.lessonId) },
  ];

  return (
    <div className="w-full max-w-sm px-4 pb-6 text-white lg:px-0 lg:pb-0">
      <p className="eyebrow text-gold">
        Section {sectionIndex + 1} · {section.title}
      </p>
      <h1 className="mt-2 text-3xl xl:text-4xl">{lesson.title}</h1>
      <p className="mt-2 text-sm text-white/65">
        Lesson {number} of {lessons.length}
      </p>

      <div className="mt-5 space-y-1.5">
        <Progress value={(chapter.done / chapter.total) * 100} aria-label="Chapter progress" />
        <p className="text-xs text-white/65">
          {chapter.done} of {chapter.total} done in this chapter
        </p>
      </div>

      <Button
        className="mt-5 w-full"
        disabled={done}
        onClick={() => void completeLesson(course.courseId, lesson.lessonId)}
      >
        <Check /> {done ? 'Completed' : 'Mark as complete'}
      </Button>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {neighbours.map(({ label, target }) =>
          target ? (
            <Button
              key={label}
              asChild
              variant="ghost"
              className="border-white/20 text-white hover:border-gold hover:bg-white/10"
            >
              <Link href={`/courses/${course.courseId}/learn/${target.lessonId}`}>
                {label === 'Previous' && <ChevronLeft />}
                {label}
                {label === 'Next' && <ChevronRight />}
              </Link>
            </Button>
          ) : (
            <span key={label} />
          ),
        )}
      </div>
    </div>
  );
}
