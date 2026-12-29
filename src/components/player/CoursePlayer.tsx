'use client';

import { useCallback, useRef, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { ListVideo } from 'lucide-react';
import { useCertificate } from '@/hooks/useCertificate';
import { useCourse } from '@/hooks/useCourse';
import { useCourseProgress } from '@/hooks/useCourseProgress';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { coursePercent, orderedLessons } from '@/lib/progress';
import { cn } from '@/lib/utils';
import { CourseContentSidebar } from './CourseContentSidebar';
import { LessonPanel } from './LessonPanel';
import { PlayerTabs, type PlayerTab } from './PlayerTabs';
import { VideoPlayer } from './VideoPlayer';

export function CoursePlayer() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const router = useRouter();
  const course = useCourse(courseId);
  const progress = useCourseProgress(courseId);
  const isDesktop = useIsDesktop();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tab, setTab] = useState<PlayerTab>('overview');
  // Kept here so the chosen speed carries over to the next lesson.
  const [speed, setSpeed] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [autoPlayId, setAutoPlayId] = useState<string | null>(null);

  // Issued here too, so the certificate is dated the moment the course is finished.
  useCertificate(courseId, course ? coursePercent(course, progress) === 100 : false);

  const advance = useCallback(
    (nextId: string) => {
      setAutoPlayId(nextId);
      router.push(`/courses/${courseId}/learn/${nextId}`);
    },
    [courseId, router],
  );

  if (course === undefined) {
    return (
      <div
        role="status"
        aria-label="Loading course"
        className="h-[80svh] w-full animate-pulse bg-deep"
      />
    );
  }

  const lesson = course && orderedLessons(course).find((l) => l.lessonId === lessonId);
  if (!course || !lesson) notFound();

  const showSidebar = isDesktop && sidebarOpen;
  const contentList = (onClose?: () => void) => (
    <CourseContentSidebar
      course={course}
      currentLesson={lesson}
      progress={progress}
      onClose={onClose}
    />
  );

  return (
    <div className="flex items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-col items-center justify-center gap-5 bg-deep bg-radial-[at_70%_40%] from-gold-ink/35 to-deep lg:p-6">
          <div
            ref={stageRef}
            className={cn(
              'flex shrink-0 items-center justify-center overflow-hidden bg-deep ring-gold/40 [&:fullscreen]:rounded-none [&:fullscreen]:ring-0',
              expanded ? 'fixed inset-0 z-50' : 'lg:rounded-2xl lg:ring-1',
            )}
          >
            <VideoPlayer
              key={lesson.lessonId}
              course={course}
              lesson={lesson}
              progress={progress}
              autoPlay={autoPlayId === lesson.lessonId}
              speed={speed}
              onSpeedChange={setSpeed}
              onAdvance={advance}
              stageRef={stageRef}
              expanded={expanded}
              onExpandedChange={setExpanded}
            />
          </div>
          <LessonPanel course={course} lesson={lesson} progress={progress} />
        </div>
        <PlayerTabs
          course={course}
          // The "Course content" tab only exists on narrow screens.
          tab={isDesktop && tab === 'content' ? 'overview' : tab}
          onTabChange={setTab}
          content={isDesktop ? null : contentList()}
        />
      </div>

      {showSidebar && (
        <aside
          aria-label="Course content"
          className="sticky top-0 max-h-screen w-[30%] max-w-md min-w-80 overflow-y-auto border-l"
        >
          {contentList(() => setSidebarOpen(false))}
        </aside>
      )}
      {isDesktop && !sidebarOpen && (
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="fixed top-24 right-0 z-30 flex cursor-pointer items-center gap-2 rounded-l-full bg-deep py-2 pr-4 pl-4 text-sm font-semibold text-white shadow-card"
        >
          <ListVideo className="size-4" /> Course content
        </button>
      )}
    </div>
  );
}
