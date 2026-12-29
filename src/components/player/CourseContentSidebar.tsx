'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Accordion } from '@/components/ui/accordion';
import { isLessonComplete, orderedLessons } from '@/lib/progress';
import type { CourseDetail, Lesson, ProgressMap } from '@/types/domain';
import { ChapterAccordion } from './ChapterAccordion';
import { completeLesson } from './completeLesson';
import { LessonRow } from './LessonRow';

interface CourseContentSidebarProps {
  course: CourseDetail;
  currentLesson: Lesson;
  progress: ProgressMap;
  /** Given only where the list can be collapsed. */
  onClose?: () => void;
}

export function CourseContentSidebar({
  course,
  currentLesson,
  progress,
  onClose,
}: CourseContentSidebarProps) {
  const [openSections, setOpenSections] = useState([currentLesson.sectionId]);
  const [shownSection, setShownSection] = useState(currentLesson.sectionId);

  // Moving into another chapter opens it, without closing what the learner opened.
  if (currentLesson.sectionId !== shownSection) {
    setShownSection(currentLesson.sectionId);
    setOpenSections((open) => [...new Set([...open, currentLesson.sectionId])]);
  }

  const numbers = new Map(orderedLessons(course).map((l, index) => [l.lessonId, index + 1]));

  return (
    <div>
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="font-sans text-base font-bold">Course content</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course content"
            className="cursor-pointer rounded-full p-1 hover:bg-bg-2"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <Accordion type="multiple" value={openSections} onValueChange={setOpenSections}>
        {course.sections.map((section, index) => (
          <ChapterAccordion
            key={section.sectionId}
            section={section}
            number={index + 1}
            progress={progress}
          >
            {section.lessons.map((lesson) => (
              <LessonRow
                key={lesson.lessonId}
                lesson={lesson}
                number={numbers.get(lesson.lessonId) ?? 0}
                href={`/courses/${course.courseId}/learn/${lesson.lessonId}`}
                current={lesson.lessonId === currentLesson.lessonId}
                done={isLessonComplete(progress[lesson.lessonId])}
                onComplete={() => void completeLesson(course.courseId, lesson.lessonId)}
              />
            ))}
          </ChapterAccordion>
        ))}
      </Accordion>
    </div>
  );
}
